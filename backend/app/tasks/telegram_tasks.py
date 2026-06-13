from __future__ import annotations

import asyncio
import logging

from app.core.celery_app import celery_app

logger = logging.getLogger(__name__)


@celery_app.task(bind=True, max_retries=2, default_retry_delay=30)
def send_telegram_message_task(self, chat_id: str, text: str, web_app_url: str | None = None) -> None:
    from app.core.telegram import send_telegram_message
    try:
        asyncio.run(send_telegram_message(chat_id, text, web_app_url))
    except Exception as exc:
        logger.error("Failed to send Telegram message to %s: %s", chat_id, exc)
        raise self.retry(exc=exc)
