from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class ShopSuspensionRequest(BaseModel):
    suspend: bool


class AdminShopResponse(BaseModel):
    id: str
    name: str
    slug: str
    is_active: bool
    suspended_at: datetime | None
    subscription_status: str | None
    created_at: datetime
