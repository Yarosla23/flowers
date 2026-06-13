from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class CartItemPayload(BaseModel):
    product_id: str = Field(min_length=36, max_length=36)
    quantity: int = Field(ge=1, le=99)


class CheckoutRequest(BaseModel):
    shop_slug: str = Field(min_length=3, max_length=60)
    customer_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=8, max_length=32)
    delivery_address: str = Field(min_length=8, max_length=250)
    note: str | None = Field(default=None, max_length=500)
    delivery_at: str | None = Field(default=None, max_length=40)
    items: list[CartItemPayload]

    @model_validator(mode="after")
    def validate_items(self) -> "CheckoutRequest":
        if not self.items:
            raise ValueError("Добавьте хотя бы один товар в корзину.")
        return self


class CheckoutResponse(BaseModel):
    order_id: str
    order_number: int


class OrderStatusUpdateRequest(BaseModel):
    status: str = Field(pattern=r"^(pending|confirmed|in_delivery|completed|cancelled)$")


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    quantity: int
    unit_price: float
    total_price: float
    image_url: str | None


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    order_number: int
    status: str
    currency: str
    subtotal: float
    delivery_fee: float
    total: float
    delivery_name: str
    delivery_phone: str
    delivery_address: str
    delivery_note: str | None
    delivery_at: datetime | None
    created_at: datetime
    source: str
    items: list[OrderItemResponse]
