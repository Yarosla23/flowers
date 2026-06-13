from __future__ import annotations

from email.message import EmailMessage

import aiosmtplib

from app.core.config import settings


async def _send_email(to: str, subject: str, html_body: str) -> None:
    message = EmailMessage()
    message["From"] = settings.email_from
    message["To"] = to
    message["Subject"] = subject
    message.set_content("Откройте это письмо в почтовом клиенте с поддержкой HTML.")
    message.add_alternative(html_body, subtype="html")

    await aiosmtplib.send(
        message,
        hostname=settings.smtp_host,
        port=settings.smtp_port,
        username=settings.smtp_user,
        password=settings.smtp_password,
        start_tls=True,
    )


async def send_password_reset_email(email: str, token: str) -> None:
    reset_url = f"{settings.app_base_url}/reset-password?token={token}"
    await _send_email(
        to=email,
        subject="Восстановление пароля",
        html_body=(
            "<p>Вы запросили восстановление пароля.</p>"
            "<p>Перейдите по ссылке ниже (действительна 1 час):</p>"
            f'<p><a href="{reset_url}">{reset_url}</a></p>'
            "<p>Если вы не запрашивали восстановление — проигнорируйте это письмо.</p>"
        ),
    )


async def send_magic_link_email(email: str, token: str) -> None:
    login_url = f"{settings.app_base_url}/auth/magic?token={token}"
    await _send_email(
        to=email,
        subject="Ссылка для входа",
        html_body=(
            "<p>Нажмите на ссылку ниже для входа (действительна 1 час):</p>"
            f'<p><a href="{login_url}">{login_url}</a></p>'
            "<p>Если вы не запрашивали вход — проигнорируйте это письмо.</p>"
        ),
    )
