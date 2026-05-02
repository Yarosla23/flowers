# FlowerSaaS

Ориентированный на продакшн MVP SaaS для цветочных магазинов, продающих через Telegram Web App.

Стек технологий:

- Next.js App Router + TypeScript
- Supabase Auth, PostgreSQL, Storage, Realtime-ready schema
- Уведомления через Telegram Bot API
- Биллинг через ЮKassa, Stripe или demo-режим
- Деплой на Vercel

## Что включено

- Мультитенантная модель магазина с использованием `shop_id` и публичных слагов (slugs)
- Аутентификация Supabase: email/пароль и магические ссылки
- Семишаговый процесс онбординга для новых магазинов
- Защищенная панель управления (админка) для товаров, категорий, заказов, клиентов, биллинга и настроек
- Публичная мобильная витрина по адресу `/shop/[slug]`
- Локальная корзина с процессом оформления заказа
- Подписки с поддержкой ЮKassa, Stripe и demo-режима
- Отправка уведомлений о заказах в Telegram с глубокими ссылками в админку
- SQL миграции Supabase с политиками RLS и хранилищем

## Структура проекта

```text
app/
  auth/callback/
  api/orders/
  api/stripe/webhook/
  dashboard/
    admin/
    billing/
    categories/
    customers/
    onboarding/
    orders/
    products/
    settings/
  features/
  login/
  pricing/
  register/
  shop/[slug]/
actions/
components/
  dashboard/
  forms/
  layout/
  providers/
  storefront/
  ui/
hooks/
lib/
  supabase/
  validators/
supabase/migrations/
types/
```

## Модель данных

Основные таблицы:

- `profiles`
- `shops`
- `shop_users`
- `categories`
- `products`
- `customers`
- `orders`
- `order_items`
- `subscriptions`
- `shop_settings`

Начальная миграция находится здесь: [supabase/migrations/20260502180000_initial_schema.sql](supabase/migrations/20260502180000_initial_schema.sql).

## Переменные окружения

Скопируйте `.env.example` в `.env.local` и установите значения:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_SECRET_KEY=
BILLING_PROVIDER=demo
NEXT_PUBLIC_BILLING_PROVIDER=demo
BILLING_DEMO_MODE=false
NEXT_PUBLIC_BILLING_DEMO_MODE=false
DEMO_FULL_ACCESS_EMAILS=
YOOKASSA_SHOP_ID=
YOOKASSA_SECRET_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
TELEGRAM_BOT_TOKEN=
NEXT_PUBLIC_APP_URL=
STRIPE_STARTER_PRICE_ID=
STRIPE_PRO_PRICE_ID=
STRIPE_BUSINESS_PRICE_ID=
```

## Локальная установка

1. Установите зависимости.

```bash
npm install
```

2. Создайте и настройте проект в Supabase.

3. Запустите SQL миграцию в Supabase SQL Editor или через Supabase CLI.

4. Для российского биллинга настройте ЮKassa или оставьте `demo`-режим для тестирования.

5. Создайте Telegram-бота через BotFather и вставьте токен в `TELEGRAM_BOT_TOKEN`.

6. Запустите приложение.

```bash
npm run dev
```

## Настройка Supabase

1. Включите Email-аутентификацию в Supabase Auth.
2. Запустите файл миграции.
3. Убедитесь, что бакет `shop-assets` создан.
4. Оставьте RLS включенным для всех таблиц приложения.
5. Установите URL сайта и URL перенаправления (Redirect URL):

```text
http://localhost:3000/auth/callback
https://your-domain.com/auth/callback
```

## Настройка биллинга

### Демо-режим

Для локального тестирования без оплаты:

```bash
BILLING_PROVIDER=demo
NEXT_PUBLIC_BILLING_PROVIDER=demo
BILLING_DEMO_MODE=true
NEXT_PUBLIC_BILLING_DEMO_MODE=true
DEMO_FULL_ACCESS_EMAILS=ayroslav56@gmail.com
```

В этом режиме витрина и оформление заказов работают без активной подписки, а указанные email получают полный тестовый доступ.

### ЮKassa

1. Создайте магазин в ЮKassa и получите:
   - `YOOKASSA_SHOP_ID`
   - `YOOKASSA_SECRET_KEY`
2. Переключите провайдера:

```bash
BILLING_PROVIDER=yookassa
NEXT_PUBLIC_BILLING_PROVIDER=yookassa
```

3. Настройте URL уведомлений:

```text
https://your-domain.com/api/yookassa/webhook
```

4. Подпишитесь как минимум на событие `payment.succeeded`.

### Stripe

1. Создайте три ежемесячных тарифа в Stripe:
   - Starter
   - Pro
   - Business
2. Добавьте ID цен в:
   - `STRIPE_STARTER_PRICE_ID`
   - `STRIPE_PRO_PRICE_ID`
   - `STRIPE_BUSINESS_PRICE_ID`
3. Настройте конечную точку вебхука:

```text
https://your-domain.com/api/stripe/webhook
```

4. Подпишитесь как минимум на следующие события:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

## Настройка Telegram-бота

1. Создайте бота через BotFather.
2. Добавьте `TELEGRAM_BOT_TOKEN` в окружение.
3. Каждый владелец магазина должен указать свой `telegram_chat_id` в настройках панели управления.
4. Новые заказы инициируют `sendMessage` с инлайн-кнопкой, ведущей в `/dashboard/orders`.

## Загрузка изображений

- Загрузка товаров обрабатывается на стороне клиента с сжатием изображений и сохраняется в Supabase Storage по пути:

```text
shops/{shopId}/products/
```

- На этапе онбординга принимается URL логотипа. Загрузка изображений товаров использует Supabase Storage сразу после создания магазина.

## Деплой на Vercel

1. Отправьте репозиторий на GitHub.
2. Импортируйте проект в Vercel.
3. Добавьте все переменные окружения из `.env.example`.
4. Установите `NEXT_PUBLIC_APP_URL` на ваш продакшн-домен.
5. Выполните повторный деплой после добавления секретов Supabase и платёжного провайдера.
6. Направьте webhook'и Stripe или ЮKassa на продакшн-URL Vercel.
7. В Supabase Auth добавьте продакшн-URL обратного вызова Vercel.

## Заметки по безопасности

- Валидация на стороне сервера реализована с помощью Zod.
- Публичное оформление заказа ограничено по частоте (rate-limiting) в памяти для защиты MVP.
- Секреты хранятся на стороне сервера.
- Маршруты панели управления требуют авторизованных сессий Supabase.
- Stripe webhook проверяет подпись необработанной полезной нагрузки.
- Текст ввода нормализуется на стороне сервера перед сохранением.

## Рекомендуемые следующие шаги

- Добавить вход через Telegram для покупателей витрины.
- Заменить ограничение частоты запросов в памяти на Upstash Redis или Vercel KV.
- Добавить экшены для изменения статуса заказа и ленту заказов в реальном времени.
- Поддержка многопользовательских команд магазина (помимо владельцев).
- Добавить темы публичных витрин для каждого тенанта.
