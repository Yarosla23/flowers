# 05. Зависимости и инфраструктура

## Runtime зависимости

### Основной фреймворк и UI

- `next` — маршрутизация, SSR/RSC, API routes.
- `react`, `react-dom` — компонентная модель.
- `tailwindcss`, `tailwind-merge`, `clsx`, `class-variance-authority` — стили и variants.
- `lucide-react` — иконки.
- `sonner` — toast-сообщения.

### Формы и валидация

- `react-hook-form` — управление формами.
- `@hookform/resolvers` — интеграция с валидацией.
- `zod` — схемы валидации для server actions и API.

### Данные и интеграции

- `@supabase/ssr` — SSR-клиенты Supabase (browser/server middleware).
- `@supabase/supabase-js` — admin/browser API клиент.
- `stripe` — Stripe checkout/webhook integration.
- `date-fns` — утилиты для дат (локально в UI/бизнес-логике).

## Dev зависимости

- `typescript`, `@types/*` — типизация.
- `eslint`, `eslint-config-next` — lint.
- `vitest` — unit tests.
- `postcss`, `autoprefixer` — build CSS pipeline.

## Скрипты npm

- `npm run dev` — локальная разработка.
- `npm run build` — production build.
- `npm run start` — запуск production-сборки.
- `npm run lint` — eslint.
- `npm run typecheck` — `tsc --noEmit`.
- `npm run test` — unit-тесты.
- `npm run test:watch` — интерактивный режим тестов.

## Переменные окружения

См. `.env.example`:

- Supabase:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY`
- Billing:
  - `BILLING_PROVIDER`, `NEXT_PUBLIC_BILLING_PROVIDER`
  - `BILLING_DEMO_MODE`, `NEXT_PUBLIC_BILLING_DEMO_MODE`
  - `DEMO_FULL_ACCESS_EMAILS`
- YooKassa:
  - `YOOKASSA_SHOP_ID`, `YOOKASSA_SECRET_KEY`
- Stripe:
  - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
  - `STRIPE_STARTER_PRICE_ID`, `STRIPE_PRO_PRICE_ID`, `STRIPE_BUSINESS_PRICE_ID`
- Telegram:
  - `TELEGRAM_BOT_TOKEN`
- URL:
  - `NEXT_PUBLIC_APP_URL`

## Инфраструктурные узлы

### Supabase

- Auth: email/password, magic link, reset password.
- Postgres: бизнес-сущности + RLS.
- Storage: public bucket `shop-assets` для медиа.

### Платежные системы

- Stripe для глобального биллинга.
- YooKassa для локального биллинга.
- Demo mode для разработческой/админской работы.

### Telegram

- Уведомления о новых заказах в чат магазина.
- Кнопки в сообщении ведут в dashboard или web app.

## Точки отказа и что мониторить

- Ошибки Supabase admin key.
- Сбой webhook-обработчиков.
- Ошибки checkout API.
- Ошибки отправки Telegram.
- Статусы подписок (`past_due`, `inactive`) и влияние на прием заказов.
