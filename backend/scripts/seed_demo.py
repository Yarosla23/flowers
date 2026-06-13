from __future__ import annotations

import asyncio
from datetime import datetime, timezone

from sqlalchemy import select

from app.core.security import get_password_hash
from app.db.models import (
    Category,
    Product,
    Shop,
    ShopSettings,
    ShopUser,
    Subscription,
    User,
)
from app.db.session import AsyncSessionLocal


async def seed_demo() -> None:
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email == "demo@flowers.internal"))
        user = result.scalar_one_or_none()
        if not user:
            user = User(
                email="demo@flowers.internal",
                full_name="Demo Owner",
                password_hash=get_password_hash("DemoPass123!"),
            )
            db.add(user)
            await db.flush()

        result = await db.execute(select(Shop).where(Shop.slug == "demo"))
        shop = result.scalar_one_or_none()
        if not shop:
            shop = Shop(
                name="Demo Flowers",
                slug="demo",
                city="Moscow",
                phone="+7 999 000-00-00",
                created_by=user.id,
                subscription_plan="starter",
                delivery_zones=[
                    {"label": "Center", "fee": 350, "eta_minutes": 60},
                    {"label": "North", "fee": 450, "eta_minutes": 90},
                ],
            )
            db.add(shop)
            await db.flush()

        result = await db.execute(
            select(ShopUser).where(ShopUser.shop_id == shop.id, ShopUser.user_id == user.id)
        )
        if not result.scalar_one_or_none():
            db.add(ShopUser(shop_id=shop.id, user_id=user.id, role="owner"))

        result = await db.execute(select(ShopSettings).where(ShopSettings.shop_id == shop.id))
        if not result.scalar_one_or_none():
            db.add(
                ShopSettings(
                    shop_id=shop.id,
                    support_phone="+7 999 000-00-00",
                    currency="RUB",
                    delivery_fee=350,
                    hero_title="Demo Flowers",
                    hero_subtitle="Пробная витрина React + FastAPI",
                    checkout_enabled=True,
                )
            )

        result = await db.execute(select(Subscription).where(Subscription.shop_id == shop.id))
        if not result.scalar_one_or_none():
            db.add(
                Subscription(
                    shop_id=shop.id,
                    plan="starter",
                    status="active",
                    current_period_start=datetime.now(timezone.utc),
                    current_period_end=datetime.now(timezone.utc),
                )
            )

        result = await db.execute(
            select(Category).where(Category.shop_id == shop.id, Category.slug == "bouquets")
        )
        category = result.scalar_one_or_none()
        if not category:
            category = Category(
                shop_id=shop.id,
                title="Букеты",
                slug="bouquets",
                description="Свежие сезонные композиции",
                sort_order=0,
            )
            db.add(category)
            await db.flush()

        result = await db.execute(select(Product.id).where(Product.shop_id == shop.id))
        if not result.scalar_one_or_none():
            db.add_all(
                [
                    Product(
                        shop_id=shop.id,
                        category_id=category.id,
                        title="Пионовый бриз",
                        slug="pionovyj-briz",
                        description="Пышный букет пионов и эустомы в мягкой упаковке.",
                        short_description="Нежный букет на каждый день",
                        price=4200,
                        image_url="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80",
                        gallery=[],
                        stock_status="in_stock",
                        featured=True,
                        is_active=True,
                    ),
                    Product(
                        shop_id=shop.id,
                        category_id=category.id,
                        title="Алый акцент",
                        slug="alyj-akcent",
                        description="Контрастная композиция из роз, ранункулюсов и зелени.",
                        short_description="Яркий подарок к празднику",
                        price=5100,
                        image_url="https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?auto=format&fit=crop&w=1200&q=80",
                        gallery=[],
                        stock_status="in_stock",
                        featured=True,
                        is_active=True,
                    ),
                ]
            )

        await db.commit()
        print("Demo data seeded successfully")


if __name__ == "__main__":
    asyncio.run(seed_demo())
