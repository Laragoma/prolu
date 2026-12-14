import base64
import logging
import smtplib
import urllib.parse
import urllib.request
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger("uvicorn.error")


def send_otp(contact: str, contact_type: str, code: str) -> str:
    """Deliver the code. Returns "email", "sms" or "console"."""
    text = f"Your EVConnect verification code is {code}. It expires in 5 minutes."

    if contact_type == "email" and settings.smtp_host:
        message = EmailMessage()
        message["Subject"] = "EVConnect verification code"
        message["From"] = settings.smtp_from or settings.smtp_user
        message["To"] = contact
        message.set_content(text)
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
            smtp.starttls()
            smtp.login(settings.smtp_user, settings.smtp_password)
            smtp.send_message(message)
        return "email"

    if contact_type == "mobile" and settings.twilio_account_sid:
        sid = settings.twilio_account_sid
        auth = base64.b64encode(f"{sid}:{settings.twilio_auth_token}".encode()).decode()
        request = urllib.request.Request(
            f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json",
            data=urllib.parse.urlencode(
                {"To": contact, "From": settings.twilio_from_number, "Body": text}
            ).encode(),
            headers={"Authorization": f"Basic {auth}"},
        )
        urllib.request.urlopen(request, timeout=15).close()
        return "sms"

    # Never print codes outside development.
    if settings.environment != "development":
        raise RuntimeError(f"No OTP provider configured for {contact_type}")
    logger.warning("DEV OTP for %s: %s", contact, code)
    return "console"
