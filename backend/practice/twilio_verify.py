"""Server-side transport for opt-in Twilio Verify training codes."""

import base64
import json
import os
import re
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


class VerifyUnavailable(Exception):
    pass


class VerifyExpired(Exception):
    pass


class VerifyLimited(Exception):
    pass


def credentials():
    key = os.getenv("TWILIO_API_KEY_SID", "")
    secret = os.getenv("TWILIO_API_KEY_SECRET", "")
    service = os.getenv("TWILIO_VERIFY_SERVICE_SID", "")
    if re.fullmatch(r"SK[0-9a-fA-F]{32}", key) and secret and re.fullmatch(r"VA[0-9a-fA-F]{32}", service):
        return key, secret, service
    return None


def pilot_destinations(channel):
    suffix = "EMAIL" if channel == "email" else "SMS"
    if os.getenv(f"SAFE_STEPS_LIVE_{suffix}") != "1" or not credentials():
        return set()
    return {
        value.strip().lower()
        for value in os.getenv(f"SAFE_STEPS_TEST_{suffix}_RECIPIENTS", "").split(",")
        if value.strip()
    }


def call(endpoint, fields):
    config = credentials()
    if not config:
        raise VerifyUnavailable()
    key, secret, service = config
    token = base64.b64encode(f"{key}:{secret}".encode()).decode()
    request = Request(
        f"https://verify.twilio.com/v2/Services/{service}/{endpoint}",
        data=urlencode(fields).encode(),
        headers={
            "Authorization": f"Basic {token}",
            "Content-Type": "application/x-www-form-urlencoded",
        },
    )
    try:
        with urlopen(request, timeout=4) as response:
            result = json.load(response)
    except HTTPError as error:
        if endpoint == "VerificationCheck" and error.code == 404:
            raise VerifyExpired() from None
        if error.code == 429:
            raise VerifyLimited() from None
        raise VerifyUnavailable() from None
    except (URLError, OSError, ValueError):
        raise VerifyUnavailable() from None
    if not isinstance(result, dict):
        raise VerifyUnavailable()
    return result


def send(channel, destination):
    result = call("Verifications", {"Channel": channel, "To": destination})
    sid = result.get("sid")
    if result.get("status") != "pending" or not isinstance(sid, str) or not re.fullmatch(r"VE[0-9a-fA-F]{32}", sid):
        raise VerifyUnavailable()
    return sid


def check(sid, code):
    result = call("VerificationCheck", {"VerificationSid": sid, "Code": code})
    if result.get("status") == "approved":
        return True
    if result.get("status") == "pending":
        return False
    raise VerifyExpired()
