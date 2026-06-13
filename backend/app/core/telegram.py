from __future__ import annotations

from datetime import datetime, timezone
from hashlib import sha256
import hmac
import json
from urllib.parse import parse_qsl

import httpx

from app.core.config import settings


class TelegramAuthError(ValueError):
    pass


def _build_data_check_string(init_data: str) -> tuple[str, str | None, dict[str, str]]:
    pairs = dict(parse_qsl(init_data, keep_blank_values=True))
    received_hash = pairs.pop("hash", None)
    data_check_string = "\n".join(
        f"{key}={value}" for key, value in sorted(pairs.items(), key=lambda item: item[0])
    )
    return data_check_string, received_hash, pairs


def verify_telegram_init_data(init_data: str) -> dict:
    if not settings.telegram_bot_token:
        raise TelegramAuthError("TELEGRAM_BOT_TOKEN is not configured.")

    data_check_string, received_hash, pairs = _build_data_check_string(init_data)
    if not received_hash:
        raise TelegramAuthError("initData hash is missing.")

    secret_key = hmac.new(b"WebAppData", settings.telegram_bot_token.encode("utf-8"), sha256).digest()
    calculated_hash = hmac.new(secret_key, data_check_string.encode("utf-8"), sha256).hexdigest()

    if not hmac.compare_digest(calculated_hash, received_hash):
        raise TelegramAuthError("Telegram initData signature is invalid.")

    auth_date_raw = pairs.get("auth_date")
    if not auth_date_raw or not auth_date_raw.isdigit():
        raise TelegramAuthError("Telegram initData auth_date is invalid.")

    auth_ts = int(auth_date_raw)
    now_ts = int(datetime.now(timezone.utc).timestamp())
    if now_ts - auth_ts > settings.telegram_webapp_auth_max_age_seconds:
        raise TelegramAuthError("Telegram initData is expired.")

    raw_user = pairs.get("user")
    if not raw_user:
        raise TelegramAuthError("Telegram initData user payload is missing.")

    try:
        user_payload = json.loads(raw_user)
    except json.JSONDecodeError as exc:
        raise TelegramAuthError("Telegram user payload is invalid JSON.") from exc

    return user_payload


async def send_telegram_message(chat_id: str, text: str, web_app_url: str | None = None) -> dict:
    if not settings.telegram_bot_token or not chat_id:
        return {"ok": False, "skipped": True}

    if web_app_url:
        reply_markup = {
            "inline_keyboard": [
                [{"text": "Открыть магазин", "web_app": {"url": web_app_url}}],
            ]
        }
    else:
        reply_markup = {
            "inline_keyboard": [
                [{"text": "Открыть панель", "url": f"{settings.app_base_url}/dashboard"}],
            ]
        }

    async with httpx.AsyncClient(timeout=8) as client:
        response = await client.post(
            f"https://api.telegram.org/bot{settings.telegram_bot_token}/sendMessage",
            json={
                "chat_id": chat_id,
                "text": text,
                "parse_mode": "HTML",
                "reply_markup": reply_markup,
            },
        )
        response.raise_for_status()
        return response.json()
