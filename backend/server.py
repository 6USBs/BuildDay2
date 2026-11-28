"""Local Secure Step Flask entry point and frontend hosting."""

import logging
import threading
from pathlib import Path

from flask import Flask, request, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

if __package__:
    from .practice.routes import practice
    from .practice.sessions import reap_sessions
else:
    from practice.routes import practice
    from practice.sessions import reap_sessions


DIST = Path(__file__).resolve().parents[1] / "dist"
app = Flask(__name__, static_folder=None)
CORS(app)
app.config["MAX_CONTENT_LENGTH"] = 4096
app.register_blueprint(practice)


@app.after_request
def set_response_headers(response):
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/")
def frontend():
    if not (DIST / "index.html").is_file():
        return "Start the frontend with npm run dev, or run npm run build and refresh.", 503
    return send_from_directory(DIST, "index.html")


@app.get("/assets/<path:filename>")
def frontend_asset(filename):
    return send_from_directory(DIST / "assets", filename)


if __name__ == "__main__":
    threading.Thread(target=reap_sessions, daemon=True).start()
    # Keep practice data and user-supplied URLs out of the development access log.
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    print("Secure Step Flask server: http://127.0.0.1:3000", flush=True)
    app.run(host="127.0.0.1", port=3000)
