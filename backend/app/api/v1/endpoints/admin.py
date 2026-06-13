from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import require_super_admin
from app.db.models import Shop, User
from app.db.session import get_db
from app.schemas.admin import AdminShopResponse, ShopSuspensionRequest

router = APIRouter(prefix="/admin", tags=["admin"])


def _serialize_shop(shop: Shop) -> AdminShopResponse:
    return AdminShopResponse(
        id=shop.id,
        name=shop.name,
        slug=shop.slug,
        is_active=shop.is_active,
        suspended_at=shop.suspended_at,
        subscription_status=str(shop.subscription.status) if shop.subscription else None,
        created_at=shop.created_at,
    )


@router.get("/shops", response_model=list[AdminShopResponse])
async def list_all_shops(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_super_admin),
) -> list[AdminShopResponse]:
    result = await db.execute(
        select(Shop).options(selectinload(Shop.subscription)).order_by(Shop.created_at.desc())
    )
    return [_serialize_shop(shop) for shop in result.scalars().all()]


@router.patch("/shops/{shop_id}/suspension", response_model=AdminShopResponse)
async def update_shop_suspension(
    shop_id: str,
    payload: ShopSuspensionRequest,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_super_admin),
) -> AdminShopResponse:
    result = await db.execute(
        select(Shop).options(selectinload(Shop.subscription)).where(Shop.id == shop_id)
    )
    shop = result.scalar_one_or_none()
    if not shop:
        raise HTTPException(status_code=404, detail="Магазин не найден.")

    shop.is_active = not payload.suspend
    shop.suspended_at = datetime.now(timezone.utc) if payload.suspend else None

    await db.commit()
    await db.refresh(shop)

    return _serialize_shop(shop)
