from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session, joinedload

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
    SubscriptionPlanEnum,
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
from app.schemas.order import OrderResponse, OrderStatusUpdateRequest
from app.schemas.shop import (
    OnboardingShopRequest,
    ShopResponse,
    ShopSettingsResponse,
    ShopSettingsUpdateRequest,
    ShopWithRoleResponse,
)

router = APIRouter(prefix="/shops", tags=["shops"])


def _normalize_plan(raw_plan: str) -> str:
    if raw_plan == "free":
        return "starter"
    return raw_plan


def _generate_unique_slug(base_value: str, exists: callable) -> str:
    base_slug = slugify(base_value)
    candidate = base_slug
    suffix = 2

    while exists(candidate):
        candidate = f"{base_slug}-{suffix}"
        suffix += 1

    return candidate


def _serialize_product(product: Product) -> ProductResponse:
    payload = ProductResponse.model_validate(product)
    payload.gallery = [str(item) for item in (product.gallery or [])]
    return payload


@router.post("/onboarding", response_model=ShopResponse)
def create_shop(
    payload: OnboardingShopRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ShopResponse:
    existing_shop = db.scalar(select(Shop).where(Shop.slug == payload.slug))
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
        db.flush()

    membership = db.scalar(select(ShopUser).where(ShopUser.shop_id == shop.id, ShopUser.user_id == current_user.id))
    if not membership:
        db.add(ShopUser(shop_id=shop.id, user_id=current_user.id, role=RoleEnum.owner))

    settings = db.scalar(select(ShopSettings).where(ShopSettings.shop_id == shop.id))
    if not settings:
        settings = ShopSettings(shop_id=shop.id, support_phone=sanitize_plain_text(payload.phone), currency="RUB")
        db.add(settings)

    subscription = db.scalar(select(Subscription).where(Subscription.shop_id == shop.id))
    if not subscription:
        trial_ends_at = datetime.now(timezone.utc) + timedelta(days=14)
        status_value = (
            SubscriptionStatusEnum.active if payload.subscription_plan == "free" else SubscriptionStatusEnum.trialing
        )
        current_period_end = (
            datetime.now(timezone.utc) + timedelta(days=365)
            if payload.subscription_plan == "free"
            else trial_ends_at
        )
        subscription = Subscription(
            shop_id=shop.id,
            plan=stored_plan,
            status=status_value,
            current_period_start=datetime.now(timezone.utc),
            current_period_end=current_period_end,
        )
        db.add(subscription)

    db.commit()
    db.refresh(shop)
    return ShopResponse.model_validate(shop)


@router.get("/mine", response_model=list[ShopWithRoleResponse])
def get_my_shops(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ShopWithRoleResponse]:
    memberships = list(
        db.scalars(
            select(ShopUser)
            .where(ShopUser.user_id == current_user.id)
            .options(joinedload(ShopUser.shop))
            .order_by(ShopUser.created_at.asc())
        )
    )

    return [
        ShopWithRoleResponse(
            shop=ShopResponse.model_validate(membership.shop),
            role=str(membership.role),
        )
        for membership in memberships
    ]


@router.get("/{shop_id}/settings", response_model=ShopSettingsResponse)
def get_shop_settings(
    shop_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ShopSettingsResponse:
    require_membership(shop_id, current_user, db)
    settings = db.scalar(select(ShopSettings).where(ShopSettings.shop_id == shop_id))
    if not settings:
        raise HTTPException(status_code=404, detail="Настройки магазина не найдены.")
    return ShopSettingsResponse.model_validate(settings)


@router.put("/{shop_id}/settings", response_model=ShopSettingsResponse)
def update_shop_settings(
    shop_id: str,
    payload: ShopSettingsUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ShopSettingsResponse:
    require_membership(shop_id, current_user, db)
    settings = db.scalar(select(ShopSettings).where(ShopSettings.shop_id == shop_id))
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

    db.commit()
    db.refresh(settings)
    return ShopSettingsResponse.model_validate(settings)


@router.get("/{shop_id}/categories", response_model=list[CategoryResponse])
def list_categories(
    shop_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[CategoryResponse]:
    require_membership(shop_id, current_user, db)
    categories = list(
        db.scalars(
            select(Category)
            .where(Category.shop_id == shop_id)
            .order_by(Category.sort_order.asc(), Category.title.asc())
        )
    )
    return [CategoryResponse.model_validate(category) for category in categories]


@router.post("/{shop_id}/categories", response_model=CategoryResponse)
def create_category(
    shop_id: str,
    payload: CategoryCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CategoryResponse:
    require_membership(shop_id, current_user, db)

    title = sanitize_plain_text(payload.title)

    def exists(candidate: str) -> bool:
        return db.scalar(select(Category.id).where(Category.shop_id == shop_id, Category.slug == candidate)) is not None

    category = Category(
        shop_id=shop_id,
        title=title,
        slug=_generate_unique_slug(title, exists),
        description=sanitize_plain_text(payload.description) if payload.description else None,
        sort_order=payload.sort_order,
        is_active=payload.is_active,
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    return CategoryResponse.model_validate(category)


@router.patch("/{shop_id}/categories/{category_id}", response_model=CategoryResponse)
def update_category(
    shop_id: str,
    category_id: str,
    payload: CategoryUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CategoryResponse:
    require_membership(shop_id, current_user, db)
    category = db.scalar(select(Category).where(Category.id == category_id, Category.shop_id == shop_id))
    if not category:
        raise HTTPException(status_code=404, detail="Категория не найдена.")

    category.title = sanitize_plain_text(payload.title)
    category.description = sanitize_plain_text(payload.description) if payload.description else None
    category.sort_order = payload.sort_order
    category.is_active = payload.is_active

    db.commit()
    db.refresh(category)
    return CategoryResponse.model_validate(category)


@router.delete("/{shop_id}/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    shop_id: str,
    category_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    require_membership(shop_id, current_user, db)
    db.execute(delete(Category).where(Category.id == category_id, Category.shop_id == shop_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{shop_id}/products", response_model=list[ProductResponse])
def list_products(
    shop_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ProductResponse]:
    require_membership(shop_id, current_user, db)
    products = list(
        db.scalars(
            select(Product)
            .where(Product.shop_id == shop_id)
            .order_by(Product.created_at.desc())
        )
    )
    return [_serialize_product(product) for product in products]


@router.post("/{shop_id}/products", response_model=ProductResponse)
def create_product(
    shop_id: str,
    payload: ProductCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProductResponse:
    require_membership(shop_id, current_user, db)

    if payload.category_id:
        category = db.scalar(
            select(Category).where(Category.id == payload.category_id, Category.shop_id == shop_id)
        )
        if not category:
            raise HTTPException(status_code=400, detail="Категория не найдена в этом магазине.")

    title = sanitize_plain_text(payload.title)

    def exists(candidate: str) -> bool:
        return db.scalar(select(Product.id).where(Product.shop_id == shop_id, Product.slug == candidate)) is not None

    product = Product(
        shop_id=shop_id,
        category_id=payload.category_id,
        title=title,
        slug=_generate_unique_slug(title, exists),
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
    db.commit()
    db.refresh(product)
    return _serialize_product(product)


@router.patch("/{shop_id}/products/{product_id}", response_model=ProductResponse)
def update_product(
    shop_id: str,
    product_id: str,
    payload: ProductUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProductResponse:
    require_membership(shop_id, current_user, db)
    product = db.scalar(select(Product).where(Product.id == product_id, Product.shop_id == shop_id))
    if not product:
        raise HTTPException(status_code=404, detail="Товар не найден.")

    if payload.category_id:
        category = db.scalar(
            select(Category).where(Category.id == payload.category_id, Category.shop_id == shop_id)
        )
        if not category:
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

    db.commit()
    db.refresh(product)
    return _serialize_product(product)


@router.delete("/{shop_id}/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    shop_id: str,
    product_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    require_membership(shop_id, current_user, db)
    db.execute(delete(Product).where(Product.id == product_id, Product.shop_id == shop_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{shop_id}/orders", response_model=list[OrderResponse])
def list_orders(
    shop_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[OrderResponse]:
    require_membership(shop_id, current_user, db)

    orders = list(
        db.scalars(
            select(Order)
            .where(Order.shop_id == shop_id)
            .options(joinedload(Order.items))
            .order_by(Order.created_at.desc())
        )
    )
    return [OrderResponse.model_validate(order) for order in orders]


@router.patch("/{shop_id}/orders/{order_id}/status", response_model=MessageResponse)
def update_order_status(
    shop_id: str,
    order_id: str,
    payload: OrderStatusUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    require_membership(shop_id, current_user, db)
    order = db.scalar(select(Order).where(Order.id == order_id, Order.shop_id == shop_id))
    if not order:
        raise HTTPException(status_code=404, detail="Заказ не найден.")

    order.status = payload.status
    db.commit()

    return MessageResponse(message="Статус заказа обновлён.")


@router.get("/{shop_id}/customers/count", response_model=dict[str, int])
def customers_count(
    shop_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict[str, int]:
    require_membership(shop_id, current_user, db)
    count = len(list(db.scalars(select(Customer).where(Customer.shop_id == shop_id))))
    return {"count": count}
