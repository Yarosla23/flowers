from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class DeliveryZone(BaseModel):
    label: str = Field(min_length=2, max_length=120)
    fee: float = Field(ge=0, le=500)
    eta_minutes: int = Field(ge=0, le=720)


class OnboardingShopRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    slug: str = Field(min_length=3, max_length=60, pattern=r"^[a-z0-9-]+$")
    city: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=8, max_length=32)
    logo_url: HttpUrl | None = None
    delivery_zones: list[DeliveryZone] = Field(default_factory=list)
    subscription_plan: str = Field(pattern=r"^(free|starter|pro|business)$")


class UpdateShopRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    city: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=8, max_length=32)
    logo_url: HttpUrl | None = None
    delivery_zones: list[DeliveryZone] = Field(default_factory=list)


class ShopSettingsUpdateRequest(BaseModel):
    telegram_chat_id: str | None = Field(default=None, max_length=64)
    support_phone: str | None = Field(default=None, max_length=32)
    support_url: HttpUrl | None = None
    telegram_handle: str | None = Field(default=None, max_length=64)
    delivery_fee: float = Field(ge=0, le=1000)
    currency: str = Field(min_length=3, max_length=3)
    checkout_enabled: bool
    hero_title: str | None = Field(default=None, max_length=140)
    hero_subtitle: str | None = Field(default=None, max_length=220)


class ShopSettingsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    telegram_chat_id: str | None
    support_phone: str | None
    support_url: str | None
    telegram_handle: str | None
    delivery_fee: float
    currency: str
    checkout_enabled: bool
    hero_title: str | None
    hero_subtitle: str | None


class ShopResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    logo_url: str | None
    city: str
    phone: str
    delivery_zones: list[dict]
    subscription_plan: str
    is_active: bool
    created_at: datetime


class ShopWithRoleResponse(BaseModel):
    shop: ShopResponse
    role: str
