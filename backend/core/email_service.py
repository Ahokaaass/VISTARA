
import os
import smtplib

from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)


def send_password_reset_email(
    recipient_email: str,
    reset_token: str
):
    reset_link = (
        f"{FRONTEND_URL}/reset-password?token={reset_token}"
    )

    message = EmailMessage()

    message["Subject"] = "Reset Your VISTARA Password"
    message["From"] = SMTP_EMAIL
    message["To"] = recipient_email

    message.set_content(
        f"""
Hello,

We received a request to reset your VISTARA account password.

Click the link below to create a new password:

{reset_link}

This link is valid for a limited time and can only be used once.

If you did not request a password reset, please ignore this email.

Regards,
VISTARA Team
"""
    )

    if not SMTP_EMAIL or not SMTP_PASSWORD:
        raise RuntimeError("SMTP email configuration is missing.")

    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.send_message(message)
