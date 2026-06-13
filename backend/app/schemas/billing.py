from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class BillingCheckoutRequest(BaseModel):
    plan: str = Field(pattern=r"^(starter|pro|business)$")


class BillingCheckoutResponse(BaseModel):
    status: str
    redirect_url: str | None = None


class SubscriptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    plan: str
    status: str
    current_period_start: datetime | None
    current_period_end: datetime | None
    cancel_at_period_end: bool
