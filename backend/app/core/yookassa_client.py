from __future__ import annotations

import base64
import uuid

import httpx

from app.core.config import settings

YOOKASSA_API_URL = "https://api.yookassa.ru/v3/payments"


class YooKassaError(Exception):
    pass


def _auth_header() -> str:
    if not settings.yookassa_shop_id or not settings.yookassa_secret_key:
        raise YooKassaError("Не заданы YOOKASSA_SHOP_ID или YOOKASSA_SECRET_KEY.")

    credentials = f"{settings.yookassa_shop_id}:{settings.yookassa_secret_key}".encode()
    return f"Basic {base64.b64encode(credentials).decode()}"


async def create_payment(amount: float, description: str, plan: str, shop_id: str, return_url: str) -> dict:
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.post(
            YOOKASSA_API_URL,
            headers={
                "Authorization": _auth_header(),
                "Idempotence-Key": str(uuid.uuid4()),
            },
            json={
                "amount": {"value": f"{amount:.2f}", "currency": "RUB"},
                "capture": True,
                "confirmation": {"type": "redirect", "return_url": return_url},
                "description": description,
                "metadata": {"shopId": shop_id, "plan": plan},
                "save_payment_method": False,
            },
        )

    payload = response.json()
    if response.status_code >= 400:
        raise YooKassaError(payload.get("description") or "Не удалось создать платёж в ЮKassa.")

    return payload


async def get_payment(payment_id: str) -> dict:
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(
            f"{YOOKASSA_API_URL}/{payment_id}",
            headers={"Authorization": _auth_header()},
        )

    payload = response.json()
    if response.status_code >= 400:
        raise YooKassaError(payload.get("description") or "Не удалось проверить платёж в ЮKassa.")

    return payload
