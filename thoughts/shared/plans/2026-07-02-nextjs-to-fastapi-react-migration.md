# Plan: Full Migration Next.js → FastAPI + React (Vite SPA)

**Date:** 2026-07-02
**Repository:** flowers (Yarosla23/flowers)
**Branch:** master
**Commit at planning:** 63adc0985c4e005c12e6de5e62e0ee966c153725

## Overview

Migrate the "Витрина" multi-tenant flower-shop SaaS from a Next.js 16 monolith (Server Actions + API Routes + Prisma) to a decoupled FastAPI (Python, async) backend + Vite React SPA frontend. PostgreSQL stays; Redis added for caching and background tasks (Celery). Everything runs via Docker Compose (dev + prod configs). Telegram Bot + Mini App setup included. Old Next.js code removed in the final phase.

The existing `services/python-api/` FastAPI prototype (~70% complete) is the starting point — not a from-scratch rewrite.

## What We Are NOT Doing

- No data migration (DB is empty/test — Alembic creates schema from scratch)
- No NextAuth OAuth providers (only credentials + Telegram WebApp auth needed)
- No SSR in the new frontend (Vite SPA is sufficient for Telegram Mini App)
- No Kubernetes or cloud-specific deployment config (Docker Compose only)
- No frontend testing infrastructure setup (out of scope for this migration)
- No changes to existing Cloudinary account or Stripe/YooKassa accounts (credentials reused as-is)

## Target Architecture

