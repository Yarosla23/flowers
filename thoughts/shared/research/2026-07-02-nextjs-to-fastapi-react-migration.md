---
date: 2026-07-02T21:57:05+03:00
researcher: Claude
git_commit: 63adc0985c4e005c12e6de5e62e0ee966c153725
branch: master
repository: flowers
topic: "Full application inventory for rewriting Next.js SaaS platform to Python FastAPI + React"
tags: [research, codebase, migration, fastapi, react, nextjs, prisma, sqlalchemy, architecture]
status: complete
last_updated: 2026-07-02
last_updated_by: Claude
---

# Research: Rewrite Next.js app to Python FastAPI + React

## Research Question

Полный анализ приложения ("Витрина" — SaaS-платформа для Telegram-магазинов цветов/кондитерских) для последующего переписывания на Python FastAPI (backend) + React (frontend).

## Summary

Приложение — монолит на Next.js 16 (App Router), где UI, Server Actions (бизнес-логика/мутации) и API Routes (вебхуки, загрузка файлов) работают в одном процессе поверх PostgreSQL через Prisma. Это мультитенантная SaaS для управления Telegram-магазинами: витрина с каталогом, корзиной и оформлением заказа для покупателей, дашборд для владельцев магазинов (товары, категории, заказы, клиенты, настройки, биллинг), суперадмин-панель.

**Важное открытие: в репозитории уже существует частичная реализация на FastAPI** — `services/python-api/` — экспериментальный сервис с SQLAlchemy 2.0, JWT-авторизацией, покрывающий auth, shops/onboarding, категории, товары, storefront, checkout и dashboard-аналитику. Он реализует ~70% нужной бизнес-логики, но многого не хватает: биллинга (Stripe/ЮKassa), CRUD клиентов, загрузки файлов, обновления профиля магазина, email-потоков (magic link/сброс пароля), ролевого разграничения прав. Эту кодовую базу разумно взять за отправную точку миграции, а не переписывать с нуля.

Всего в проекте: 14 таблиц БД (Prisma) / 9 моделей (SQLAlchemy, без Account/Session/VerificationToken — они не нужны без NextAuth), ~40 бизнес-операций (Server Actions + REST-эндпоинт), 5 внешних интеграций (Cloudinary, Stripe, ЮKassa, Telegram Bot API, SMTP), ~50 React-компонентов.

## Detailed Findings

### 1. Текущий стек (Next.js-приложение)

| Слой | Технология |
|---|---|
| Фреймворк | Next.js 16 (App Router), React 19.2, TypeScript 5.9 |
| Стили | Tailwind CSS 3.4, Framer Motion, GSAP, Lenis (smooth scroll) |
| Формы | React Hook Form + Zod |
| ORM/БД | Prisma 6.9 → PostgreSQL |
| Auth | NextAuth.js v5 (beta) + `@auth/prisma-adapter`, JWT-сессии, credentials-провайдер (bcrypt) |
| Платежи | Stripe SDK, ЮKassa (raw HTTP) |
| Изображения | Cloudinary |
| Email | Nodemailer (SMTP) |
| Тесты | Vitest |

Ключевые файлы: [package.json](package.json), [prisma/schema.prisma](prisma/schema.prisma), [auth.ts](auth.ts), [auth.config.ts](auth.config.ts), [proxy.ts](proxy.ts) (Edge middleware).

### 2. Существующий FastAPI-прототип (`services/python-api/`)

Уже частично готовая целевая архитектура. Стек: FastAPI 0.115, SQLAlchemy 2.0 (sync), Pydantic v2, `python-jose` (JWT), `passlib[bcrypt]`, `httpx`. БД по умолчанию SQLite (`sqlite:///./flowers.db`), переключается через `DATABASE_URL`.

