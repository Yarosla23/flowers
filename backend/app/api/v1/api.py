from __future__ import annotations

from fastapi import APIRouter

from app.api.v1.endpoints import admin, auth, billing, dashboard, shops, storefront, upload

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(shops.router)
api_router.include_router(storefront.router)
api_router.include_router(dashboard.router)
api_router.include_router(admin.router)
api_router.include_router(billing.router)
api_router.include_router(billing.webhook_router)
api_router.include_router(upload.router)
