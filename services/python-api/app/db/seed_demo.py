from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import select

from app.core.security import get_password_hash
from app.db.base import Base
from app.db.models import (
    Category,
    Product,
    Shop,
    ShopSettings,
    ShopUser,
    Subscription,
    User,
)
from app.db.session import SessionLocal, engine


def seed_demo() -> None:
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        user = db.scalar(select(User).where(User.email == "demo@flowers.local"))
        if not user:
            user = User(
                email="demo@flowers.local",
                full_name="Demo Owner",
                password_hash=get_password_hash("DemoPass123!"),
            )
            db.add(user)
            db.flush()

        shop = db.scalar(select(Shop).where(Shop.slug == "demo"))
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
            db.flush()

        membership = db.scalar(select(ShopUser).where(ShopUser.shop_id == shop.id, ShopUser.user_id == user.id))
        if not membership:
            db.add(ShopUser(shop_id=shop.id, user_id=user.id, role="owner"))

        settings = db.scalar(select(ShopSettings).where(ShopSettings.shop_id == shop.id))
        if not settings:
            settings = ShopSettings(
                shop_id=shop.id,
                support_phone="+7 999 000-00-00",
                currency="RUB",
                delivery_fee=350,
                hero_title="Demo Flowers",
                hero_subtitle="Пробная витрина React + FastAPI",
                checkout_enabled=True,
            )
            db.add(settings)

        subscription = db.scalar(select(Subscription).where(Subscription.shop_id == shop.id))
        if not subscription:
            db.add(
                Subscription(
                    shop_id=shop.id,
                    plan="starter",
                    status="active",
                    current_period_start=datetime.now(timezone.utc),
                    current_period_end=datetime.now(timezone.utc),
                )
            )

        category = db.scalar(select(Category).where(Category.shop_id == shop.id, Category.slug == "bouquets"))
        if not category:
            category = Category(
                shop_id=shop.id,
                title="Букеты",
                slug="bouquets",
                description="Свежие сезонные композиции",
                sort_order=0,
            )
            db.add(category)
            db.flush()

        product_exists = db.scalar(select(Product.id).where(Product.shop_id == shop.id))
        if not product_exists:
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

        db.commit()
        print("Demo data seeded successfully")
    finally:
        db.close()


if __name__ == "__main__":
    seed_demo()
