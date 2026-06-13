from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user, require_membership
from app.core.text import sanitize_plain_text, slugify
from app.db.models import (
    Category,
    Customer,
    Order,
    Product,
    RoleEnum,
    Shop,
    ShopSettings,
    ShopUser,
    Subscription,
    SubscriptionStatusEnum,
    User,
)
from app.db.session import get_db
from app.schemas.catalog import (
    CategoryCreateRequest,
    CategoryResponse,
    CategoryUpdateRequest,
    ProductCreateRequest,
    ProductResponse,
    ProductUpdateRequest,
)
from app.schemas.common import MessageResponse
from app.schemas.customer import CustomerDetailResponse, CustomerListResponse, CustomerResponse
from app.schemas.order import OrderResponse, OrderStatusUpdateRequest
from app.schemas.shop import (
    OnboardingShopRequest,
    ShopResponse,
    ShopSettingsResponse,
    ShopSettingsUpdateRequest,
    ShopWithRoleResponse,
    UpdateShopRequest,
)

router = APIRouter(prefix="/shops", tags=["shops"])


def _normalize_plan(raw_plan: str) -> str:
    if raw_plan == "free":
        return "starter"
    return raw_plan


async def _generate_unique_slug(base_value: str, shop_id: str, model: type, db: AsyncSession) -> str:
    base_slug = slugify(base_value)
    candidate = base_slug
    suffix = 2

    while True:
        result = await db.execute(select(model.id).where(model.shop_id == shop_id, model.slug == candidate))
        if result.scalar_one_or_none() is None:
            return candidate
        candidate = f"{base_slug}-{suffix}"
        suffix += 1


def _serialize_product(product: Product) -> ProductResponse:
    payload = ProductResponse.model_validate(product)
    payload.gallery = [str(item) for item in (product.gallery or [])]
    return payload


