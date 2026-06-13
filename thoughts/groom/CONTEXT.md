# Research Context: Next.js → FastAPI + React Migration

Source: `thoughts/shared/research/2026-07-02-nextjs-to-fastapi-react-migration.md` (full research conducted 2026-07-02 with 5 parallel agents).

## Existing Codebase State

### What exists (Next.js monolith)
- `package.json` — Next.js 16, React 19.2, TypeScript 5.9, Tailwind 3.4, Framer Motion 12, GSAP 3.15, Lenis 1.3
- `prisma/schema.prisma` — 14 tables: User, Account, Session, VerificationToken, PasswordResetToken, Shop, ShopUser, Category, Product, Customer, Order, OrderItem, Subscription, ShopSettings
- `actions/*.ts` — 8 action files (~40 operations, ALL business mutations)
- `app/api/` — 5 REST routes: orders (checkout), stripe webhook, yookassa webhook, upload (Cloudinary), auth callback
- `lib/` — cloudinary.ts, stripe.ts, yookassa.ts, telegram.ts, email.ts, billing.ts, queries.ts, checkout-service.ts, validators/*
- `components/` — ~50 React components (dashboard, forms, storefront, landing, ui)
- `hooks/use-cart.ts` (localStorage cart), `hooks/use-telegram.ts` (Mini App context)

### What already exists in FastAPI prototype (`services/python-api/`)
Language: Python 3.10, sync SQLAlchemy 2.0, Pydantic v2, `python-jose`, `passlib[bcrypt]`, `httpx` (sync).
**No Alembic** — uses `create_all` on startup. SQLite by default, PostgreSQL via `DATABASE_URL`.

Implemented endpoints (`/api/v1` prefix):
- Auth: POST /auth/register, /auth/login, /auth/telegram-webapp, GET /auth/me
- Shops: POST /shops/onboarding, GET /shops/mine
- Shop settings: GET+PUT /shops/{id}/settings
- Categories: GET+POST /shops/{id}/categories, PATCH+DELETE /shops/{id}/categories/{cat_id}
- Products: GET+POST /shops/{id}/products, PATCH+DELETE /shops/{id}/products/{prod_id}
- Orders: GET /shops/{id}/orders, PATCH /shops/{id}/orders/{order_id}/status
- Customers: GET /shops/{id}/customers/count
- Dashboard: GET /shops/{id}/dashboard/metrics, GET /shops/{id}/dashboard/analytics
- Storefront (public): GET /storefront/{slug}, GET /storefront/{slug}/products/{slug}
- Checkout (public): POST /storefront/checkout
- Health: GET /health

Files:
- `app/main.py` — FastAPI factory, CORS, router mounting, `create_all` on startup
- `app/core/config.py` — pydantic-settings (database_url, secret_key, cors_origins, telegram_bot_token, billing_demo_mode, access_token_expire_minutes=10080)
- `app/core/security.py` — bcrypt CryptContext + HS256 JWT creation (python-jose)
- `app/core/telegram.py` — verify_telegram_init_data (HMAC-SHA256) + send_telegram_message (httpx sync)
- `app/core/text.py` — sanitize_plain_text, slugify
- `app/db/models.py` — 9 SQLAlchemy models: User, Shop, ShopUser, Category, Product, Customer, Order, OrderItem, Subscription, ShopSettings
- `app/db/session.py` — sync SessionLocal + get_db generator
- `app/api/deps.py` — get_current_user (OAuth2PasswordBearer), require_membership
- `app/api/routes/*.py` — auth, shops, storefront, dashboard
- `app/services/checkout.py` — full checkout logic (mirrors lib/orders/checkout-service.ts)
- `app/schemas/*.py` — Pydantic v2 schemas
- `requirements.txt` — fastapi, uvicorn, sqlalchemy, pydantic, pydantic-settings, python-jose, passlib, email-validator, python-multipart, httpx

### Gaps in prototype (must be built from scratch)
1. **Billing** — no Stripe/YooKassa endpoints, no webhooks, no billing logic (Subscription model exists but unused)
2. **File upload** — no `/upload` endpoint (Cloudinary integration)
3. **Email flows** — no magic link, no forgot/reset password (no PasswordResetToken model)
4. **Customer list/detail** — only `/customers/count` exists
5. **Shop update** — no `PATCH /shops/{id}` after onboarding
6. **Role-based access** — ShopUser.role stored but not enforced in any handler
7. **Admin routes** — no suspend/activate shop (no requireSuperAdmin equivalent)
8. **Rate limiting** — in-memory in Next.js, needs Redis-based in FastAPI
9. **Alembic** — no migrations, only `create_all` (unusable for production)
10. **Async** — all I/O is synchronous (SQLAlchemy sync, httpx sync) — must migrate to async for production

## External Integrations to Port to Python

| Service | Current (TS) | Python target |
|---|---|---|
| Cloudinary | `cloudinary` npm v2 | `cloudinary` Python SDK |
| Stripe | `stripe` npm | `stripe` Python SDK |
| YooKassa | raw `fetch` | `httpx` async |
| Telegram | raw `fetch` (TS) / `httpx` sync (prototype) | `httpx` async |
| SMTP | `nodemailer` | `aiosmtplib` or `fastapi-mail` |
| Redis | — | `redis` async (`redis.asyncio`) + Celery or ARQ |

## React Component Migration Strategy

Components calling Server Actions → replace with React Query + fetch to FastAPI REST:
- `login-form`, `register-form` → POST /auth/login, /auth/register
- `category-form`, `categories-table` → category CRUD endpoints
- `product-form` → product CRUD endpoints
- `settings-form` → PUT /shops/{id}/settings
- `order-status-control` → PATCH /shops/{id}/orders/{id}/status (keep optimistic update logic)
- `onboarding-wizard` → POST /shops/onboarding (keep localStorage draft logic)

Components already using fetch (just change base URL):
- `image-upload-field`, `product-media-uploader` → POST /upload
- `checkout-form` → POST /storefront/checkout

Hooks with no API calls (port as-is): `use-cart.ts`, `use-telegram.ts`
Presentational components (port as-is): stat-card, order-status-badge, product-card, sidebar (swap usePathname → react-router useLocation)

## Architecture Decisions for Target State

- **Backend**: FastAPI async, SQLAlchemy 2.0 async (`AsyncSession`, `asyncpg`), Alembic migrations, Redis (`redis.asyncio`), Celery for background tasks
- **Frontend**: Vite + React Router, TypeScript, Tailwind CSS 3.4, Framer Motion, GSAP, Lenis, React Query (TanStack), Zod (keep validators)
- **Auth**: JWT Bearer tokens (Access Token 7d + Refresh Token 30d), stored in httpOnly cookie or localStorage; Telegram WebApp HMAC verification already implemented in prototype
- **Docker**: `docker-compose.yml` (dev, hot-reload) + `docker-compose.prod.yml` (nginx, uvicorn workers, static React build, SSL-ready)
- **Database**: PostgreSQL 16 (same as current docker-compose), schema rebuilt via Alembic from SQLAlchemy models
- **Redis**: cache (storefront pages) + Celery broker (email, Telegram, webhook async processing)

## Test Commands
- Current: `npm run test` (Vitest), `npm run lint` (ESLint), `npm run typecheck` (tsc)
- Python target: `pytest` (to be configured), `ruff check .` (linting)

## Key Files for Implementation Reference

| Phase task | Reference files |
|---|---|
| SQLAlchemy async models | `services/python-api/app/db/models.py` (current sync) → convert to async |
| Alembic setup | `prisma/schema.prisma` (schema spec) |
| FastAPI app structure | `services/python-api/app/main.py` |
| Auth routes | `services/python-api/app/api/routes/auth.py`, `actions/auth.ts` (full logic) |
| Billing | `actions/billing.ts`, `lib/stripe.ts`, `lib/yookassa.ts`, `app/api/stripe/webhook/route.ts`, `app/api/yookassa/webhook/route.ts` |
| Checkout | `services/python-api/app/services/checkout.py` (existing Python version) |
| Upload | `app/api/upload/route.ts`, `lib/cloudinary.ts` |
| React components | `components/forms/*.tsx`, `components/dashboard/*.tsx`, `components/storefront/*.tsx` |
| Validators (→ Zod stays) | `lib/validators/*.ts` |
| Cart hook | `hooks/use-cart.ts` |
| Telegram hook | `hooks/use-telegram.ts` |
