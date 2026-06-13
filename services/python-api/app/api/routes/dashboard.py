from __future__ import annotations

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_membership
from app.db.models import Customer, Order, Product, User
from app.db.session import get_db
from app.schemas.dashboard import (
    DashboardDayResponse,
    DashboardMetricsResponse,
    DashboardOrderAnalyticsResponse,
    DashboardTotalsResponse,
)

router = APIRouter(prefix="/shops/{shop_id}/dashboard", tags=["dashboard"])

MOSCOW_TZ = ZoneInfo("Europe/Moscow")


def _format_day_key(date: datetime) -> str:
    return date.astimezone(MOSCOW_TZ).strftime("%Y-%m-%d")


def _format_day_label(date: datetime) -> str:
    return date.astimezone(MOSCOW_TZ).strftime("%-d %b")


@router.get("/metrics", response_model=DashboardMetricsResponse)
def metrics(
    shop_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DashboardMetricsResponse:
    require_membership(shop_id, current_user, db)

    thirty_days_ago = datetime.now() - timedelta(days=30)

    orders = list(db.scalars(select(Order).where(Order.shop_id == shop_id).order_by(Order.created_at.desc()).limit(30)))
    total_orders = len(list(db.scalars(select(Order.id).where(Order.shop_id == shop_id))))
    active_products = len(
        list(db.scalars(select(Product.id).where(Product.shop_id == shop_id, Product.is_active.is_(True))))
    )
    new_customers = len(
        list(db.scalars(select(Customer.id).where(Customer.shop_id == shop_id, Customer.created_at >= thirty_days_ago)))
    )

    revenue = float(sum(float(order.total) for order in orders))

    return DashboardMetricsResponse(
        total_orders=total_orders,
        revenue=revenue,
        active_products=active_products,
        new_customers=new_customers,
    )


@router.get("/analytics", response_model=DashboardOrderAnalyticsResponse)
def analytics(
    shop_id: str,
    period_days: int = 14,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DashboardOrderAnalyticsResponse:
    require_membership(shop_id, current_user, db)

    period_days = max(1, min(period_days, 60))

    current_period_start = datetime.now() - timedelta(days=period_days - 1)
    current_period_start = current_period_start.replace(hour=0, minute=0, second=0, microsecond=0)
    previous_period_start = current_period_start - timedelta(days=period_days)

    orders = list(
        db.scalars(
            select(Order)
            .where(Order.shop_id == shop_id, Order.created_at >= previous_period_start)
            .order_by(Order.created_at.asc())
        )
    )

    days: list[DashboardDayResponse] = []
    day_map: dict[str, DashboardDayResponse] = {}

    for offset in range(period_days - 1, -1, -1):
        dt = datetime.now() - timedelta(days=offset)
        day = DashboardDayResponse(key=_format_day_key(dt), label=_format_day_label(dt), orders=0, revenue=0)
        days.append(day)
        day_map[day.key] = day

    totals = DashboardTotalsResponse(
        orders=0,
        revenue=0,
        completed=0,
        pending=0,
        cancelled=0,
        in_delivery=0,
        confirmed=0,
    )
    previous_orders = 0
    previous_revenue = 0.0
    source_telegram = 0
    source_manual = 0

    for order in orders:
        created_at = order.created_at
        order_total = float(order.total)
        day_key = _format_day_key(created_at)

        if created_at >= current_period_start:
            totals.orders += 1
            totals.revenue += order_total
            if order.status == "completed":
                totals.completed += 1
            elif order.status == "pending":
                totals.pending += 1
            elif order.status == "cancelled":
                totals.cancelled += 1
            elif order.status == "in_delivery":
                totals.in_delivery += 1
            elif order.status == "confirmed":
                totals.confirmed += 1

            if order.source == "telegram_webapp":
                source_telegram += 1
            else:
                source_manual += 1

            if day_key in day_map:
                day_map[day_key].orders += 1
                day_map[day_key].revenue += order_total
        else:
            previous_orders += 1
            previous_revenue += order_total

    average_check = totals.revenue / totals.orders if totals.orders > 0 else 0
    currency = orders[-1].currency if orders else "RUB"

    return DashboardOrderAnalyticsResponse(
        period_days=period_days,
        currency=currency,
        days=days,
        totals=totals,
        previous_orders=previous_orders,
        previous_revenue=previous_revenue,
        source_telegram=source_telegram,
        source_manual=source_manual,
        average_check=average_check,
    )
