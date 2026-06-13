from __future__ import annotations

from pydantic import BaseModel


class DashboardMetricsResponse(BaseModel):
    total_orders: int
    revenue: float
    active_products: int
    new_customers: int


class DashboardDayResponse(BaseModel):
    key: str
    label: str
    orders: int
    revenue: float


class DashboardTotalsResponse(BaseModel):
    orders: int
    revenue: float
    completed: int
    pending: int
    cancelled: int
    in_delivery: int
    confirmed: int


class DashboardOrderAnalyticsResponse(BaseModel):
    period_days: int
    currency: str
    days: list[DashboardDayResponse]
    totals: DashboardTotalsResponse
    previous_orders: int
    previous_revenue: float
    source_telegram: int
    source_manual: int
    average_check: float
