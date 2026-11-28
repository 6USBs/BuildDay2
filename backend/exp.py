import os

from dotenv import load_dotenv

from brevo import Brevo
from brevo.transactional_emails import (
    SendTransacEmailRequestSender,
    SendTransacEmailRequestToItem,
)

load_dotenv()

client = Brevo(api_key=os.environ["BREVO_API_KEY"])
client.transactional_emails.send_transac_email(
    subject="Order Confirmation",
    html_content="<html><body><p>Your order #{{params.orderId}} is confirmed!</p></body></html>",
    params={"orderId": "12345"},
    sender=SendTransacEmailRequestSender(
        email="mail@tend-to.dev",
        name="Newcastle",
    ),
    to=[
        SendTransacEmailRequestToItem(
            # email="e.casablanca2@newcastle.ac.uk",
            email="casablancaernesto@gmail.com",
            name="John Doe",
        )
    ],

)

print("Email sent!")