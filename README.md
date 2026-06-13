# Витрина

SaaS-платформа для создания Telegram-магазинов. Малый бизнес (цветы, кондитерская, украшения и др.) получает публичную витрину с каталогом, корзиной и оплатой — открывается прямо в Telegram.

---

## Архитектура

```
Покупатель (браузер / Telegram WebApp)
            ↓
     Next.js App (основное приложение)
     ├── React UI          — лендинг, витрина, дашборд
     ├── Server Actions    — вся бизнес-логика (мутации)
     └── API Routes        — webhook-и, загрузка файлов, auth callback
            ↓
     PostgreSQL  ←→  Prisma ORM
```

**Один процесс — Next.js** — закрывает и фронтенд, и бекенд.  
`services/python-api/` — отдельный FastAPI-сервис с альтернативной реализацией тех же эндпоинтов на Python (экспериментальный, не используется в основном деплое).

---

## Стек технологий

| Слой | Технологии |
|------|-----------|
| Фреймворк | Next.js 16 (App Router) |
| Язык | TypeScript 5.9 |
| UI | React 19 + Tailwind CSS 3.4 |
| Анимации | Framer Motion 12, GSAP 3.15, Lenis 1.3 |
| Иконки | Lucide React + кастомные SVG (`components/icons/`) |
| Формы | React Hook Form + Zod |
| ORM | Prisma 6.9 |
| База данных | PostgreSQL |
| Аутентификация | NextAuth.js v5 + `@auth/prisma-adapter` |
| Платежи | Stripe, ЮKassa |
| Изображения | Cloudinary |
| Email | Nodemailer |
| Тесты | Vitest 4.1 |

---

## Структура проекта

```
.
├── app/                        # Next.js App Router — страницы и API
│   ├── api/
│   │   ├── auth/[...nextauth]/ # NextAuth обработчик
│   │   ├── orders/             # Оформление заказа (публичный API)
│   │   ├── upload/             # Загрузка изображений через Cloudinary
│   │   ├── stripe/webhook/     # Stripe webhook
│   │   └── yookassa/webhook/   # ЮKassa webhook
│   ├── dashboard/              # Личный кабинет владельца магазина
│   │   ├── admin/              # Суперадмин (только для isSuperAdmin)
│   │   ├── billing/            # Управление подпиской
│   │   ├── categories/         # Категории товаров
│   │   ├── customers/          # Покупатели
│   │   ├── onboarding/         # Онбординг нового магазина
│   │   ├── orders/             # Заказы
│   │   ├── products/           # Товары
│   │   └── settings/           # Настройки магазина
│   ├── shop/[slug]/            # Публичная витрина магазина
│   │   └── products/[slug]/    # Страница товара
│   ├── login/, register/       # Аутентификация
│   ├── forgot-password/        # Восстановление пароля
│   ├── reset-password/
│   ├── pricing/                # Страница тарифов
│   ├── features/               # Страница возможностей
│   └── page.tsx                # Лендинг
│
├── actions/                    # Next.js Server Actions (мутации данных)
│   ├── admin.ts                # Управление пользователями и магазинами
│   ├── auth.ts                 # Регистрация, вход, сброс пароля
│   ├── billing.ts              # Подписки, оплата
│   ├── categories.ts           # CRUD категорий
│   ├── onboarding.ts           # Создание магазина
│   ├── orders.ts               # Статусы заказов
│   ├── products.ts             # CRUD товаров
│   ├── settings.ts             # Настройки магазина
│   └── shared.ts               # Общие хелперы для actions
│
├── components/
│   ├── dashboard/              # Таблицы, карточки, sidebar дашборда
│   ├── forms/                  # Формы (товар, категория, онбординг, auth)
│   ├── icons/                  # Кастомные SVG-иконки (Telegram, цветок и др.)
│   ├── landing/                # Блоки лендинга (hero, features, pricing и др.)
│   ├── layout/                 # Хедер, футер
│   ├── providers/              # React провайдеры (app, Telegram redirect)
│   ├── storefront/             # Витрина (карточки товаров, корзина, checkout)
│   └── ui/                     # Базовые UI-примитивы (button, input и др.)
│
├── lib/                        # Утилиты и внешние сервисы
│   ├── validators/             # Zod-схемы валидации (auth, catalog, orders)
│   ├── orders/                 # Checkout-сервис
│   ├── access.ts               # Проверка прав доступа
│   ├── auth.ts                 # Auth хелперы (getSession, requireAuth)
│   ├── billing.ts              # Логика биллинга (Stripe / ЮKassa / demo)
│   ├── cloudinary.ts           # Загрузка изображений
│   ├── constants.ts            # Тарифы, константы приложения
│   ├── email.ts                # Отправка email через Nodemailer
│   ├── prisma.ts               # Prisma Client (singleton)
│   ├── queries.ts              # Переиспользуемые DB-запросы
│   ├── rate-limit.ts           # Rate limiting для публичных endpoint-ов
│   ├── stripe.ts               # Stripe Client
│   ├── telegram.ts             # Telegram Bot API (уведомления о заказах)
│   └── yookassa.ts             # ЮKassa Client
│
├── hooks/                      # Custom React хуки
│   ├── use-cart.ts             # Корзина (localStorage)
│   └── use-telegram.ts         # Определение Telegram WebApp контекста
│
├── types/                      # TypeScript типы
│   ├── domain.ts               # Бизнес-сущности
│   ├── next-auth.d.ts          # Расширение типов NextAuth
│   └── telegram.ts             # Типы Telegram WebApp API
│
├── tests/                      # Unit-тесты (Vitest)
│   ├── lib/telegram.test.ts
│   └── validators/
│
├── docs/                       # Техническая документация
│   ├── 01-project-overview.md
│   ├── 02-architecture.md
│   ├── 03-domain-model.md
│   ├── 04-business-flows.md
│   ├── 05-dependencies-and-infra.md
│   └── 06-improvements-roadmap.md
│
├── prisma/
│   └── schema.prisma           # Схема БД (14 моделей)
│
├── services/
│   └── python-api/             # FastAPI-сервис на Python
│                               # Альтернативная реализация бекенда.
│                               # Не используется в основном деплое.
│                               # Запускается отдельно на порту 8000.
│
├── auth.ts                     # NextAuth конфигурация (провайдеры, callbacks)
├── auth.config.ts              # Базовая конфигурация (Edge-совместимая)
├── proxy.ts                    # Next.js middleware (роутинг, защита маршрутов)
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── .env.example                # Шаблон переменных окружения
```