@router.post("/onboarding", response_model=ShopResponse)
async def create_shop(
    payload: OnboardingShopRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ShopResponse:
    result = await db.execute(select(Shop).where(Shop.slug == payload.slug))
    existing_shop = result.scalar_one_or_none()
    if existing_shop and existing_shop.created_by != current_user.id:
        raise HTTPException(status_code=400, detail="Такой адрес магазина уже занят.")

    stored_plan = _normalize_plan(payload.subscription_plan)

    if existing_shop and existing_shop.created_by == current_user.id:
        shop = existing_shop
    else:
        shop = Shop(
            name=sanitize_plain_text(payload.name),
            slug=payload.slug,
            logo_url=str(payload.logo_url) if payload.logo_url else None,
            city=sanitize_plain_text(payload.city),
            phone=sanitize_plain_text(payload.phone),
            delivery_zones=[zone.model_dump() for zone in payload.delivery_zones],
            subscription_plan=stored_plan,
            created_by=current_user.id,
        )
        db.add(shop)
        await db.flush()

    result = await db.execute(
        select(ShopUser).where(ShopUser.shop_id == shop.id, ShopUser.user_id == current_user.id)
    )
    if not result.scalar_one_or_none():
        db.add(ShopUser(shop_id=shop.id, user_id=current_user.id, role=RoleEnum.owner))

    result = await db.execute(select(ShopSettings).where(ShopSettings.shop_id == shop.id))
    if not result.scalar_one_or_none():
        db.add(ShopSettings(shop_id=shop.id, support_phone=sanitize_plain_text(payload.phone), currency="RUB"))

    result = await db.execute(select(Subscription).where(Subscription.shop_id == shop.id))
    if not result.scalar_one_or_none():
        trial_ends_at = datetime.now(timezone.utc) + timedelta(days=14)
        status_value = (
            SubscriptionStatusEnum.active if payload.subscription_plan == "free" else SubscriptionStatusEnum.trialing
        )
        current_period_end = (
            datetime.now(timezone.utc) + timedelta(days=365)
            if payload.subscription_plan == "free"
            else trial_ends_at
        )
        db.add(
            Subscription(
                shop_id=shop.id,
                plan=stored_plan,
                status=status_value,
                current_period_start=datetime.now(timezone.utc),
                current_period_end=current_period_end,
            )
        )

    await db.commit()
    await db.refresh(shop)
    return ShopResponse.model_validate(shop)


@router.get("/mine", response_model=list[ShopWithRoleResponse])
async def get_my_shops(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ShopWithRoleResponse]:
    result = await db.execute(
        select(ShopUser)
        .where(ShopUser.user_id == current_user.id)
        .options(selectinload(ShopUser.shop))
        .order_by(ShopUser.created_at.asc())
    )
    memberships = result.scalars().all()

    return [
        ShopWithRoleResponse(
            shop=ShopResponse.model_validate(membership.shop),
            role=str(membership.role),
        )
        for membership in memberships
    ]


@router.patch("/{shop_id}", response_model=ShopResponse)
async def update_shop(
    shop_id: str,
    payload: UpdateShopRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ShopResponse:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(select(Shop).where(Shop.id == shop_id))
    shop = result.scalar_one_or_none()
    if not shop:
        raise HTTPException(status_code=404, detail="Магазин не найден.")

    shop.name = sanitize_plain_text(payload.name)
    shop.city = sanitize_plain_text(payload.city)
    shop.phone = sanitize_plain_text(payload.phone)
    shop.logo_url = str(payload.logo_url) if payload.logo_url else None
    shop.delivery_zones = [zone.model_dump() for zone in payload.delivery_zones]

    await db.commit()
    await db.refresh(shop)
    return ShopResponse.model_validate(shop)


@router.get("/{shop_id}/settings", response_model=ShopSettingsResponse)
async def get_shop_settings(
    shop_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ShopSettingsResponse:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(select(ShopSettings).where(ShopSettings.shop_id == shop_id))
    settings = result.scalar_one_or_none()
    if not settings:
        raise HTTPException(status_code=404, detail="Настройки магазина не найдены.")
    return ShopSettingsResponse.model_validate(settings)


@router.put("/{shop_id}/settings", response_model=ShopSettingsResponse)
async def update_shop_settings(
    shop_id: str,
    payload: ShopSettingsUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ShopSettingsResponse:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(select(ShopSettings).where(ShopSettings.shop_id == shop_id))
    settings = result.scalar_one_or_none()
    if not settings:
        settings = ShopSettings(shop_id=shop_id)
        db.add(settings)

    settings.telegram_chat_id = sanitize_plain_text(payload.telegram_chat_id) if payload.telegram_chat_id else None
    settings.support_phone = sanitize_plain_text(payload.support_phone) if payload.support_phone else None
    settings.support_url = str(payload.support_url) if payload.support_url else None
    settings.telegram_handle = sanitize_plain_text(payload.telegram_handle) if payload.telegram_handle else None
    settings.delivery_fee = payload.delivery_fee
    settings.currency = payload.currency.upper()
    settings.checkout_enabled = payload.checkout_enabled
    settings.hero_title = sanitize_plain_text(payload.hero_title) if payload.hero_title else None
    settings.hero_subtitle = sanitize_plain_text(payload.hero_subtitle) if payload.hero_subtitle else None

    await db.commit()
    await db.refresh(settings)
    return ShopSettingsResponse.model_validate(settings)


@router.get("/{shop_id}/categories", response_model=list[CategoryResponse])
async def list_categories(
    shop_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[CategoryResponse]:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(
        select(Category)
        .where(Category.shop_id == shop_id)
        .order_by(Category.sort_order.asc(), Category.title.asc())
    )
    return [CategoryResponse.model_validate(c) for c in result.scalars().all()]


@router.post("/{shop_id}/categories", response_model=CategoryResponse)
async def create_category(
    shop_id: str,
    payload: CategoryCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CategoryResponse:
    await require_membership(shop_id, current_user, db)

    title = sanitize_plain_text(payload.title)
    category = Category(
        shop_id=shop_id,
        title=title,
        slug=await _generate_unique_slug(title, shop_id, Category, db),
        description=sanitize_plain_text(payload.description) if payload.description else None,
        sort_order=payload.sort_order,
        is_active=payload.is_active,
    )
    db.add(category)
    await db.commit()
    await db.refresh(category)
    return CategoryResponse.model_validate(category)


@router.patch("/{shop_id}/categories/{category_id}", response_model=CategoryResponse)
async def update_category(
    shop_id: str,
    category_id: str,
    payload: CategoryUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CategoryResponse:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(
        select(Category).where(Category.id == category_id, Category.shop_id == shop_id)
    )
    category = result.scalar_one_or_none()
    if not category:
        raise HTTPException(status_code=404, detail="Категория не найдена.")

    category.title = sanitize_plain_text(payload.title)
    category.description = sanitize_plain_text(payload.description) if payload.description else None
    category.sort_order = payload.sort_order
    category.is_active = payload.is_active

    await db.commit()
    await db.refresh(category)
    return CategoryResponse.model_validate(category)


@router.delete("/{shop_id}/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    shop_id: str,
    category_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    await require_membership(shop_id, current_user, db)
    await db.execute(delete(Category).where(Category.id == category_id, Category.shop_id == shop_id))
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{shop_id}/products", response_model=list[ProductResponse])
async def list_products(
    shop_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ProductResponse]:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(
        select(Product)
        .where(Product.shop_id == shop_id)
        .order_by(Product.created_at.desc())
    )
    return [_serialize_product(p) for p in result.scalars().all()]


@router.post("/{shop_id}/products", response_model=ProductResponse)
async def create_product(
    shop_id: str,
    payload: ProductCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProductResponse:
    await require_membership(shop_id, current_user, db)

    if payload.category_id:
        result = await db.execute(
            select(Category).where(Category.id == payload.category_id, Category.shop_id == shop_id)
        )
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Категория не найдена в этом магазине.")

    title = sanitize_plain_text(payload.title)
    product = Product(
        shop_id=shop_id,
        category_id=payload.category_id,
        title=title,
        slug=await _generate_unique_slug(title, shop_id, Product, db),
        description=sanitize_plain_text(payload.description),
        short_description=sanitize_plain_text(payload.short_description),
        size_label=sanitize_plain_text(payload.size_label) if payload.size_label else None,
        is_food=payload.is_food,
        weight_grams=payload.weight_grams if payload.is_food else None,
        price=payload.price,
        old_price=payload.old_price,
        image_url=str(payload.image_url) if payload.image_url else None,
        gallery=[str(item) for item in payload.gallery],
        stock_status=payload.stock_status,
        featured=payload.featured,
        is_active=payload.is_active,
    )
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return _serialize_product(product)


@router.patch("/{shop_id}/products/{product_id}", response_model=ProductResponse)
async def update_product(
    shop_id: str,
    product_id: str,
    payload: ProductUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProductResponse:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(select(Product).where(Product.id == product_id, Product.shop_id == shop_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Товар не найден.")

    if payload.category_id:
        result = await db.execute(
            select(Category).where(Category.id == payload.category_id, Category.shop_id == shop_id)
        )
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Категория не найдена в этом магазине.")

    product.category_id = payload.category_id
    product.title = sanitize_plain_text(payload.title)
    product.description = sanitize_plain_text(payload.description)
    product.short_description = sanitize_plain_text(payload.short_description)
    product.size_label = sanitize_plain_text(payload.size_label) if payload.size_label else None
    product.is_food = payload.is_food
    product.weight_grams = payload.weight_grams if payload.is_food else None
    product.price = payload.price
    product.old_price = payload.old_price
    product.image_url = str(payload.image_url) if payload.image_url else None
    product.gallery = [str(item) for item in payload.gallery]
    product.stock_status = payload.stock_status
    product.featured = payload.featured
    product.is_active = payload.is_active

    await db.commit()
    await db.refresh(product)
    return _serialize_product(product)


@router.delete("/{shop_id}/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    shop_id: str,
    product_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    await require_membership(shop_id, current_user, db)
    await db.execute(delete(Product).where(Product.id == product_id, Product.shop_id == shop_id))
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{shop_id}/orders", response_model=list[OrderResponse])
async def list_orders(
    shop_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[OrderResponse]:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(
        select(Order)
        .where(Order.shop_id == shop_id)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc())
    )
    return [OrderResponse.model_validate(order) for order in result.scalars().all()]


@router.patch("/{shop_id}/orders/{order_id}/status", response_model=MessageResponse)
async def update_order_status(
    shop_id: str,
    order_id: str,
    payload: OrderStatusUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(select(Order).where(Order.id == order_id, Order.shop_id == shop_id))
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Заказ не найден.")

    order.status = payload.status
    await db.commit()

    return MessageResponse(message="Статус заказа обновлён.")


@router.get("/{shop_id}/customers", response_model=CustomerListResponse)
async def list_customers(
    shop_id: str,
    page: int = 1,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CustomerListResponse:
    await require_membership(shop_id, current_user, db)
    page = max(1, page)
    limit = max(1, min(limit, 100))
    offset = (page - 1) * limit

    result = await db.execute(select(func.count()).select_from(Customer).where(Customer.shop_id == shop_id))
    total = result.scalar_one()

    result = await db.execute(
        select(Customer)
        .where(Customer.shop_id == shop_id)
        .order_by(Customer.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    customers = result.scalars().all()

    return CustomerListResponse(
        items=[CustomerResponse.model_validate(c) for c in customers],
        page=page,
        limit=limit,
        total=total,
    )


@router.get("/{shop_id}/customers/count", response_model=dict[str, int])
async def customers_count(
    shop_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict[str, int]:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(select(func.count()).select_from(Customer).where(Customer.shop_id == shop_id))
    count = result.scalar_one()
    return {"count": count}


@router.get("/{shop_id}/customers/{customer_id}", response_model=CustomerDetailResponse)
async def get_customer(
    shop_id: str,
    customer_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CustomerDetailResponse:
    await require_membership(shop_id, current_user, db)
    result = await db.execute(select(Customer).where(Customer.id == customer_id, Customer.shop_id == shop_id))
    customer = result.scalar_one_or_none()
    if not customer:
        raise HTTPException(status_code=404, detail="Клиент не найден.")

    result = await db.execute(
        select(Order)
        .where(Order.customer_id == customer.id, Order.shop_id == shop_id)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc())
        .limit(20)
    )
    orders = result.scalars().all()

    return CustomerDetailResponse(
        **CustomerResponse.model_validate(customer).model_dump(),
        orders=[OrderResponse.model_validate(order) for order in orders],
    )
