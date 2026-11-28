"""Send Practice Shop verification emails through Brevo."""

import os

from brevo import Brevo
from brevo.core.api_error import ApiError
from brevo.transactional_emails import (
    SendTransacEmailRequestSender,
    SendTransacEmailRequestToItem,
)
from httpx import HTTPError


class EmailUnavailable(Exception):
    pass


class EmailLimited(Exception):
    pass


def pilot_destinations():
    if os.getenv("SAFE_STEPS_LIVE_EMAIL") != "1" or not os.getenv("BREVO_API_KEY", "").strip():
        return set()
    return {
        value.strip().lower()
        for value in os.getenv("SAFE_STEPS_TEST_EMAIL_RECIPIENTS", "").split(",")
        if value.strip()
    }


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
                email=os.getenv("BREVO_SENDER_EMAIL", "mail@tend-to.dev"),
                name="Secure Step Training",
            ),
            to=[SendTransacEmailRequestToItem(email=destination)],
            request_options={"timeout_in_seconds": 5, "max_retries": 0},
        )
    except ApiError as error:
        if error.status_code == 429:
            raise EmailLimited() from None
        raise EmailUnavailable() from None
    except HTTPError:
        raise EmailUnavailable() from None
