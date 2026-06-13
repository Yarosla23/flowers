from __future__ import annotations

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_client_ip
from app.core.rate_limit import assert_rate_limit
from app.core.redis import get_redis
from app.db.models import Category, Product, Shop, ShopSettings
from app.db.session import get_db
from app.schemas.order import CheckoutRequest, CheckoutResponse
from app.services.checkout import CheckoutServiceError, create_checkout_order

router = APIRouter(prefix="/storefront", tags=["storefront"])


@router.get("/{shop_slug}")
async def get_public_shop(shop_slug: str, db: AsyncSession = Depends(get_db)) -> dict:
    result = await db.execute(select(Shop).where(Shop.slug == shop_slug, Shop.is_active.is_(True)))
    shop = result.scalar_one_or_none()
    if not shop:
        raise HTTPException(status_code=404, detail="Магазин не найден.")

    result = await db.execute(select(ShopSettings).where(ShopSettings.shop_id == shop.id))
    settings = result.scalar_one_or_none()

    result = await db.execute(
        select(Category)
        .where(Category.shop_id == shop.id, Category.is_active.is_(True))
        .order_by(Category.sort_order.asc(), Category.title.asc())
    )
    categories = result.scalars().all()

    result = await db.execute(
        select(Product)
        .where(Product.shop_id == shop.id, Product.is_active.is_(True))
        .order_by(Product.featured.desc(), Product.created_at.desc())
    )
    products = result.scalars().all()

    return {
        "shop": {
            "id": shop.id,
            "name": shop.name,
            "slug": shop.slug,
            "logo_url": shop.logo_url,
            "city": shop.city,
            "phone": shop.phone,
            "delivery_zones": shop.delivery_zones,
            "hero_title": settings.hero_title if settings else None,
            "hero_subtitle": settings.hero_subtitle if settings else None,
            "support_phone": settings.support_phone if settings else None,
            "support_url": settings.support_url if settings else None,
            "telegram_handle": settings.telegram_handle if settings else None,
            "delivery_fee": float(settings.delivery_fee) if settings else 0,
            "currency": settings.currency if settings else "RUB",
            "checkout_enabled": settings.checkout_enabled if settings else True,
        },
        "categories": [
            {
                "id": category.id,
                "title": category.title,
                "slug": category.slug,
                "description": category.description,
                "sort_order": category.sort_order,
            }
            for category in categories
        ],
        "products": [
            {
                "id": product.id,
                "title": product.title,
                "slug": product.slug,
                "description": product.description,
                "short_description": product.short_description,
                "size_label": product.size_label,
                "is_food": product.is_food,
                "weight_grams": product.weight_grams,
                "price": float(product.price),
                "old_price": float(product.old_price) if product.old_price is not None else None,
                "image_url": product.image_url,
                "gallery": product.gallery or [],
                "stock_status": product.stock_status,
                "featured": product.featured,
                "category_id": product.category_id,
            }
            for product in products
        ],
    }


@router.get("/{shop_slug}/products/{product_slug}")
async def get_public_product(shop_slug: str, product_slug: str, db: AsyncSession = Depends(get_db)) -> dict:
    result = await db.execute(select(Shop).where(Shop.slug == shop_slug, Shop.is_active.is_(True)))
    shop = result.scalar_one_or_none()
    if not shop:
        raise HTTPException(status_code=404, detail="Магазин не найден.")

    result = await db.execute(
        select(Product).where(
            Product.shop_id == shop.id,
            Product.slug == product_slug,
            Product.is_active.is_(True),
        )
    )
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Товар не найден.")

    return {
        "id": product.id,
        "title": product.title,
        "slug": product.slug,
        "description": product.description,
        "short_description": product.short_description,
        "price": float(product.price),
        "old_price": float(product.old_price) if product.old_price is not None else None,
        "image_url": product.image_url,
        "gallery": product.gallery or [],
        "stock_status": product.stock_status,
        "featured": product.featured,
        "is_food": product.is_food,
        "weight_grams": product.weight_grams,
        "size_label": product.size_label,
    }


@router.post("/checkout", response_model=CheckoutResponse)
async def checkout(
    request: Request,
    payload: CheckoutRequest,
    db: AsyncSession = Depends(get_db),
    redis: aioredis.Redis = Depends(get_redis),
) -> CheckoutResponse:
    client_ip = get_client_ip(request)
    await assert_rate_limit(redis, f"checkout:{client_ip}", limit=10, window_seconds=60)

    try:
        result = await create_checkout_order(db=db, payload=payload)
    except CheckoutServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    return CheckoutResponse(order_id=result.order_id, order_number=result.order_number)
