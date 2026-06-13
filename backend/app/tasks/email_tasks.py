from __future__ import annotations

import asyncio
import logging

from app.core.celery_app import celery_app

logger = logging.getLogger(__name__)


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def send_password_reset_email_task(self, email: str, token: str) -> None:
    from app.core.email import send_password_reset_email
    try:
        asyncio.run(send_password_reset_email(email, token))
    except Exception as exc:
        logger.error("Failed to send password reset email to %s: %s", email, exc)
        raise self.retry(exc=exc)


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def send_magic_link_email_task(self, email: str, token: str) -> None:
    from app.core.email import send_magic_link_email
    try:
        asyncio.run(send_magic_link_email(email, token))
    except Exception as exc:
        logger.error("Failed to send magic link email to %s: %s", email, exc)
        raise self.retry(exc=exc)
