from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, require_membership
from app.core.billing import (
    SUBSCRIPTION_PLANS,
    get_billing_provider,
    get_next_period_end,
    has_full_access,
)
from app.core.config import settings
from app.core.yookassa_client import YooKassaError, create_payment, get_payment
from app.db.models import Shop, Subscription, User
from app.db.session import get_db
from app.schemas.billing import BillingCheckoutRequest, BillingCheckoutResponse, SubscriptionResponse

router = APIRouter(prefix="/shops/{shop_id}/billing", tags=["billing"])
webhook_router = APIRouter(prefix="/billing/webhooks", tags=["billing"])


async def _get_subscription(db: AsyncSession, shop_id: str) -> Subscription:
    result = await db.execute(select(Subscription).where(Subscription.shop_id == shop_id))
    subscription = result.scalar_one_or_none()
    if not subscription:
        raise HTTPException(status_code=404, detail="Подписка не найдена.")
    return subscription


def _activate_subscription(subscription: Subscription, plan: str) -> None:
    subscription.plan = plan
    subscription.status = "active"
    subscription.current_period_start = datetime.now(timezone.utc)
    subscription.current_period_end = get_next_period_end()
    subscription.cancel_at_period_end = False


@router.get("/subscription", response_model=SubscriptionResponse)
async def get_subscription(
    shop_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubscriptionResponse:
    await require_membership(shop_id, current_user, db)
    subscription = await _get_subscription(db, shop_id)
    return SubscriptionResponse.model_validate(subscription)


@router.post("/checkout", response_model=BillingCheckoutResponse)
async def create_checkout(
    shop_id: str,
    payload: BillingCheckoutRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> BillingCheckoutResponse:
    await require_membership(shop_id, current_user, db)

    result = await db.execute(select(Shop).where(Shop.id == shop_id))
    shop = result.scalar_one_or_none()
    if not shop:
        raise HTTPException(status_code=404, detail="Магазин не найден.")

    plan_info = SUBSCRIPTION_PLANS.get(payload.plan)
    if not plan_info:
        raise HTTPException(status_code=400, detail="Неизвестный тариф.")

    subscription = await _get_subscription(db, shop_id)

    if settings.billing_demo_mode or has_full_access(current_user.email, current_user.is_super_admin):
        _activate_subscription(subscription, payload.plan)
        await db.commit()
        return BillingCheckoutResponse(status="activated", redirect_url=None)

    provider = get_billing_provider()

    if provider != "yookassa":
        raise HTTPException(status_code=501, detail=f"Провайдер оплаты '{provider}' пока не поддерживается.")

    try:
        payment = await create_payment(
            amount=float(plan_info["monthly_price"]),
            description=f"Подписка {plan_info['name']} для магазина {shop.name}",
            plan=payload.plan,
            shop_id=shop_id,
            return_url=f"{settings.app_base_url}/dashboard/billing?checkout=success",
        )
    except YooKassaError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    confirmation_url = (payment.get("confirmation") or {}).get("confirmation_url")
    if not confirmation_url:
        raise HTTPException(status_code=502, detail="ЮKassa не вернула ссылку для подтверждения платежа.")

    subscription.external_checkout_id = payment["id"]
    subscription.plan = payload.plan
    await db.commit()

    return BillingCheckoutResponse(status="redirect", redirect_url=confirmation_url)


@webhook_router.post("/yookassa")
async def yookassa_webhook(request: Request, db: AsyncSession = Depends(get_db)) -> dict:
    try:
        payload = await request.json()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Некорректный JSON в webhook ЮKassa.") from exc

    payment_obj = payload.get("object") or {}
    metadata = payment_obj.get("metadata") or {}
    shop_id = metadata.get("shopId")
    plan = metadata.get("plan")
    payment_id = payment_obj.get("id")

    if not payment_id or not shop_id or plan not in SUBSCRIPTION_PLANS:
        raise HTTPException(status_code=400, detail="Некорректный webhook ЮKassa.")

    try:
        verified_payment = await get_payment(payment_id)
    except YooKassaError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    verified_metadata = verified_payment.get("metadata") or {}
    if (
        verified_payment.get("id") != payment_id
        or verified_metadata.get("shopId") != shop_id
        or verified_metadata.get("plan") != plan
    ):
        raise HTTPException(status_code=400, detail="Webhook ЮKassa не прошёл проверку метаданных.")

    result = await db.execute(
        select(Subscription).where(
            Subscription.shop_id == shop_id, Subscription.external_checkout_id == payment_id
        )
    )
    subscription = result.scalar_one_or_none()
    if not subscription:
        raise HTTPException(status_code=404, detail="Подписка для платежа не найдена.")

    payment_status = verified_payment.get("status")
    if payment_status == "succeeded":
        _activate_subscription(subscription, plan)
        await db.commit()
    elif payment_status == "canceled":
        subscription.status = "past_due"
        await db.commit()

    return {"received": True}
