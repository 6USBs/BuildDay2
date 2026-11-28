"""In-memory practice sessions, sign-in and verification codes."""

import hashlib
import hmac
import secrets
import threading
import time

SESSION_SECONDS = 15 * 60
MAX_SESSIONS = 500
MAX_ATTEMPTS = 5
MFA_PRACTICE_WORDS = (
    "anchor", "apron", "badger", "basket", "button", "candle",
    "carrot", "castle", "cherry", "cloud", "daisy", "flute",
    "garden", "hammer", "jigsaw", "kettle", "lamp", "lemon",
    "meadow", "otter", "pebble", "pillow", "river", "willow",
)
PASSWORD_KEY = secrets.token_bytes(32)
sessions = {}
session_lock = threading.Lock()


class ApiError(Exception):
    def __init__(self, status, message):
        self.status = status
        self.message = message


def password_digest(session_id, password):
    return hmac.digest(PASSWORD_KEY, session_id.encode() + b"\0" + password.encode(), hashlib.sha256)


def new_code(session):
    previous = session.get("code")
    code = str(100000 + secrets.randbelow(900000))
    while code == previous:
        code = str(100000 + secrets.randbelow(900000))
    session.update(stage="verify", code=code, attempts=0)
    return {"code": session["code"]}


def expire_sessions():
    now = time.monotonic()
    for key in [key for key, value in sessions.items() if value["expires"] <= now]:
        del sessions[key]


def read_password(body):
    password = body.get("password")
    if not isinstance(password, str) or not password.strip() or len(password) > 120:
        raise ApiError(400, "Enter a practice password of up to 120 characters.")
    return password


def shop_action(path, session_id, session, body):
    stage = session["stage"]
    if path == "/api/shop/sign-in" and stage == "ready":
        if session["attempts"] >= MAX_ATTEMPTS:
            raise ApiError(429, "Too many tries. Choose Forgot password to continue.")
        password = read_password(body)
        if hmac.compare_digest(session["digest"], password_digest(session_id, password)):
            return 200, shop_code(session, "sign_in_code")
        session["attempts"] += 1
        raise ApiError(422, "That password did not match. Try again or choose Forgot password.")

    if path == "/api/shop/recover" and stage == "ready":
        return 200, shop_code(session, "reset_code")

    if path == "/api/shop/reset" and stage == "new_password":
        digest = password_digest(session_id, read_password(body))
        if hmac.compare_digest(session["digest"], digest):
            raise ApiError(422, "Choose a different practice password.")
        session.update(stage="ready", digest=digest, attempts=0)
        return 200, {}

    next_stage = {
        "signup_code": "ready",
        "sign_in_code": "ready",
        "reset_code": "new_password",
    }.get(stage)
    if next_stage and path == "/api/resend":
        return 200, shop_code(session, stage)
    if next_stage and path == "/api/verify":
        if session["attempts"] >= MAX_ATTEMPTS:
            raise ApiError(429, "Too many tries. Get a new practice code.")
        if body.get("code") != session["code"]:
            session["attempts"] += 1
            raise ApiError(422, "That code did not match. Open the practice message and try again.")
        del session["code"]
        session.update(stage=next_stage, attempts=0)
        return 200, {}

    raise ApiError(409, "This practice step is out of order. Return to All journeys to start again.")


def shop_code(session, stage):
    result = new_code(session)
    session["stage"] = stage
    return result


def dispatch(method, path, session_id, body):
    expire_sessions()
    if method == "POST" and path == "/api/sessions":
        journey = body.get("journey")
        if journey not in ("bank", "phone", "password", "mfa", "signup", "recovery", "shop"):
            raise ApiError(400, "Choose a practice journey.")
        if len(sessions) >= MAX_SESSIONS:
            raise ApiError(503, "The demo is busy. Please try again shortly.")
        session_id = secrets.token_urlsafe(24)
        session = {"journey": journey, "expires": time.monotonic() + SESSION_SECONDS}
        if journey == "password":
            session.update(stage="signin", digest=password_digest(session_id, read_password(body)), attempts=0)
            result = {}
        elif journey == "shop":
            session["digest"] = password_digest(session_id, read_password(body))
            result = shop_code(session, "signup_code")
        elif journey == "mfa":
            password = "-".join(secrets.SystemRandom().sample(MFA_PRACTICE_WORDS, 3))
            session.update(
                stage="signin",
                digest=password_digest(session_id, password),
                attempts=0,
            )
            result = {"account": {"username": "practice-learner", "password": password}}
        else:
            result = new_code(session)
        sessions[session_id] = session
        return 201, {"sessionId": session_id, **result}

    if method == "DELETE" and path == "/api/session":
        sessions.pop(session_id, None)
        return 200, {}

    shop_paths = ("/api/shop/sign-in", "/api/shop/recover", "/api/shop/reset")
    if method != "POST" or path not in ("/api/sign-in", "/api/resend", "/api/verify", *shop_paths):
        raise ApiError(404, "That practice action is unavailable.")

    session = sessions.get(session_id)
    if session is None:
        raise ApiError(410, "This practice session expired. Restart the journey.")

    if session["journey"] == "shop":
        return shop_action(path, session_id, session, body)
    if path in shop_paths:
        raise ApiError(409, "Open a Practice Shop practice account first.")

    expected_stage = "signin" if path == "/api/sign-in" else "verify"
    if session["stage"] != expected_stage:
        raise ApiError(409, "This step has already finished. Restart the journey.")

    if path == "/api/resend":
        return 200, new_code(session)

    if session["attempts"] >= MAX_ATTEMPTS:
        if session["journey"] == "mfa" and expected_stage == "signin":
            raise ApiError(429, "Too many tries. Restart this practice sign-in.")
        raise ApiError(429, "Too many tries. Get a new code or reset the practice password.")

    if path == "/api/sign-in":
        password = body.get("password")
        if isinstance(password, str) and len(password) <= 120:
            if hmac.compare_digest(session["digest"], password_digest(session_id, password)):
                del session["digest"]
                return 200, new_code(session)
        message = "That password did not match. Try again or reset the example password."
    else:
        if body.get("code") == session["code"]:
            del sessions[session_id]
            return 200, {}
        message = "That code did not match. Open the practice message and try again."

    session["attempts"] += 1
    raise ApiError(422, message)


def reap_sessions():
    while True:
        time.sleep(30)
        with session_lock:
            expire_sessions()