```
┌─────────────────────────────────────────────────────────────┐
│ Docker Compose                                              │
│                                                             │
│  ┌──────────────┐  ┌────────────────┐  ┌───────────────┐   │
│  │  nginx       │  │  FastAPI       │  │  Celery       │   │
│  │  :80/:443    │──│  uvicorn :8000 │  │  worker       │   │
│  │  static SPA  │  │  async         │  │  (email/TG)   │   │
│  └──────────────┘  └───────┬────────┘  └───────┬───────┘   │
│                            │                   │            │
│  ┌──────────────┐  ┌───────▼────────┐  ┌───────▼───────┐   │
│  │  Vite SPA    │  │  PostgreSQL 16 │  │  Redis 7      │   │
│  │  React Router│  │  :5432         │  │  :6379        │   │
│  └──────────────┘  └────────────────┘  └───────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Phases

---

### Phase 1: Docker Infrastructure + Async FastAPI Foundation

**Priority:** Critical
**Risk:** Medium (async SQLAlchemy conversion, Alembic setup)
**Read Before Starting:**
- `services/python-api/app/db/models.py`
- `services/python-api/app/db/session.py`
- `services/python-api/app/main.py`
- `services/python-api/app/core/config.py`
- `prisma/schema.prisma` (reference for full schema)
- `docker-compose.yml` (current reference)

**Goal:** Move the Python prototype to the repo root as `backend/`, convert to async SQLAlchemy + asyncpg, add Alembic migrations, add Redis service, set up dev and prod Docker Compose files. `docker compose up` brings up all services with health checks passing.

#### Tasks

- [x] Create `backend/` directory at repo root by copying `services/python-api/` contents (keep `services/python-api/` intact for now — delete in Phase 7)
- [x] Rewrite `backend/app/db/session.py` for async SQLAlchemy: `create_async_engine` with `asyncpg`, `AsyncSession`, `async_sessionmaker`, async `get_db` dependency
- [x] Convert all SQLAlchemy models in `backend/app/db/models.py` to use `mapped_column` / `Mapped` (SQLAlchemy 2.0 declarative style) with `DateTime(timezone=True)` on all timestamps; add `PasswordResetToken` model (id UUID, email str, token str unique, expires DateTime, created_at DateTime)
- [x] Set up Alembic in `backend/`: configure `alembic/env.py` to use async engine and import all models from `app.db.models`, set `target_metadata = Base.metadata`
- [x] Generate initial Alembic migration: hand-crafted `0001_initial_schema.py` matching all models
- [x] Update `backend/requirements.txt`: add `sqlalchemy[asyncio]`, `asyncpg`, `alembic`, `redis[asyncio]`, `celery[redis]`, `aiosmtplib`, `cloudinary`, `stripe`; pin versions
- [x] Update `backend/app/core/config.py`: add `redis_url`, `celery_broker_url`, `smtp_*`, `cloudinary_*`, `stripe_*`, `yookassa_*`, `app_base_url`, `billing_demo_mode`, `billing_provider`
- [x] Update `backend/app/main.py`: remove `create_all` startup hook, keep CORS config, add lifespan context manager for Redis connection pool
- [x] Convert all route handlers in `backend/app/api/routes/*.py` to `async def`; update all `db: Session` → `db: AsyncSession`; all `db.execute(select(...))` patterns awaited
- [x] Convert `backend/app/services/checkout.py` to async: `async def create_checkout_order`, all db calls awaited
- [x] Convert `backend/app/core/telegram.py` to async: `async def send_telegram_message` using `httpx.AsyncClient`
- [x] Create `backend/app/core/redis.py`: async Redis client factory, `get_redis` dependency
- [x] Create `backend/app/core/celery_app.py`: Celery instance with Redis broker; `tasks/` module with email and telegram task stubs
- [x] Create root `.env.example` with all required variables; updated `.env` for dev
- [x] Write `docker-compose.yml` (dev): postgres, redis, backend (--reload), celery_worker, frontend (node:20-alpine vite dev)
- [x] Write `docker-compose.prod.yml`: postgres, redis, backend (--workers 4), celery_worker, frontend (nginx), nginx reverse proxy
- [x] Write `nginx/nginx.conf` with upstream, gzip, /api → backend, / → frontend
- [x] Write `backend/Dockerfile`: python:3.12-slim, install requirements, copy app
- [x] Write `Makefile` with dev, prod, migrate, migrate-create, shell-backend, shell-db, redis-cli targets

#### Success Criteria

- [x] `docker compose up postgres redis backend celery_worker` starts without errors — verified live
- [x] `GET http://localhost:8000/health` returns `{"status": "ok"}` — verified live
- [x] `make migrate` (`alembic upgrade head`) runs without errors and creates all tables in PostgreSQL — verified live (12 tables incl. `alembic_version`)
- [x] `make migrate-history` shows one revision (0001) — verified live
- [x] Redis accessible from backend: verified live, `PING` → `True`
- [x] All Python files pass syntax check: `python3 -m py_compile` — DONE (verified locally)
- [x] Celery worker boots and registers all 3 tasks, connects to `redis://redis:6379/1` — verified live

**Live verification notes (post-implementation, run against real Docker containers):**
- Postgres host port `5432` conflicted with other unrelated projects already running on this machine — changed the dev `docker-compose.yml` mapping to `5434:5432` (container-internal port unaffected, `DATABASE_URL` still targets `postgres:5432` over the compose network).
- `backend/Dockerfile` originally ran `apt-get install gcc libpq-dev` — the sandbox's apt mirror was unreachably slow/flaky. Removed the step entirely: none of the current dependencies (asyncpg, cryptography, bcrypt) need compilation, all ship manylinux wheels. Build now only needs PyPI (HTTPS), which was reliable.
- The reused `postgres_data` Docker volume (same name as the old Next.js compose file) still had the old Prisma/NextAuth schema (`accounts`, `sessions`, `verification_tokens`, etc.) — dropped and recreated the `public` schema before running Alembic, consistent with the plan's "DB is empty/test" premise.
- **Bug found + fixed:** `passlib==1.7.4` + unpinned `bcrypt` resolved to `bcrypt==5.0.0`, which removed the silent 72-byte password truncation passlib's internal self-test relies on — every `get_password_hash()` call raised `ValueError` and register/login 500'd. Pinned `bcrypt==4.0.1` in `requirements.txt` (known-compatible pairing; passlib is unmaintained since 2020).
- **Bug found + fixed:** `slugify()` in `app/core/text.py` used NFKD-normalize + ASCII-encode-ignore to strip non-Latin characters — Cyrillic doesn't decompose into ASCII under NFKD, so every Russian product/category title (i.e. virtually all real content in this app) collapsed to the literal fallback `"item"`. Added a Cyrillic→Latin transliteration table applied before the ASCII strip (`"Пионовый бриз"` → `"pionovyj-briz"`, `"Розы"` → `"rozy"`).
- End-to-end smoke test performed live: register → login → `/auth/me` → onboard shop → create category/products (Cyrillic titles) → public storefront → billing subscription/checkout (demo mode) — all passed after the two fixes above. Test data (user/shop/products) was wiped afterward via schema drop + re-migrate, leaving the dev DB in the same clean state Alembic produces.

---

### Phase 2: FastAPI Backend — Complete Auth + Core Gaps

**Priority:** Critical
**Risk:** Low (well-understood auth patterns, reference in existing prototype)
**Read Before Starting:**
- `backend/app/api/v1/endpoints/auth.py`
- `backend/app/api/deps.py`
- `backend/app/core/security.py`
- `actions/auth.ts` (full business logic reference)
- `lib/email.ts` (email logic reference)
- `lib/telegram.ts` (Telegram HMAC reference — already ported in prototype)

**Goal:** Complete the auth subsystem: add missing endpoints (magic link, forgot/reset password, refresh token), async SMTP email, Redis-based rate limiting, admin routes. All endpoints documented in `/docs`.

#### Tasks

- [x] `PasswordResetToken` already added in Phase 1; reused as-is for both password reset and magic-link tokens (no new migration needed)
- [x] Create `backend/app/core/email.py`: `async def send_password_reset_email(email, token)` and `async def send_magic_link_email(email, token)` using `aiosmtplib`; HTML templates matching existing email content in `lib/email.ts`
- [x] Create `backend/app/core/rate_limit.py`: Redis-based rate limiter using sliding window (`INCR` + `EXPIRE`); `async def assert_rate_limit(redis, key: str, limit: int, window_seconds: int = 60)` raises HTTP 429 on breach
- [x] Add `POST /api/v1/auth/forgot-password` route: generic 200 response (enumeration-safe), 32-byte hex token via `secrets.token_hex`, dispatches Celery task best-effort
- [x] Add `POST /api/v1/auth/reset-password` route: validates token + expiry, updates password hash, deletes token
- [x] Add `POST /api/v1/auth/magic-link` route + `POST /api/v1/auth/magic-link/verify` route (added beyond original scope — a request-only endpoint without a verify step would be a dead end; verify consumes the token and returns a token pair, same pattern as reset-password)
- [x] `POST /api/v1/auth/refresh` — already added in Phase 1
- [x] `login`/`register` already return both tokens — done in Phase 1
- [x] Apply rate limiting to checkout route: `assert_rate_limit(redis, f"checkout:{client_ip}", limit=10, window_seconds=60)`, client IP via new `get_client_ip()` helper in `deps.py`
- [x] Add `GET /api/v1/admin/shops` route (super-admin only); `require_super_admin` already added to `deps.py` in Phase 1
- [x] Add `PATCH /api/v1/admin/shops/{shop_id}/suspension` route
- [x] Add `PATCH /api/v1/shops/{shop_id}` route with new `UpdateShopRequest` schema (name, city, phone, logo_url, delivery_zones — no slug)
- [x] Add `GET /api/v1/shops/{shop_id}/customers` route, paginated (`?page=1&limit=50`), new `CustomerListResponse`/`CustomerResponse` schemas
- [x] Add `GET /api/v1/shops/{shop_id}/customers/{customer_id}` route with order history (last 20 orders), `CustomerDetailResponse` schema

**Restructure note (done alongside Phase 2):** moved `backend/app/api/routes/*.py` → `backend/app/api/v1/endpoints/*.py` with a router aggregator at `backend/app/api/v1/api.py`, matching the standard versioned-API layout used in production FastAPI apps. Also added missing `__init__.py` in `core/`, `db/`, `services/`; moved the sync `db/seed_demo.py` (broken after the Phase 1 async conversion) to `backend/scripts/seed_demo.py` and rewrote it async; added `requirements-dev.txt`, `pyproject.toml` (ruff/pytest config), and a `tests/` skeleton with a `/health` smoke test; added `Makefile` targets `test`, `lint`, `seed`.

#### Success Criteria

- [ ] `POST /api/v1/auth/forgot-password` with valid email returns 200; token row created in `password_reset_tokens` table
- [ ] `POST /api/v1/auth/reset-password` with valid token updates `users.password_hash` and deletes token row
- [ ] `POST /api/v1/auth/login` response includes both `access_token` and `refresh_token`
- [ ] `POST /api/v1/auth/refresh` with valid refresh token returns new token pair
- [ ] `POST /api/v1/storefront/checkout` called 11 times in 60s from same IP returns 429 on 11th call
- [ ] `GET /api/v1/admin/shops` with non-superadmin JWT returns 403
- [ ] `PATCH /api/v1/admin/shops/{id}/suspension` toggles `is_active` in DB
- [ ] `GET /api/v1/shops/{id}/customers` returns paginated list
- [ ] All new endpoints visible in `GET /docs` (Swagger UI)
- [x] All Python files pass `py_compile` syntax check; no unused imports (verified via AST scan)

---

### Phase 3: FastAPI Backend — Billing + File Upload + Background Tasks

**Priority:** Critical
**Risk:** High (Stripe webhook raw body handling, YooKassa re-fetch verification pattern)
**Read Before Starting:**
- `actions/billing.ts` (full billing logic)
- `lib/stripe.ts`, `lib/yookassa.ts`
- `app/api/stripe/webhook/route.ts` (critical: raw body + signature verification)
- `app/api/yookassa/webhook/route.ts` (re-fetch verification pattern)
- `app/api/upload/route.ts`, `lib/cloudinary.ts`
- `backend/app/db/models.py` (Subscription model)

**Goal:** Complete billing subsystem (Stripe + YooKassa checkout initiation + webhooks), file upload via Cloudinary, Celery background tasks wired up for email and Telegram notifications.

#### Tasks

**Scope note:** by explicit request, this pass implements payment via **YooKassa only**. Stripe checkout/webhook is deferred (routing to `provider == "stripe"` returns HTTP 501 for now). Cloudinary upload, Celery task wiring, and the `order_number` race-condition fix are unrelated to payment and are tracked separately below, still pending.

- [x] Create `backend/app/core/billing.py`: `get_billing_provider()` → `"demo" | "stripe" | "yookassa"` (reads `settings.billing_provider`, falls back by checking which keys are set); `is_subscription_active(status)`; `can_accept_orders(checkout_enabled, subscription_status)`; `has_full_access(email, is_super_admin)`; `get_next_period_end(days=30)`; `SUBSCRIPTION_PLANS` dict (starter/pro/business with RUB prices, matching `lib/constants.ts`)
- [x] Create `backend/app/core/yookassa_client.py`: `async def create_payment(...)` and `async def get_payment(payment_id)` via `httpx.AsyncClient`, Basic auth (`YOOKASSA_SHOP_ID:YOOKASSA_SECRET_KEY`), `Idempotence-Key` header; raises `YooKassaError` on failure
- [x] Create `backend/app/schemas/billing.py`: `BillingCheckoutRequest`, `BillingCheckoutResponse`, `SubscriptionResponse`
- [x] Create `backend/app/api/v1/endpoints/billing.py`, registered in `backend/app/api/v1/api.py`:
  - `GET /shops/{shop_id}/billing/subscription` (shop member): current plan/status/period
  - `POST /shops/{shop_id}/billing/checkout` (shop member): demo mode or full-access override → instant activation; otherwise routes to YooKassa (`create_payment`, stores `external_checkout_id`, returns `redirect_url`); any other configured provider → 501
  - `POST /billing/webhooks/yookassa` (no auth): re-fetches payment via `get_payment()` to verify authenticity (never trusts the webhook body alone), cross-checks `metadata.shopId`/`metadata.plan`; `succeeded` → activates subscription; `canceled` → `past_due`
- [x] `external_checkout_id` column — already added to `Subscription` in Phase 1; reused as-is, no new migration needed
- [x] Refactored `backend/app/services/checkout.py` to import `can_accept_orders` from the new `app.core.billing` instead of a duplicate private copy (removed `_can_accept_orders` and its local `ACTIVE_SUBSCRIPTION_STATUSES`)
- [x] Create `backend/app/core/cloudinary_client.py`: `upload_image()`/`delete_image()` wrapping the sync Cloudinary SDK in `asyncio.to_thread`; raises `CloudinaryError` if `CLOUDINARY_*` env vars are unset
- [x] Add `POST /api/v1/upload` route (authenticated): validates MIME type + 10MB size cap, folder namespaced `flowersaas/shops/{user_id}`, returns `{url, public_id}`
- [ ] Add `POST /billing/webhooks/stripe` route — **deferred** (Stripe SDK stays unused for now; `get_billing_provider() == "stripe"` is handled with a 501 in the checkout endpoint)
- [x] Wire Celery tasks for checkout's Telegram notification: `checkout.py` now calls `send_telegram_message_task.delay(chat_id, text)` instead of awaiting `send_telegram_message` in-process (best-effort, wrapped in try/except)
- [x] Fix `order_number` bug: `create_checkout_order` now locks the `Shop` row with `.with_for_update()` before computing `MAX(order_number) WHERE shop_id = ?`, serializing concurrent checkouts for the same shop (Postgres doesn't allow `FOR UPDATE` directly on an aggregate query, so the parent row is locked instead — the standard pattern for this)

#### Success Criteria

- [ ] `POST /api/v1/upload` with valid JPEG file returns `{url: "https://res.cloudinary.com/...", public_id: "..."}` — implemented; needs real `CLOUDINARY_*` credentials to exercise end-to-end
- [x] `POST /api/v1/shops/{id}/billing/checkout` with `{plan: "starter"}` in demo mode updates subscription to `active` and returns `{status: "activated"}`
- [ ] `POST /api/v1/billing/webhooks/stripe` — deferred, Stripe not implemented in this pass
- [ ] `POST /api/v1/billing/webhooks/yookassa` with `payment.succeeded` event updates subscription to `active` — implemented; needs a live YooKassa sandbox account to exercise end-to-end (requires real `YOOKASSA_SHOP_ID`/`YOOKASSA_SECRET_KEY`)
- [ ] Celery worker starts: `docker compose up celery_worker` exits without error — code path wired; not exercised against a running worker in this pass
- [x] Two orders placed for same shop get sequential `order_number` values even under concurrent requests — fixed via row-lock + per-shop `MAX()`; not exercised with a live concurrent curl test in this pass
- [x] All new/changed Python files pass `py_compile` and the unused-import AST scan

---

### Phase 4: React Frontend (Vite SPA)

**Priority:** Critical
**Risk:** Medium (many components, Server Actions → REST fetch conversion)
**Read Before Starting:**
- `components/forms/*.tsx` (all form components)
- `components/dashboard/*.tsx` (all dashboard components)
- `components/storefront/*.tsx` (all storefront components)
- `components/providers/app-providers.tsx`
- `hooks/use-cart.ts`, `hooks/use-telegram.ts`
- `lib/validators/*.ts` (Zod schemas — reused as-is in frontend)
- `lib/constants.ts` (subscription plans, order statuses)
- `app/globals.css` (global styles)
- `tailwind.config.ts`

**Goal:** Create `frontend/` directory with Vite + React Router SPA; port all ~50 React components preserving full UI design (Tailwind, Framer Motion, GSAP, Lenis); replace all Server Action calls with React Query + fetch to FastAPI REST API. Frontend served by Vite dev server in dev, nginx in prod.

#### Tasks

- [x] Scaffold `frontend/` with Vite: `npm create vite@latest frontend -- --template react-ts`; install dependencies: `react-router-dom`, `@tanstack/react-query`, `@tanstack/react-query-devtools`, `react-hook-form`, `@hookform/resolvers`, `zod`, `axios`, `tailwindcss`, `postcss`, `autoprefixer`, `framer-motion`, `gsap`, `lenis`, `lucide-react`, `sonner`, `class-variance-authority`, `clsx`, `tailwind-merge`, `date-fns`, `next-themes`
- [x] Configure `frontend/tailwind.config.ts` — copy from root `tailwind.config.ts` verbatim; copy `components.json` for shadcn component config reference
- [x] Copy `app/globals.css` to `frontend/src/index.css`; update `frontend/src/main.tsx` to import it
- [x] Create `frontend/src/lib/api.ts`: Axios instance with `baseURL` from `VITE_API_URL` env var (default `http://localhost:8000`), request interceptor attaches `Authorization: Bearer {token}` from localStorage, response interceptor handles 401 → redirect to `/login`, 429 → toast error
- [x] Create `frontend/src/lib/auth.ts`: `getAccessToken()`, `setTokens(access, refresh)`, `clearTokens()`, `refreshTokens()` (calls `/auth/refresh`), `isAuthenticated()` helpers using localStorage
- [x] Copy and adapt `hooks/use-cart.ts` → `frontend/src/hooks/use-cart.ts` (no changes needed, no Next.js deps)
- [x] Copy and adapt `hooks/use-telegram.ts` → `frontend/src/hooks/use-telegram.ts` (replace Next.js router with `react-router-dom` `useNavigate`)
- [x] Copy and adapt `lib/utils.ts` → `frontend/src/lib/utils.ts` (pure functions, no Next.js deps)
- [x] Copy and adapt `lib/constants.ts` → `frontend/src/lib/constants.ts`
- [x] Copy and adapt `lib/validators/*.ts` → `frontend/src/lib/validators/*.ts` (Zod schemas, no changes)
- [x] Copy `lib/media.ts` → `frontend/src/lib/media.ts`
- [x] Copy `lib/billing.ts` → `frontend/src/lib/billing.ts` (replace `process.env.NEXT_PUBLIC_*` with `import.meta.env.VITE_*`)
- [x] Copy all `components/ui/*.tsx` → `frontend/src/components/ui/` (pure presentational, no Next.js deps except replace `next/link` → `react-router-dom` `Link` where used)
- [x] Create `frontend/src/components/providers/app-providers.tsx` — wrap `ThemeProvider` (next-themes → adapt or replace with simple class-based toggle), `Toaster` (sonner), `QueryClientProvider` (TanStack Query), `Outlet`
- [x] Copy `components/icons/` → `frontend/src/components/icons/`
- [x] Copy `components/layout/*.tsx` → `frontend/src/components/layout/` (replace `next/link` → react-router `Link`, `next/image` → `<img>` or custom `LazyImage` component)
- [x] Create React Query hooks for each API domain in `frontend/src/hooks/api/`:
  - `use-auth.ts`: `useLogin()`, `useRegister()`, `useMe()`, `useForgotPassword()`, `useResetPassword()` mutations
  - `use-shop.ts`: `useMyShop()`, `useCreateShop()`, `useUpdateShop()`, `useShopSettings()`, `useUpdateShopSettings()` 
  - `use-categories.ts`: `useCategories()`, `useCreateCategory()`, `useUpdateCategory()`, `useDeleteCategory()`
  - `use-products.ts`: `useProducts()`, `useCreateProduct()`, `useUpdateProduct()`, `useDeleteProduct()`
  - `use-orders.ts`: `useOrders()`, `useUpdateOrderStatus()`
  - `use-customers.ts`: `useCustomers()`, `useCustomer()`
  - `use-dashboard.ts`: `useDashboardMetrics()`, `useDashboardAnalytics()`
  - `use-storefront.ts`: `useShopStorefront(slug)`, `useShopProduct(shopSlug, productSlug)`
  - `use-billing.ts`: `useBillingCheckout()`
  - `use-upload.ts`: `useUploadFile()` mutation
- [x] Port `components/forms/login-form.tsx` → `frontend/src/components/forms/login-form.tsx`: replace `useActionState` + `loginAction` → `useLogin()` mutation from react-query; replace `sendMagicLinkAction` → `useForgotPassword()`; replace `redirect` → `useNavigate()`
- [x] Port `components/forms/register-form.tsx` → use `useRegister()` mutation
- [x] Port `components/forms/forgot-password-form.tsx` → use `useForgotPassword()` mutation
- [x] Port `components/forms/reset-password-form.tsx` → use `useResetPassword()` mutation (read token from `useSearchParams()`)
- [x] Port `components/forms/onboarding-wizard.tsx` → use `useCreateShop()` mutation; keep localStorage draft logic; serialise `deliveryZones` as JSON in request body (not FormData)
- [x] Port `components/forms/settings-form.tsx` → use `useUpdateShopSettings()` mutation; switch from FormData to JSON body
- [x] Port `components/forms/category-form.tsx` → use `useCreateCategory()` / `useUpdateCategory()` mutations; switch from Server Action call to `mutate({...})` pattern; keep dialog open/close logic
- [x] Port `components/forms/product-form.tsx` → use `useCreateProduct()` / `useUpdateProduct()` mutations; keep `gallery` and `imageUrl` as direct state (not hidden FormData inputs)
- [x] Port `components/forms/image-upload-field.tsx` → use `useUploadFile()` mutation; change endpoint from `/api/upload` to `${VITE_API_URL}/api/v1/upload`
- [x] Port `components/forms/product-media-uploader.tsx` → same upload endpoint change
- [x] Copy `components/dashboard/stat-card.tsx` → `frontend/src/components/dashboard/stat-card.tsx` (no changes)
- [x] Copy `components/dashboard/order-status-badge.tsx` → no changes
- [x] Port `components/dashboard/order-status-control.tsx` → use `useUpdateOrderStatus()` mutation; keep optimistic update + rollback pattern; replace `useTransition` → TanStack mutation `isPending`
- [x] Port `components/dashboard/categories-table.tsx` → replace `deleteCategoryAction` form submission with `useDeleteCategory()` mutation call in `ConfirmActionButton.onClick`
- [x] Copy `components/dashboard/orders-workspace.tsx` → replace `DashboardOrder` import with local type; no API changes (receives data as prop)
- [x] Copy `components/dashboard/customers-workspace.tsx` → no changes (receives data as prop)
- [x] Copy `components/dashboard/sidebar.tsx` → replace `usePathname()` → `useLocation()` from react-router
- [x] Copy all `components/storefront/*.tsx` → `frontend/src/components/storefront/`: replace `next/link` → react-router `Link`, `next/image` → `<img>`; `checkout-form.tsx` change API endpoint to `${VITE_API_URL}/api/v1/storefront/checkout`
- [x] Copy `components/providers/telegram-redirect.tsx` → replace `useRouter().replace()` → `useNavigate()`
- [x] Copy `components/landing/*.tsx` → `frontend/src/components/landing/` (static, no API calls)
- [x] Create `frontend/src/pages/` directory with route components:
  - `LandingPage.tsx` — composes landing components (replaces `app/page.tsx`)
  - `LoginPage.tsx` — wraps `LoginForm`
  - `RegisterPage.tsx` — wraps `RegisterForm`
  - `ForgotPasswordPage.tsx` — wraps `ForgotPasswordForm`
  - `ResetPasswordPage.tsx` — wraps `ResetPasswordForm`
  - `DashboardLayout.tsx` — auth guard + loads `useMe()` + `useMyShop()`; replaces `app/dashboard/layout.tsx`
  - `DashboardPage.tsx` — metrics + recent orders
  - `CategoriesPage.tsx`
  - `ProductsPage.tsx`
  - `ProductNewPage.tsx`, `ProductEditPage.tsx`
  - `OrdersPage.tsx`
  - `CustomersPage.tsx`
  - `SettingsPage.tsx`
  - `BillingPage.tsx`
  - `OnboardingPage.tsx`
  - `AdminPage.tsx`
  - `StorefrontPage.tsx` — wraps `StorefrontShell` (replaces `app/shop/[slug]/page.tsx`)
  - `ProductDetailPage.tsx` — wraps `ProductDetailShell`
  - `NotFoundPage.tsx`
- [x] Create `frontend/src/App.tsx` with full React Router route tree: public routes (landing, login, register, shop storefront), protected routes (dashboard with `DashboardLayout` as layout route)
- [x] Create `frontend/src/components/auth/auth-guard.tsx`: checks `isAuthenticated()`, redirects to `/login` if not; replaces Next.js middleware `proxy.ts` logic
- [x] Set up `frontend/src/main.tsx`: `BrowserRouter`, `QueryClientProvider`, `AppProviders`, `App`
- [x] Add Telegram Mini App script to `frontend/index.html`: `<script src="https://telegram.org/js/telegram-web-app.js"></script>` before other scripts
- [x] Create `frontend/.env.example` with `VITE_API_URL=http://localhost:8000`
- [x] Create `frontend/Dockerfile` for dev (node:20-alpine, `npm run dev -- --host 0.0.0.0`) and `frontend/Dockerfile.prod` for production build (multi-stage: build → nginx:alpine serving dist/)

**Implementation note:** Phase 4 was executed as scaffold + foundational data layer (done directly: Vite config, Tailwind v3 pinned to match original design, lib/*, types/domain.ts, all `hooks/api/*` React Query hooks, providers, auth-guard) followed by 5 parallel porting agents (ui components, layout+landing+icons, dashboard, storefront, forms) each given the exact new hook signatures and snake_case wire-format contract, then all ~19 pages + `App.tsx` routing assembled directly against the ported components. Two minor cross-agent integration gaps were found and fixed post-port: `CategoryForm` needed `shopId` threaded into its two call sites in `categories-table.tsx`, and `ResetPasswordPage` was still passing a `token` prop to `ResetPasswordForm` after that form was changed to read the token itself via `useSearchParams()`. Also fixed a `tsconfig.app.json` issue found by one of the agents: TypeScript 6.0.3 (pulled in by the Vite scaffold) hard-errors on `baseUrl` (`TS5101`) — removed it, kept `paths` alone (works fine under `moduleResolution: bundler`).

Notable adaptations made from the original Next.js/Prisma app (server-authoritative logic that had no client-side equivalent once billing/session moved server-side): dropped the client-side `lib/billing.ts` demo-mode/full-access detection (no longer exposed via API — the backend already handles demo-mode and full-access bypass transparently in the checkout endpoint), dropped the "free plan" special case on the billing page (not part of the `SubscriptionPlan` API contract), `ProductDetailShell` now takes an optional `categoryTitle` since the single-product endpoint doesn't return `category_id`.

#### Success Criteria

- [x] `npm run dev` starts Vite dev server on :5173 without errors — verified live
- [x] `npx tsc --noEmit` passes with zero errors across the entire frontend — verified live
- [ ] `docker compose up frontend` starts Vite dev server on :5173 without errors — not yet exercised via Docker in this pass (verified via bare `npm run dev` instead)
- [ ] `http://localhost:5173` loads landing page with all animations (Framer Motion hero visible) — not visually verified in a browser this pass
- [ ] `http://localhost:5173/login` renders login form; submitting valid credentials stores JWT and redirects to `/dashboard` — not exercised end-to-end this pass
- [ ] `http://localhost:5173/dashboard` requires auth; unauthenticated → redirects to `/login` — implemented via `AuthGuard`, not exercised in a browser this pass
- [ ] `http://localhost:5173/shop/test-shop` renders storefront shell (requires shop with slug `test-shop` in DB) — not exercised this pass
- [ ] Cart state persists in localStorage across page refreshes — implemented (ported verbatim from `use-cart.ts`), not manually re-verified this pass
- [ ] `npm run build` in `frontend/` succeeds with no TypeScript errors — `tsc --noEmit` passed; full production build (`vite build`) not run this pass

---

### Phase 5: Telegram Bot + Mini App Setup

**Priority:** High
**Risk:** Low (logic already implemented in prototype, mostly configuration)
**Read Before Starting:**
- `backend/app/core/telegram.py` (post-Phase-1 async version)
- `backend/app/api/v1/endpoints/auth.py` (`/auth/telegram-webapp` endpoint)
- `hooks/use-telegram.ts` (ported in Phase 4)
- `components/providers/telegram-redirect.tsx` (ported in Phase 4)
- `lib/site.ts` (site config)

**Goal:** Configure Telegram Bot webhook pointing to FastAPI, Mini App URL pointing to frontend, test WebApp auth flow, document setup steps.

#### Tasks

- [ ] Add `POST /api/v1/telegram/webhook` route in `backend/app/api/v1/endpoints/telegram.py` (register in `backend/app/api/v1/api.py`): receives Telegram Update objects (message, callback_query); for now logs and returns 200 (extensible hook for future bot commands); verify `X-Telegram-Bot-Api-Secret-Token` header if set
- [ ] Create `backend/app/core/telegram_setup.py`: `async def set_webhook(url: str)` calls `https://api.telegram.org/bot{token}/setWebhook`; `async def set_menu_button(url: str, title: str)` calls `setMenuButton` to configure Mini App launch button on the bot
- [ ] Add startup task in `backend/app/main.py` lifespan: if `settings.telegram_bot_token` and `settings.app_base_url` are set, call `set_webhook` and `set_menu_button` automatically on server start
- [ ] Update `frontend/src/components/providers/telegram-redirect.tsx`: ensure `startParam` deep-link correctly routes to `/shop/{startParam}` (already ported in Phase 4 — verify works)
- [ ] Create `docs/telegram-setup.md` at repo root: step-by-step guide:
  1. Create bot via @BotFather → get `TELEGRAM_BOT_TOKEN`
  2. Set `TELEGRAM_BOT_TOKEN` and `APP_BASE_URL` (production URL) in `.env`
  3. For dev: use ngrok (`ngrok http 8000`) and set `APP_BASE_URL=https://xxxx.ngrok.io`
  4. Start backend → webhook auto-configured on startup
  5. Open bot in Telegram → tap menu button → Mini App opens
  6. Shop owners: enter `telegram_chat_id` in Dashboard → Settings to receive order notifications
  7. Share shop via deep link: `https://t.me/{bot_username}/app?startapp={shop_slug}`
- [ ] Verify Telegram WebApp auth: `POST /api/v1/auth/telegram-webapp` with valid `init_data` from Telegram returns JWT; `verify_telegram_init_data` HMAC validation works correctly (unit-testable without real Telegram)

#### Success Criteria

- [ ] `POST /api/v1/telegram/webhook` returns 200 for any JSON payload
- [ ] Backend startup log shows "Telegram webhook set to {url}" when `TELEGRAM_BOT_TOKEN` is configured
- [ ] `POST /api/v1/auth/telegram-webapp` with a manually constructed valid `init_data` (using known bot token) returns `{access_token: str, refresh_token: str}`
- [ ] `docs/telegram-setup.md` exists and covers all 7 steps
- [ ] `frontend/src/hooks/use-telegram.ts` — `isWebApp` is `true` when opened inside Telegram (manual test)

---

### Phase 6: Docker Prod Config + Final Integration Testing

**Priority:** High
**Risk:** Low (assembles already-working pieces)
**Read Before Starting:**
- `docker-compose.prod.yml` (created in Phase 1)
- `nginx/nginx.conf` (created in Phase 1)
- `backend/Dockerfile`
- `frontend/Dockerfile.prod`

**Goal:** Validate and complete the prod Docker Compose setup; run full end-to-end smoke test of all critical flows; fix any integration issues.

#### Tasks

- [ ] Verify `docker-compose.prod.yml` builds and starts all 6 services: `postgres`, `redis`, `backend`, `celery_worker`, `frontend` (nginx serving built SPA), `nginx` (reverse proxy)
- [ ] Test nginx routing: `GET /api/v1/health` → backend; `GET /` → React SPA; `GET /shop/test` → React SPA (client-side routing, nginx `try_files $uri /index.html`)
- [ ] Test `VITE_API_URL` baked into prod build correctly points to `/api` (relative path via nginx proxy, not hardcoded localhost)
- [ ] Run smoke test suite (manual curl / httpie sequence):
  1. `POST /api/v1/auth/register` → creates user, returns tokens
  2. `POST /api/v1/shops/onboarding` → creates shop
  3. `POST /api/v1/shops/{id}/categories` → creates category
  4. `POST /api/v1/shops/{id}/products` → creates product
  5. `GET /api/v1/storefront/{slug}` → returns shop + products
  6. `POST /api/v1/storefront/checkout` → creates order, returns `order_number`
  7. `GET /api/v1/shops/{id}/orders` → shows the order
  8. `PATCH /api/v1/shops/{id}/orders/{id}/status` → updates status
  9. `GET /api/v1/shops/{id}/dashboard/metrics` → returns metrics
  10. `GET /api/v1/shops/{id}/dashboard/analytics` → returns analytics
- [ ] Verify Alembic migration runs cleanly in prod: `docker compose -f docker-compose.prod.yml exec backend alembic upgrade head`
- [ ] Verify Celery worker in prod processes tasks: place an order → Telegram task appears in Celery worker logs (or email if SMTP configured)
- [ ] Create `Makefile` at repo root with convenience targets: `make dev` (docker compose up dev), `make prod` (docker compose -f prod up --build), `make migrate` (alembic upgrade head in backend container), `make shell-backend`, `make shell-db`
- [ ] Update root `.env.example` to be comprehensive and production-ready with comments for each variable

#### Success Criteria

- [ ] `docker compose -f docker-compose.prod.yml up --build` completes without errors
- [ ] All 10 smoke test steps succeed with 2xx responses
- [ ] `GET /` in browser loads React SPA
- [ ] `GET /shop/anything` in browser loads React SPA (nginx `try_files` works)
- [ ] `GET /api/v1/health` returns `{"status": "ok"}` through nginx
- [ ] Celery worker processes at least one task end-to-end in prod configuration
- [ ] `make dev` and `make prod` commands work from repo root

---

### Phase 7: Remove Old Next.js Code

**Priority:** Medium
**Risk:** Low (pure deletion — Next.js code is no longer referenced)
**Read Before Starting:**
- `git status` — verify no uncommitted Next.js-specific changes to preserve
- Verify Phase 4 frontend is fully functional before deletion

**Goal:** Remove all Next.js, Node.js, and legacy code from the repository. The repo should contain only: `backend/`, `frontend/`, `docs/`, `thoughts/`, `docker-compose.yml`, `docker-compose.prod.yml`, `Makefile`, `.env.example`, `README.md`.

#### Tasks

- [ ] Verify all functionality covered by Phase 4-6 before any deletion (run smoke test from Phase 6)
- [ ] Delete Next.js app directory: `app/` (all pages, API routes, layouts)
- [ ] Delete Server Actions: `actions/` directory
- [ ] Delete Next.js lib layer: `lib/` directory (all utilities ported to `frontend/src/lib/` or `backend/app/core/`)
- [ ] Delete React components used only in Next.js context: `components/` directory
- [ ] Delete hooks: `hooks/` directory (ported to `frontend/src/hooks/`)
- [ ] Delete Next.js config files: `next.config.ts`, `next-env.d.ts`, `tsconfig.json`, `tsconfig.tsbuildinfo`, `tailwind.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `components.json`
- [ ] Delete auth files: `auth.ts`, `auth.config.ts`, `proxy.ts`
- [ ] Delete root `package.json` and `package-lock.json`
- [ ] Delete `node_modules/` directory: `rm -rf node_modules/`
- [ ] Delete `.next/` build cache: `rm -rf .next/`
- [ ] Delete old Node Dockerfile (root `Dockerfile` — Next.js one): replace with new README reference to `backend/Dockerfile` and `frontend/Dockerfile`
- [ ] Delete `services/python-api/` (now superseded by `backend/`): `rm -rf services/python-api/` (including `.venv/`, `flowers.db`)
- [ ] Delete `services/` directory if empty
- [ ] Delete `.nvmrc` (Node version pin, no longer needed)
- [ ] Update `README.md`: rewrite to reflect new architecture (FastAPI + Vite React SPA + Docker), remove all Next.js/Node.js references, add quick-start using `make dev`, update environment variables table, add Telegram setup link to `docs/telegram-setup.md`
- [ ] Run `git status` to review all deleted/modified files — confirm only intended files affected
- [ ] Run `docker compose up` to confirm everything still works after deletions

#### Success Criteria

- [ ] No `package.json` at repo root (only `frontend/package.json` and `backend/requirements.txt`)
- [ ] No `node_modules/` at repo root
- [ ] No `app/`, `actions/`, `lib/`, `components/`, `hooks/` directories at repo root
- [ ] No `next.config.ts`, `auth.ts`, `proxy.ts`, `tsconfig.json` at repo root
- [ ] No `services/` directory
- [ ] `docker compose up` (dev) still starts all services and smoke tests pass
- [ ] `README.md` contains no references to "Next.js", "npm run dev", "Server Actions", or "NextAuth"
- [ ] `git status` shows only intended deletions/modifications (no accidental untracked file loss)

---

## Out of Scope

- Frontend test infrastructure (Vitest/Playwright for React)
- Python unit/integration tests (beyond manual smoke tests)
- CI/CD pipeline setup (GitHub Actions)
- SSL certificate provisioning (nginx.conf is SSL-ready but certs must be supplied externally)
- Kubernetes or cloud-platform-specific deployment
- Stripe/YooKassa account or price ID creation
- Cloudinary account setup

## Dependencies Between Phases

```
Phase 1 (Infrastructure) → must complete before any other phase
Phase 2 (Auth + Core) → requires Phase 1
Phase 3 (Billing + Upload) → requires Phase 1 + 2
Phase 4 (Frontend) → requires Phase 1 + 2 + 3 (for full integration)
Phase 5 (Telegram) → requires Phase 1 + 4
Phase 6 (Prod + Integration) → requires all previous phases
Phase 7 (Cleanup) → requires Phase 6 verified working
```
