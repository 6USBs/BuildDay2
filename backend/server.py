"""Local Safe Steps demo server and simulated verification API."""

import hashlib
import hmac
import json
import secrets
import threading
import time
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DIST = Path(__file__).resolve().parents[1] / "dist"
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


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def end_headers(self):
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
        )
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_request(self, code="-", size="-"):
        # Suppress demo request logs, including URLs supplied by clients.
        pass

    def do_GET(self):
        if self.path.startswith("/api/"):
            self.handle_api()
        else:
            super().do_GET()

    def list_directory(self, path):
        self.send_error(HTTPStatus.NOT_FOUND)
        return None

    def do_POST(self):
        self.handle_api()

    def do_DELETE(self):
        self.handle_api()

    def handle_api(self):
        try:
            body = {}
            if self.command == "POST":
                if self.headers.get_content_type() != "application/json":
                    raise ApiError(415, "Send practice data as JSON.")
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 4096:
                    raise ApiError(400, "Practice requests must contain up to 4 KB of data.")
                body = json.loads(self.rfile.read(length))
                if not isinstance(body, dict):
                    raise ApiError(400, "The practice request must be a JSON object.")
            with session_lock:
                status, result = dispatch(self.command, self.path, self.headers.get("X-Practice-Session"), body)
        except ApiError as error:
            status, result = error.status, {"error": error.message}
        except (ValueError, UnicodeError):
            status, result = 400, {"error": "The practice request could not be read."}
        response = json.dumps(result).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()
        self.wfile.write(response)


def reap_sessions():
    while True:
        time.sleep(30)
        with session_lock:
            expire_sessions()


if __name__ == "__main__":
    threading.Thread(target=reap_sessions, daemon=True).start()
    with ThreadingHTTPServer(("127.0.0.1", 3000), Handler) as server:
        print("Safe Steps Python server: http://127.0.0.1:3000", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
