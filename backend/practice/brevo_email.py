"""Send Practice Shop verification emails through Brevo."""

import logging
import os

from brevo import Brevo
from brevo.core.api_error import ApiError
from brevo.transactional_emails import (
    SendTransacEmailRequestSender,
    SendTransacEmailRequestToItem,
)
from httpx import HTTPError


logger = logging.getLogger(__name__)
KNOWN_ERROR_CODES = {
    "account_under_validation",
    "document_not_found",
    "invalid_parameter",
    "missing_parameter",
    "not_enough_credits",
    "permission_denied",
    "unauthorized",
}


class EmailUnavailable(Exception):
    pass


class EmailLimited(Exception):
    pass


def enabled():
    return os.getenv("SAFE_STEPS_LIVE_EMAIL", "1") == "1" and bool(os.getenv("BREVO_API_KEY", "").strip())


def send(destination, code):
    api_key = os.getenv("BREVO_API_KEY", "").strip()
    if not api_key:
        raise EmailUnavailable()
    try:
        Brevo(api_key=api_key).transactional_emails.send_transac_email(
            subject="Your Secure Step training code",
            html_content=(
                "<html><body><p>Your Practice Shop verification code is "
                "<strong>{{params.code}}</strong>.</p>"
                "<p>Enter it on the Secure Step registration screen you opened. "
                "Keep it private if you did not ask for it.</p></body></html>"
            ),
            params={"code": code},
            sender=SendTransacEmailRequestSender(
                email=os.getenv("BREVO_SENDER_EMAIL", "").strip() or "mail@tend-to.dev",
                name="Secure Step Training",
            ),
            to=[SendTransacEmailRequestToItem(email=destination)],
            request_options={"timeout_in_seconds": 5, "max_retries": 0},
        )
    except ApiError as error:
        code = error.body.get("code") if isinstance(error.body, dict) else None
        safe_code = code if isinstance(code, str) and code in KNOWN_ERROR_CODES else "unknown"
        logger.warning("Brevo verification email rejected: HTTP %s (%s)", error.status_code, safe_code)
        if error.status_code == 429:
            raise EmailLimited() from None
        raise EmailUnavailable() from None
    except HTTPError as error:
        logger.warning("Brevo verification email request failed: %s", type(error).__name__)
        raise EmailUnavailable() from None
