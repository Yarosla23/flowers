from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.telegram import send_telegram_message
from app.db.models import (
    Customer,
    Order,
    OrderItem,
    Product,
    Shop,
    ShopSettings,
    StockStatusEnum,
    Subscription,
)
from app.schemas.order import CheckoutRequest

ACTIVE_SUBSCRIPTION_STATUSES = {"trialing", "active"}


class CheckoutServiceError(Exception):
    def __init__(self, message: str, status_code: int = 500):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


@dataclass
class CheckoutResult:
    order_id: str
    order_number: int


@dataclass
class _OrderItemDraft:
    product_id: str
    title: str
    quantity: int
    unit_price: float
    total_price: float
    image_url: str | None


def _parse_delivery_at(raw_delivery_at: str | None) -> datetime | None:
    if not raw_delivery_at:
        return None

    try:
        value = datetime.fromisoformat(raw_delivery_at.replace("Z", "+00:00"))
    except ValueError as exc:
        raise CheckoutServiceError("Укажите корректную дату и время доставки.", 400) from exc

    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)

    if value.timestamp() < datetime.now(timezone.utc).timestamp() - 60:
        raise CheckoutServiceError("Дата и время доставки должны быть в будущем.", 400)

    return value


def _can_accept_orders(checkout_enabled: bool, subscription_status: str | None) -> bool:
    if not checkout_enabled:
        return False

    if settings.billing_demo_mode:
        return True

    return (subscription_status or "inactive") in ACTIVE_SUBSCRIPTION_STATUSES


def _build_order_items(products: list[Product], checkout_items: list) -> list[_OrderItemDraft]:
    by_id = {product.id: product for product in products}
    order_items: list[_OrderItemDraft] = []

    for item in checkout_items:
        product = by_id.get(item.product_id)
        if not product or not product.is_active or product.stock_status == StockStatusEnum.out_of_stock:
            raise CheckoutServiceError("Один из выбранных букетов недоступен.", 400)

        unit_price = float(product.price)
        order_items.append(
            _OrderItemDraft(
                product_id=product.id,
                title=product.title,
                quantity=item.quantity,
                unit_price=unit_price,
                total_price=unit_price * item.quantity,
                image_url=product.image_url,
            )
        )

    return order_items


def _format_money(value: float, currency: str) -> str:
    return f"{value:,.2f} {currency}".replace(",", " ")


def create_checkout_order(db: Session, payload: CheckoutRequest) -> CheckoutResult:
    delivery_at = _parse_delivery_at(payload.delivery_at)

    shop = db.scalar(select(Shop).where(Shop.slug == payload.shop_slug, Shop.is_active.is_(True)))
    if not shop:
        raise CheckoutServiceError("Магазин не найден.", 404)

    shop_settings = db.scalar(select(ShopSettings).where(ShopSettings.shop_id == shop.id))
    subscription = db.scalar(select(Subscription).where(Subscription.shop_id == shop.id))

    checkout_enabled = shop_settings.checkout_enabled if shop_settings else True
    subscription_status = subscription.status if subscription else "inactive"

    if not _can_accept_orders(checkout_enabled=checkout_enabled, subscription_status=subscription_status):
        raise CheckoutServiceError("Этот магазин сейчас не принимает новые заказы.", 402)

    product_ids = [item.product_id for item in payload.items]
    products = list(
        db.scalars(
            select(Product).where(
                Product.shop_id == shop.id,
                Product.id.in_(product_ids),
                Product.is_active.is_(True),
            )
        )
    )

    if not products:
        raise CheckoutServiceError("Не найдено доступных товаров для заказа.", 400)

    order_items_draft = _build_order_items(products, payload.items)
    subtotal = sum(item.total_price for item in order_items_draft)
    delivery_fee = float(shop_settings.delivery_fee) if shop_settings else 0.0
    currency = (shop_settings.currency if shop_settings else "RUB").upper()
    total = subtotal + delivery_fee

    customer = db.scalar(
        select(Customer).where(Customer.shop_id == shop.id, Customer.phone == payload.phone)
    )
    if not customer:
        customer = Customer(
            shop_id=shop.id,
            name=payload.customer_name,
            phone=payload.phone,
        )
        db.add(customer)
        db.flush()
    else:
        customer.name = payload.customer_name

    next_order_number = (db.scalar(select(func.max(Order.order_number))) or 999) + 1

    order = Order(
        shop_id=shop.id,
        customer_id=customer.id,
        order_number=next_order_number,
        subtotal=Decimal(str(subtotal)),
        delivery_fee=Decimal(str(delivery_fee)),
        total=Decimal(str(total)),
        delivery_name=payload.customer_name,
        delivery_phone=payload.phone,
        delivery_address=payload.delivery_address,
        delivery_note=payload.note,
        delivery_at=delivery_at,
        currency=currency,
        source="telegram_webapp",
    )
    db.add(order)
    db.flush()

    for item in order_items_draft:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=item.product_id,
                title=item.title,
                quantity=item.quantity,
                unit_price=Decimal(str(item.unit_price)),
                total_price=Decimal(str(item.total_price)),
                image_url=item.image_url,
            )
        )

    db.flush()

    customer_orders_count = db.scalar(
        select(func.count(Order.id)).where(Order.shop_id == shop.id, Order.customer_id == customer.id)
    )
    customer.total_orders = int(customer_orders_count or 0)
    customer.last_order_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(order)

    lines = "\n".join(
        f"{item.title} x{item.quantity} - {_format_money(item.total_price, currency)}"
        for item in order_items_draft
    )

    try:
        send_telegram_message(
            chat_id=(shop_settings.telegram_chat_id if shop_settings else "") or "",
            text="\n".join(
                [
                    f"<b>Новый заказ №{order.order_number}</b>",
                    f"Клиент: {payload.customer_name}",
                    f"Телефон: {payload.phone}",
                    f"Адрес: {payload.delivery_address}",
                    "",
                    lines,
                    "",
                    f"Итого: {_format_money(total, currency)}",
                ]
            ),
        )
    except Exception:
        # Telegram notification failure should not rollback successful order
        pass

    return CheckoutResult(order_id=order.id, order_number=order.order_number)
