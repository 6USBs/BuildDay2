"""In-memory practice sessions, sign-in and verification codes."""

import hashlib
import hmac
import re
import secrets
import threading
import time
from collections import deque

from . import brevo_email, twilio_verify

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
LIVE_WINDOW = 10 * 60
LIVE_SEND_COOLDOWN = 30
MAX_LIVE_SENDS = 3
MAX_PILOT_SENDS = 30
live_recipients = {}
live_sends = deque()


class ApiError(Exception):
    def __init__(self, status, message):
        self.status = status
        self.message = message


def password_digest(session_id, password):
    return hmac.digest(PASSWORD_KEY, session_id.encode() + b"\0" + password.encode(), hashlib.sha256)


def new_code(session):
    session.pop("live_sid", None)
    session.pop("live_email", None)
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


def provider_request(session_id, session, action):
    # The session is reserved while the network call runs. Other sessions can
    # continue, and a discarded session cannot be restored by a late result.
    session["delivery_pending"] = True
    session_lock.release()
    try:
        result = action()
    except twilio_verify.VerifyExpired:
        raise ApiError(409, "This live code expired. Request it again or switch to simulation.") from None
    except (twilio_verify.VerifyLimited, brevo_email.EmailLimited):
        raise ApiError(429, "Please wait before trying again, or switch to simulation.") from None
    except (twilio_verify.VerifyUnavailable, brevo_email.EmailUnavailable):
        raise ApiError(503, "Live delivery is temporarily unavailable. You can continue with simulation.") from None
    finally:
        session_lock.acquire()
        session.pop("delivery_pending", None)
    if sessions.get(session_id) is not session or session["expires"] <= time.monotonic():
        raise ApiError(410, "This practice session expired. Restart the journey.")
    return result


def email_code_digest(session_id, code):
    return hmac.digest(PASSWORD_KEY, f"email-code:{session_id}:{code}".encode(), hashlib.sha256)


def send_live_email(session_id, session, destination):
    previous = session.get("live_email")
    while True:
        code = str(100000 + secrets.randbelow(900000))
        digest = email_code_digest(session_id, code)
        if code != session.get("code") and (not previous or not hmac.compare_digest(previous[0], digest)):
            break
    provider_request(session_id, session, lambda: brevo_email.send(destination, code))
    session["live_email"] = (digest, time.monotonic() + LIVE_WINDOW)


def change_delivery(session_id, session, body):
    stage = session["stage"]
    if session["journey"] == "shop" and stage == "signup_code":
        channel = "email"
    elif session["journey"] == "mfa" and stage == "verify":
        channel = "sms"
    else:
        raise ApiError(409, "Delivery can only be changed during a supported verification step.")

    if body.get("delivery") == "simulated":
        return 200, shop_code(session, stage)
    if body.get("delivery") != channel:
        raise ApiError(400, "Choose a practice delivery method.")

    allowed_sms = twilio_verify.pilot_destinations() if channel == "sms" else None
    if not (brevo_email.enabled() if channel == "email" else allowed_sms):
        raise ApiError(403, "Live delivery is unavailable. Choose the simulated option.")
    destination = body.get("destination")
    if not isinstance(destination, str) or len(destination) > 254:
        raise ApiError(400, "Enter a valid email address or phone number.")
    destination = destination.strip().lower()
    pattern = r"[^@\s]+@[^@\s]+\.[^@\s]+" if channel == "email" else r"\+[1-9][0-9]{6,14}"
    if not re.fullmatch(pattern, destination):
        raise ApiError(400, "Enter a valid email address or a phone number with its country code.")
    if allowed_sms is not None and destination not in allowed_sms:
        raise ApiError(403, "This destination isn’t enabled for the pilot. Choose the simulated option.")

    now = time.monotonic()
    recipient = hmac.digest(PASSWORD_KEY, f"{channel}:{destination}".encode(), hashlib.sha256)
    for key, (_, last, _) in list(live_recipients.items()):
        if now - last >= LIVE_WINDOW:
            del live_recipients[key]
    while live_sends and now - live_sends[0] >= LIVE_WINDOW:
        live_sends.popleft()
    owner, last, sends = live_recipients.get(recipient, (session_id, float("-inf"), 0))
    if session.get("live_recipient", recipient) != recipient:
        raise ApiError(400, "Use the same destination for this practice session or switch to simulation.")
    if (
        owner != session_id
        or now - last < LIVE_SEND_COOLDOWN
        or sends >= MAX_LIVE_SENDS
        or len(live_sends) >= MAX_PILOT_SENDS
    ):
        raise ApiError(429, "Please wait before requesting another live code, or switch to simulation.")
    live_recipients[recipient] = (session_id, now, sends + 1)
    live_sends.append(now)
    session["live_recipient"] = recipient
    if channel == "email":
        send_live_email(session_id, session, destination)
    else:
        session["live_sid"] = provider_request(session_id, session, lambda: twilio_verify.send(destination))
    session.pop("code", None)
    return 200, {"delivery": channel}


def verify_live(session_id, session, body):
    code = body.get("code")
    if not isinstance(code, str) or not re.fullmatch(r"[0-9]{6}", code):
        raise ApiError(422, "Enter the six digits from your message.")
    attempts = session.get("live_attempts", 0)
    if attempts >= MAX_ATTEMPTS:
        raise ApiError(429, "Too many tries. Switch to simulation or start again later.")
    session["live_attempts"] = attempts + 1
    if "live_email" in session:
        digest, expires = session["live_email"]
        if time.monotonic() >= expires:
            raise ApiError(409, "This live code expired. Request it again or switch to simulation.")
        approved = hmac.compare_digest(digest, email_code_digest(session_id, code))
    else:
        approved = provider_request(session_id, session, lambda: twilio_verify.check(session["live_sid"], code))
    if not approved:
        raise ApiError(422, "That code did not match. Check your message and try again.")
    if session["journey"] == "shop":
        for key in ("live_email", "live_recipient", "live_attempts"):
            session.pop(key, None)
        session.update(stage="ready", attempts=0)
    else:
        del sessions[session_id]
    return 200, {}


def dispatch(method, path, session_id, body):
    expire_sessions()
    if method == "GET" and path == "/api/delivery-options":
        return 200, {
            "email": brevo_email.enabled(),
            "sms": bool(twilio_verify.pilot_destinations()),
        }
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
    if method != "POST" or path not in ("/api/sign-in", "/api/resend", "/api/verify", "/api/delivery", *shop_paths):
        raise ApiError(404, "That practice action is unavailable.")

    session = sessions.get(session_id)
    if session is None:
        raise ApiError(410, "This practice session expired. Restart the journey.")

    if session.get("delivery_pending"):
        raise ApiError(409, "A verification request is already in progress. Please try again shortly.")
    if path == "/api/delivery":
        return change_delivery(session_id, session, body)
    if "live_email" in session or "live_sid" in session:
        if path == "/api/verify":
            return verify_live(session_id, session, body)
        raise ApiError(409, "Use the live delivery options to request another code or switch to simulation.")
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
