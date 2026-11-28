"""Local Safe Steps demo server and simulated verification API."""

import hashlib
import hmac
import logging
import secrets
import threading
import time
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from werkzeug.exceptions import BadRequest, RequestEntityTooLarge

DIST = Path(__file__).resolve().parents[1] / "dist"
app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 4096

SESSION_SECONDS = 15 * 60
MAX_SESSIONS = 500
MAX_ATTEMPTS = 5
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


def dispatch(method, path, session_id, body):
    expire_sessions()
    if method == "POST" and path == "/api/sessions":
        journey = body.get("journey")
        if journey not in ("bank", "phone", "password"):
            raise ApiError(400, "Choose a practice journey.")
        if len(sessions) >= MAX_SESSIONS:
            raise ApiError(503, "The demo is busy. Please try again shortly.")
        session_id = secrets.token_urlsafe(24)
        session = {"journey": journey, "expires": time.monotonic() + SESSION_SECONDS}
        if journey == "password":
            password = body.get("password")
            if not isinstance(password, str) or not password.strip() or len(password) > 120:
                raise ApiError(400, "Enter a practice password of up to 120 characters.")
            session.update(stage="signin", digest=password_digest(session_id, password), attempts=0)
            result = {}
        else:
            result = new_code(session)
        sessions[session_id] = session
        return 201, {"sessionId": session_id, **result}

    if method == "DELETE" and path == "/api/session":
        sessions.pop(session_id, None)
        return 200, {}

    if method != "POST" or path not in ("/api/sign-in", "/api/resend", "/api/verify"):
        raise ApiError(404, "That practice action is unavailable.")

    session = sessions.get(session_id)
    if session is None:
        raise ApiError(410, "This practice session expired. Restart the journey.")

    expected_stage = "signin" if path == "/api/sign-in" else "verify"
    if session["stage"] != expected_stage:
        raise ApiError(409, "This step has already finished. Restart the journey.")

    if path == "/api/resend":
        return 200, new_code(session)

    if session["attempts"] >= MAX_ATTEMPTS:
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


@app.after_request
def set_response_headers(response):
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.route("/api/<path:route>", methods=["GET", "POST", "DELETE"])
def practice_api(route):
    try:
        body = {}
        if request.method == "POST":
            if request.mimetype != "application/json":
                raise ApiError(415, "Send practice data as JSON.")
            if request.content_length is not None and not 0 < request.content_length <= 4096:
                raise ApiError(400, "Practice requests must contain up to 4 KB of data.")
            body = request.get_json()
            if not isinstance(body, dict):
                raise ApiError(400, "The practice request must be a JSON object.")
        with session_lock:
            status, result = dispatch(
                request.method, f"/api/{route}", request.headers.get("X-Practice-Session"), body
            )
    except ApiError as error:
        status, result = error.status, {"error": error.message}
    except RequestEntityTooLarge:
        status, result = 400, {"error": "Practice requests must contain up to 4 KB of data."}
    except (BadRequest, ValueError):
        status, result = 400, {"error": "The practice request could not be read."}
    return jsonify(result), status


@app.get("/")
def frontend():
    if not (DIST / "index.html").is_file():
        return "Start the frontend with npm run dev, or run npm run build and refresh.", 503
    return send_from_directory(DIST, "index.html")


@app.get("/assets/<path:filename>")
def frontend_asset(filename):
    return send_from_directory(DIST / "assets", filename)


def reap_sessions():
    while True:
        time.sleep(30)
        with session_lock:
            expire_sessions()


if __name__ == "__main__":
    threading.Thread(target=reap_sessions, daemon=True).start()
    # Keep practice data and user-supplied URLs out of the development access log.
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    print("Safe Steps Flask server: http://127.0.0.1:3000", flush=True)
    app.run(host="127.0.0.1", port=3000)