**Структура:**
```
app/
├── main.py              # FastAPI factory, CORS, роутеры, авто-create_all на старте (без Alembic)
├── core/
│   ├── config.py        # pydantic-settings, .env
│   ├── security.py      # bcrypt hashing + HS256 JWT
│   ├── telegram.py      # verify_telegram_init_data + send_telegram_message (httpx sync)
│   └── text.py          # sanitize_plain_text, slugify
├── db/
│   ├── models.py        # 9 SQLAlchemy моделей
│   ├── base.py, session.py
│   └── seed_demo.py
├── api/
│   ├── deps.py          # get_current_user (OAuth2PasswordBearer), require_membership
│   └── routes/
│       ├── auth.py         # register, login, telegram-webapp, me
│       ├── shops.py         # onboarding, mine, settings, categories, products, orders, customers/count
│       ├── storefront.py    # публичная витрина + checkout
│       └── dashboard.py     # metrics, analytics
├── services/checkout.py  # бизнес-логика оформления заказа
└── schemas/*.py          # Pydantic request/response модели
```

**Полный список реализованных эндпоинтов** (`/api/v1` prefix):

Auth:
- `POST /auth/register`, `POST /auth/login`, `POST /auth/telegram-webapp`, `GET /auth/me`

Shops (Bearer + `require_membership` внутри хендлера):
- `POST /shops/onboarding`, `GET /shops/mine`
- `GET/PUT /shops/{shop_id}/settings`
- `GET/POST /shops/{shop_id}/categories`, `PATCH/DELETE /shops/{shop_id}/categories/{id}`
- `GET/POST /shops/{shop_id}/products`, `PATCH/DELETE /shops/{shop_id}/products/{id}`
- `GET /shops/{shop_id}/orders`, `PATCH /shops/{shop_id}/orders/{id}/status`
- `GET /shops/{shop_id}/customers/count`
- `GET /shops/{shop_id}/dashboard/metrics`, `GET /shops/{shop_id}/dashboard/analytics`

Storefront (публичные):
- `GET /storefront/{shop_slug}`, `GET /storefront/{shop_slug}/products/{product_slug}`
- `POST /storefront/checkout`

**Чего не хватает в прототипе** (нужно доделать при миграции):
- Биллинг: нет ни одного эндпоинта — ни Stripe checkout/webhook, ни ЮKassa checkout/webhook, ни demo-активации плана. Модель `Subscription` есть, но не используется никакой бизнес-логикой кроме создания при онбординге.
- Загрузка файлов — нет эндпоинта, эквивалентного `/api/upload` (Cloudinary).
- CRUD клиентов — есть только `customers/count`, нет списка/деталей клиента.
- `PATCH /shops/{shop_id}` — нет обновления самого магазина (имя, город, телефон, лого, зоны доставки) после онбординга.
- Email-потоки: magic link, forgot/reset password — отсутствуют полностью (нет `PasswordResetToken` модели, нет SMTP-интеграции).
- Ролевое разграничение: `ShopUser.role` (owner/manager/staff) хранится, но `require_membership` не различает роли — у всех одинаковый доступ.
- Суперадмин: `is_super_admin` есть в модели `User`, но нет admin-роутов (например, suspend/activate shop).
- `order_number` считается глобально через `MAX(order_number)+1` по всем магазинам, а не per-shop — баг, который стоит исправить при миграции.
- Нет Alembic-миграций (только `create_all` на старте) — для продакшена потребуется добавить.
- Rate limiting на checkout отсутствует (в Next.js есть in-memory лимитер).

### 3. Модель данных (Prisma → сравнение с SQLAlchemy-прототипом)

Полная схема: [prisma/schema.prisma](prisma/schema.prisma).

**Auth.js-специфичные модели, НЕ нужны в FastAPI-версии** (миграция на собственный JWT-auth их устраняет):
- `Account`, `Session`, `VerificationToken` — специфичны для NextAuth adapter-паттерна.
- `PasswordResetToken` — нужна логика, но не Auth.js-adapter формат; в SQLAlchemy-прототипе такой модели ещё нет, надо добавить.

**Бизнес-модели (14 → присутствуют почти все в SQLAlchemy, см. §2):**
`User`, `Shop`, `ShopUser`, `Category`, `Product`, `Customer`, `Order`, `OrderItem`, `Subscription`, `ShopSettings`.

