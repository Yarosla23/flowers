from __future__ import annotations

from datetime import datetime, timedelta, timezone

from app.core.config import settings

ACTIVE_SUBSCRIPTION_STATUSES = {"trialing", "active"}

SUBSCRIPTION_PLANS: dict[str, dict[str, object]] = {
    "starter": {"name": "Стартовый", "monthly_price": 1990},
    "pro": {"name": "Профессиональный", "monthly_price": 4990},
    "business": {"name": "Бизнес", "monthly_price": 9990},
}


def get_billing_provider() -> str:
    provider = (settings.billing_provider or "").lower()
    if provider in {"demo", "yookassa", "stripe"}:
        return provider

    if settings.billing_demo_mode:
        return "demo"

    if settings.yookassa_shop_id and settings.yookassa_secret_key:
        return "yookassa"

    if settings.stripe_secret_key:
        return "stripe"

    return "demo"


def is_subscription_active(status: str | None) -> bool:
    return (status or "inactive") in ACTIVE_SUBSCRIPTION_STATUSES


def can_accept_orders(checkout_enabled: bool, subscription_status: str | None) -> bool:
    if not checkout_enabled:
        return False

    if settings.billing_demo_mode:
        return True

    return is_subscription_active(subscription_status)


def has_full_access(email: str, is_super_admin: bool) -> bool:
    return is_super_admin or email.lower() in settings.full_access_emails


def get_next_period_end(days: int = 30) -> datetime:
    return datetime.now(timezone.utc) + timedelta(days=days)
