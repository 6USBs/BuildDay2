"""HTTP endpoints for the practice session API."""

from flask import Blueprint, jsonify, request
from werkzeug.exceptions import BadRequest, RequestEntityTooLarge

from .sessions import ApiError, dispatch, session_lock

practice = Blueprint("practice", __name__)


@practice.route("/api/<path:route>", methods=["GET", "POST", "DELETE"])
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