Ключевые нюансы схемы:
- Все внешние ключи в стиле мультитенантности: почти все таблицы имеют `shopId` и авторизация проверяется через `WHERE shopId = ownedShopId` (в Prisma-версии — `updateMany`/`deleteMany` с этим условием; в SQLAlchemy-версии — `require_membership`).
- `Product.gallery` и `Shop.deliveryZones` — JSON-поля (списки объектов/строк).
- Составные уникальные ключи: `(shopId, slug)` на Category/Product, `(shopId, phone)` на Customer, `(shopId, userId)` на ShopUser.
- Order/OrderItem денормализуют цену на момент заказа (`unitPrice`, `totalPrice`, `title`, `imageUrl` копируются, а не читаются каждый раз из Product).

### 4. Бизнес-логика — полная карта Server Actions → REST

Источник: [actions/*.ts](actions/), [lib/orders/checkout-service.ts](lib/orders/checkout-service.ts), [app/api/orders/route.ts](app/api/orders/route.ts).

| Server Action | Метод/путь для FastAPI | Auth | Реализовано в прототипе? |
|---|---|---|---|
| `loginAction` | `POST /auth/login` | Public | ✅ |
| `registerAction` | `POST /auth/register` | Public | ✅ |
| `sendMagicLinkAction` | `POST /auth/magic-link` | Public | ❌ |
| `forgotPasswordAction` | `POST /auth/forgot-password` | Public | ❌ |
| `resetPasswordAction` | `POST /auth/reset-password` | Public (токен) | ❌ |
| `signOutAction` | `POST /auth/logout` (или чисто клиентский discard токена) | Session | — |
| `createBillingCheckoutAction` | `POST /billing/checkout` | Shop member | ❌ |
| Stripe webhook | `POST /billing/webhooks/stripe` | Подпись Stripe | ❌ |
| YooKassa webhook | `POST /billing/webhooks/yookassa` | Верификация через повторный GET к API | ❌ |
| `createCategoryAction` | `POST /shops/{id}/categories` | Shop member | ✅ |
| `updateCategoryAction` | `PATCH /shops/{id}/categories/{catId}` | Shop member | ✅ |
| `deleteCategoryAction` | `DELETE /shops/{id}/categories/{catId}` | Shop member | ✅ |
| `createShopAction` (onboarding) | `POST /shops/onboarding` | Authenticated | ✅ |
| `updateOrderStatusAction` | `PATCH /shops/{id}/orders/{orderId}/status` | Shop member | ✅ |
| `POST /api/orders` (checkout) | `POST /storefront/checkout` | Public + rate limit | ✅ (без rate limit) |
| `createProductAction` | `POST /shops/{id}/products` | Shop member | ✅ |
| `updateProductAction` | `PATCH /shops/{id}/products/{prodId}` | Shop member | ✅ |
| `deleteProductAction` | `DELETE /shops/{id}/products/{prodId}` | Shop member | ✅ |
| `updateShopSettingsAction` | `PUT /shops/{id}/settings` | Shop member | ✅ |
| `toggleShopSuspensionAction` | `PATCH /admin/shops/{id}/suspension` | Super-admin | ❌ |
| `POST /api/upload` (Cloudinary) | `POST /upload` | Session | ❌ |

**Детали чувствительных потоков:**

- **Checkout** ([lib/orders/checkout-service.ts](lib/orders/checkout-service.ts)): валидация будущей даты доставки, загрузка активного магазина по slug, проверка `canAcceptOrders` (biллинг-статус + `checkoutEnabled`), загрузка товаров, проверка `out_of_stock`, апсерт клиента по `(shopId, phone)`, создание заказа с денормализованными позициями, обновление статистики клиента (best-effort), отправка HTML-уведомления в Telegram (best-effort, ошибки логируются и не прерывают ответ).
- **Stripe webhook** ([app/api/stripe/webhook/route.ts](app/api/stripe/webhook/route.ts)): требует **сырое тело запроса** (не распарсенное) для проверки HMAC-подписи — критично для FastAPI-реализации (`await request.body()` до любого парсинга). Обрабатывает 5 событий, маппит статусы Stripe → внутренние статусы подписки.
- **YooKassa webhook** ([app/api/yookassa/webhook/route.ts](app/api/yookassa/webhook/route.ts)): не проверяет подпись напрямую — вместо этого **перезапрашивает платёж через GET `/v3/payments/{id}`** и сверяет metadata. ID платежа ЮKassa хранится в поле `stripeCheckoutSessionId` (переиспользование колонки — стоит переименовать в FastAPI-версии, например `external_checkout_id`).
- **Биллинг-провайдер выбирается динамически** ([lib/billing.ts](lib/billing.ts)): demo-режим (env-флаг) → ЮKassa (если заданы ключи) → Stripe (если задан ключ) → fallback demo.

### 5. Внешние интеграции (полная спецификация для портирования на Python)

| Сервис | Метод | Что делает |
|---|---|---|
| **Cloudinary** | `cloudinary` npm → нужен `cloudinary` Python SDK | Upload buffer/URL → `{url, publicId}`, delete по `publicId`. Лимит 10MB, разрешённые MIME на клиенте. |
| **Stripe** | `stripe` npm → `stripe` Python SDK | Checkout Session (`mode: subscription`), webhook с 5 событиями (см. §4) |
| **ЮKassa** | raw `fetch` → `httpx` | `POST /v3/payments` (Basic auth `shopId:secretKey`, `Idempotence-Key`), `GET /v3/payments/{id}` |
| **Telegram Bot API** | raw `fetch` → `httpx` (уже есть в прототипе, sync) | `POST /sendMessage` (HTML, inline keyboard); HMAC-верификация `initData` для Mini App auth (уже реализовано в прототипе — [services/python-api/app/core/telegram.py](services/python-api/app/core/telegram.py)) |
| **SMTP (Nodemailer)** | `nodemailer` → `fastapi-mail` или `smtplib`/`aiosmtplib` | 2 письма: password reset, magic link |

### 6. Frontend — компонентная карта для React (без Next.js специфики)

Полный список: [components/](components/), [hooks/](hooks/).

**Компоненты без изменений в логике** (чистые presentational, легко переносятся 1:1): `stat-card`, `order-status-badge`, `product-card`, `sidebar` (заменить `usePathname` на `react-router` эквивалент).

**Компоненты, вызывающие Server Actions → требуют замены на `fetch`/React Query к REST API:**
- `login-form.tsx`, `register-form.tsx` → `POST /auth/login`, `/auth/register`
- `category-form.tsx`, `categories-table.tsx` → CRUD категорий
- `product-form.tsx` → CRUD товаров (сложная форма с медиа-галереей)
- `settings-form.tsx` → `PUT /shops/{id}/settings`
- `order-status-control.tsx` → `PATCH .../status` (сейчас — оптимистичное обновление через `useTransition`, в React — аналогично через local state + rollback on error)
- `onboarding-wizard.tsx` → `POST /shops/onboarding` (сложный 7-шаговый визард с черновиком в localStorage — логика черновика переносится как есть)

**Компоненты, уже делающие `fetch` к REST (минимальная миграция — только смена базового URL):**
- `image-upload-field.tsx`, `product-media-uploader.tsx` → `POST /upload`
- `checkout-form.tsx` → `POST /storefront/checkout` (переименовать путь с `/api/orders`)

**Специфика Telegram Mini App** ([hooks/use-telegram.ts](hooks/use-telegram.ts), [components/providers/telegram-redirect.tsx](components/providers/telegram-redirect.tsx)): чтение `window.Telegram.WebApp`, `ready()`, deep-link редирект по `start_param` на `/shop/{slug}`. Скрипт `https://telegram.org/js/telegram-web-app.js` подключается в root layout — в React нужно подключить в `index.html`.

**Cart** ([hooks/use-cart.ts](hooks/use-cart.ts)): чистый client-side hook на localStorage, ключ на магазин — переносится без изменений на React.

**Auth-специфика для замены:** сейчас NextAuth даёт JWT-сессию + Edge middleware ([proxy.ts](proxy.ts)) для защиты роутов и redirect на `/login`. В React+FastAPI это станет: JWT в localStorage/httpOnly cookie + защищённые роуты через React Router loader/guard, плюс `Authorization: Bearer` header на все авторизованные запросы (уже так делает прототип — `OAuth2PasswordBearer`).

### 7. Инфраструктура и деплой

- [docker-compose.yml](docker-compose.yml): Postgres 16 + Next.js app в одном compose-файле, dev-режим (`npm run dev` внутри контейнера).
- [Dockerfile](Dockerfile) — для Next.js app.
- README описывает деплой на Vercel с ручным запуском `prisma migrate deploy` после билда.
- `services/python-api/` запускается **полностью отдельно** (свой venv, свой `.env`, порт 8000, SQLite по умолчанию) — сейчас это несвязанный экспериментальный сервис, не подключённый к продакшен-Postgres и не проксируемый из основного приложения.
- Тесты: [tests/lib/telegram.test.ts](tests/lib/telegram.test.ts), [tests/validators/catalog.test.ts](tests/validators/catalog.test.ts), [tests/validators/orders.test.ts](tests/validators/orders.test.ts) — Vitest, покрывают только валидаторы и Telegram HMAC. Нет интеграционных тестов бизнес-логики — будет полезно написать pytest-эквиваленты при миграции, т.к. регрессионного покрытия почти нет.

## Code References

- [package.json](package.json) — зависимости и скрипты текущего Next.js-приложения
- [prisma/schema.prisma](prisma/schema.prisma) — полная схема БД, 14 моделей
- [services/python-api/app/db/models.py](services/python-api/app/db/models.py) — SQLAlchemy-эквивалент, 9 моделей (без NextAuth-таблиц)
- [services/python-api/app/api/routes/](services/python-api/app/api/routes/) — существующие FastAPI роуты (auth, shops, storefront, dashboard)
- [services/python-api/app/services/checkout.py](services/python-api/app/services/checkout.py) — Python-версия checkout-сервиса
- [lib/orders/checkout-service.ts](lib/orders/checkout-service.ts) — оригинальная TS-логика checkout (эталон для сверки с Python-версией)
- [actions/](actions/) — все Server Actions (полная бизнес-логика мутаций)
- [lib/billing.ts](lib/billing.ts), [lib/stripe.ts](lib/stripe.ts), [lib/yookassa.ts](lib/yookassa.ts) — логика биллинга, отсутствующая в Python-прототипе
- [lib/telegram.ts](lib/telegram.ts) vs [services/python-api/app/core/telegram.py](services/python-api/app/core/telegram.py) — Telegram-интеграция уже портирована
- [lib/validators/](lib/validators/) — Zod-схемы (эталон для Pydantic-схем)
- [components/forms/](components/forms/), [components/storefront/](components/storefront/), [components/dashboard/](components/dashboard/) — React-компоненты для переноса
- [hooks/use-cart.ts](hooks/use-cart.ts), [hooks/use-telegram.ts](hooks/use-telegram.ts) — клиентские хуки, минимальные изменения
- [auth.ts](auth.ts), [auth.config.ts](auth.config.ts), [proxy.ts](proxy.ts) — текущая NextAuth-конфигурация (подлежит полной замене на JWT-flow из прототипа)
- [docker-compose.yml](docker-compose.yml), [Dockerfile](Dockerfile) — текущая инфраструктура

## Architecture Insights

1. **Мультитенантность через `shopId`-фильтрацию, а не Row-Level Security.** Каждый write-запрос вручную проверяет `WHERE shopId = callerShopId`. При переносе на FastAPI это стоит сохранить как явный паттерн (например, dependency `require_membership(shop_id)`, уже так сделано в прототипе), а не полагаться только на приложенческий уровень без БД-инвариантов.
2. **Best-effort side-effects.** Telegram-уведомления и обновление статистики клиента в checkout — операции, ошибки которых логируются, но не откатывают транзакцию заказа. Это осознанное решение (важнее не потерять заказ, чем гарантировать доставку уведомления) — стоит сохранить в FastAPI-версии (например, через `BackgroundTasks` или try/except с логированием, не блокирующим ответ).
3. **Slug-генерация с ретраями** для категорий/товаров/магазинов — паттерн "проверить существование → добавить суффикс `-2`, `-3`… → повторить" встречается 3 раза почти идентично (actions/categories.ts, actions/products.ts, services/python-api routes) — хороший кандидат на общую утилиту в новой кодовой базе.
4. **Билинг-провайдер выбирается по конфигурации, а не по коду фичи** — единая точка (`getBillingProvider()`) решает demo/stripe/yookassa. В FastAPI-версии стоит сохранить эту абстракцию, так как оба провайдера параллельно поддерживаются (Stripe для международных, ЮKassa для российских карт).
5. **JWT уже валидируется в прототипе через `python-jose` + `OAuth2PasswordBearer`**, что является стандартным FastAPI-паттерном — не требует ре-архитектуры, только доработки (refresh-токены отсутствуют, expiry жёстко 7/30 дней).
6. **Order/OrderItem денормализация цены** — важно сохранить при миграции: `unitPrice`/`totalPrice`/`title` копируются в момент заказа, чтобы исторические заказы не менялись при последующем редактировании товара.
7. **Известный баг для исправления при миграции:** нумерация заказов (`order_number`) в прототипе считается глобально (`MAX() FROM ALL SHOPS`), а не per-shop — при большом числе тенантов это создаёт contention на одной последовательности и раскрывает объём заказов конкурентам. Prisma-версия использует `@default(autoincrement())` — тоже глобальная, но через БД-sequence (более безопасно с точки зрения гонок, но с той же семантической проблемой). Стоит сделать per-shop счётчик.

## Historical Context (from thoughts/ и docs/)

Директория `thoughts/` в репозитории `flowers` была пуста до этого исследования — исторических research/plan документов не найдено.

В корне репозитория уже существует техническая документация ([docs/](docs/)), созданная ранее (даты файлов: май–июнь 2026):
- `docs/01-project-overview.md` — обзор проекта
- `docs/02-architecture.md` — архитектура
- `docs/03-domain-model.md` — модель данных
- `docs/04-business-flows.md` — бизнес-процессы
- `docs/05-dependencies-and-infra.md` — зависимости и инфраструктура
- `docs/06-improvements-roadmap.md` — roadmap улучшений
- `docs/architecture.html`, `docs/stack.html` — визуальные версии (не в git, судя по `git status`)

[README.md](README.md) явно фиксирует текущее назначение `services/python-api/`: *"экспериментальный, не используется в основном деплое"* — то есть миграция на FastAPI уже была начата ранее как эксперимент, но не завершена и не подключена к продакшену.

## Open Questions

1. **Стратегия для `services/python-api/`**: использовать как основу и доращивать до полноты, или переписать с нуля с более строгой архитектурой (async SQLAlchemy, Alembic-миграции с самого начала, ролевые права)? Текущий прототип синхронный (SQLAlchemy sync sessions, sync httpx) — при высокой нагрузке потребуется переход на async (`asyncpg` + `AsyncSession`).
2. **React-стек**: остаться на Next.js как чисто фронтенд-фреймворке (SSR не нужен без Server Actions) или перейти на Vite + React Router (более "чистый" SPA-подход, раз бэкенд теперь отдельный FastAPI-сервис)? Учитывая, что Telegram Mini App не требует SEO/SSR, вероятно предпочтительнее Vite SPA.
3. **Схема БД**: переносить данные из существующего PostgreSQL (Prisma) в новую схему SQLAlchemy, или строить новую БД с нуля? Если есть продакшен-данные — нужен план миграции данных (пока не обнаружено признаков продакшен-нагрузки, вероятно, ранняя стадия проекта).
4. **Auth-миграция пользователей**: у текущих пользователей пароли захешированы bcrypt через NextAuth — при переносе на FastAPI-прототип (тоже bcrypt) хеши переносимы 1:1, миграция паролей не требуется.
5. **Нужно ли сохранять NextAuth OAuth-провайдеры?** — в `auth.config.ts` сейчас `providers: []` (только credentials), значит соцавторизация не используется — упрощает миграцию auth.