---

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка окружения

```bash
cp .env.example .env.local
```

Заполнить как минимум:

```bash
DATABASE_URL=postgresql://user:password@localhost:5432/vitrina
NEXTAUTH_SECRET=случайная-строка-32-символа
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Применить схему БД

```bash
npx prisma db push      # для разработки
# или
npx prisma migrate dev  # для production-like окружения
```

### 4. Запуск

```bash
npm run dev
```

Приложение поднимется на `http://localhost:3000`.

---

## Переменные окружения

| Переменная | Описание | Обязательная |
|-----------|----------|:---:|
| `DATABASE_URL` | PostgreSQL connection string | ✓ |
| `NEXTAUTH_SECRET` | Секрет для подписи сессий (32+ символа) | ✓ |
| `NEXTAUTH_URL` | Публичный URL приложения | ✓ |
| `NEXT_PUBLIC_APP_URL` | Публичный URL (для клиентского кода) | ✓ |
| `TELEGRAM_BOT_TOKEN` | Токен бота для уведомлений о заказах | — |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary для хранения изображений | — |
| `CLOUDINARY_API_KEY` | | — |
| `CLOUDINARY_API_SECRET` | | — |
| `EMAIL_FROM` | Адрес отправителя писем | — |
| `EMAIL_SERVER` | SMTP connection string | — |
| `BILLING_PROVIDER` | `demo` / `stripe` / `yookassa` | ✓ |
| `STRIPE_SECRET_KEY` | | при Stripe |
| `STRIPE_WEBHOOK_SECRET` | | при Stripe |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | | при Stripe |
| `STRIPE_STARTER_PRICE_ID` | ID тарифа Starter в Stripe | при Stripe |
| `STRIPE_PRO_PRICE_ID` | ID тарифа Pro | при Stripe |
| `STRIPE_BUSINESS_PRICE_ID` | ID тарифа Business | при Stripe |
| `YOOKASSA_SHOP_ID` | | при ЮKassa |
| `YOOKASSA_SECRET_KEY` | | при ЮKassa |

Для локальной разработки без оплаты:

```bash
BILLING_PROVIDER=demo
NEXT_PUBLIC_BILLING_PROVIDER=demo
BILLING_DEMO_MODE=true
NEXT_PUBLIC_BILLING_DEMO_MODE=true
DEMO_FULL_ACCESS_EMAILS=you@example.com
```

---

## Настройка сервисов

### Telegram-бот

1. Создать бота через `@BotFather`, получить `TELEGRAM_BOT_TOKEN`.
2. Каждый владелец магазина вводит свой `telegram_chat_id` в настройках дашборда.
3. При новом заказе бот отправляет сообщение с кнопкой-ссылкой на `/dashboard/orders`.

Для Telegram WebApp витрина открывается по ссылке типа:
```
https://t.me/НазваниеБота/app
```

### Cloudinary

Используется для хранения изображений товаров. Загрузка происходит через `/api/upload` (Server-side signed upload).

1. Создать аккаунт на cloudinary.com.
2. Добавить `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

### Stripe

1. Создать три тарифа (Products → Prices) в Stripe Dashboard.
2. Настроить webhook на `https://your-domain.com/api/stripe/webhook`.
3. Подписаться на события: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`, `invoice.payment_failed`.

### ЮKassa

1. Создать магазин, получить `YOOKASSA_SHOP_ID` и `YOOKASSA_SECRET_KEY`.
2. Настроить уведомления на `https://your-domain.com/api/yookassa/webhook`.
3. Подписаться минимум на `payment.succeeded`.

---

## Тесты

```bash
npm run test          # запуск
npm run test:watch    # watch-режим
```

---

## Деплой (Vercel)

1. Импортировать репозиторий в Vercel.
2. Добавить все переменные окружения из `.env.example`.
3. Убедиться, что `DATABASE_URL` указывает на production PostgreSQL.
4. После деплоя прогнать `npx prisma migrate deploy` (или через `postbuild` скрипт).
5. Направить webhook-и Stripe / ЮKassa на production URL.

---

## Python API (services/python-api/)

Отдельный FastAPI-сервис с альтернативной реализацией бекенда на Python. Не входит в основной деплой — запускается независимо:

```bash
cd services/python-api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

OpenAPI-документация: `http://localhost:8000/docs`

---

## Полная документация

Техническая документация в `docs/`:

- [01. Обзор проекта](docs/01-project-overview.md)
- [02. Архитектура и модули](docs/02-architecture.md)
- [03. Модель данных](docs/03-domain-model.md)
- [04. Бизнес-процессы](docs/04-business-flows.md)
- [05. Зависимости и инфраструктура](docs/05-dependencies-and-infra.md)
- [06. Roadmap](docs/06-improvements-roadmap.md)
