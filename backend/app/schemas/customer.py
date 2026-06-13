from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.order import OrderResponse


class CustomerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    phone: str
    email: str | None
    total_orders: int
    last_order_at: datetime | None
    created_at: datetime


class CustomerListResponse(BaseModel):
    items: list[CustomerResponse]
    page: int
    limit: int
    total: int


class CustomerDetailResponse(CustomerResponse):
    orders: list[OrderResponse]
