# 04. Бизнес-процессы и сценарии

## 1) Регистрация и вход

### Регистрация

Файлы:

- `components/forms/register-form.tsx`
- `actions/auth.ts#registerAction`

Поток:

1. Пользователь отправляет форму регистрации.
2. Валидация `registerSchema`.
3. `supabase.auth.signUp(...)`.
4. Upsert профиля в `profiles`.
5. Пользователь подтверждает email через письмо.

### Вход

Файлы:

- `components/forms/login-form.tsx`
- `actions/auth.ts#loginAction`

Поток:

1. Ввод email/password.
2. Валидация `loginSchema`.
3. `supabase.auth.signInWithPassword`.
4. Redirect в `/dashboard`.

### Magic link вход

- `actions/auth.ts#sendMagicLinkAction`
- Redirect URL: `/auth/callback`

### Восстановление пароля

Файлы:

- `/forgot-password`, `/reset-password`
- `actions/auth.ts#forgotPasswordAction`, `resetPasswordAction`

Поток:

1. Пользователь запрашивает reset link.
2. Supabase отправляет письмо с redirect на `/auth/callback?next=/reset-password`.
3. Callback меняет code -> session и переводит на `/reset-password`.
4. Пользователь задает новый пароль.
5. Redirect в `/dashboard`.

## 2) Онбординг магазина

Файл:

- `actions/onboarding.ts#createShopAction`

Поток:

1. Валидация входа (`onboardingSchema`).
2. Создание/repair `shops`, `shop_users`, `shop_settings`, `subscriptions`.
3. Для free/demo режима подписка сразу `active`, иначе `trialing`.
4. Redirect в dashboard.

## 3) Управление каталогом

### Категории

- `actions/categories.ts`
- CRUD + slug generation + revalidate storefront/dashboard.

### Товары

- `actions/products.ts`
- Валидация `productSchema`.
- Нормализация gallery.
- Поддержка новых полей `size_label/is_food/weight_grams`.
- Fallback для старой схемы БД (legacy columns absent).

## 4) Публичная витрина и checkout

### Storefront

Файлы:

- `app/shop/[slug]/page.tsx`
- `components/storefront/*`

Источник данных:

- `lib/queries.ts#getPublicShopBySlug`
- `lib/queries.ts#getPublicShopProductBySlug`

### Checkout

API:

- `app/api/orders/route.ts`

Сервис:

- `lib/orders/checkout-service.ts`

Шаги:

1. Rate-limit по IP.
2. Проверка серверного ключа Supabase.
3. Валидация `checkoutSchema`.
4. Загрузка контекста магазина (`shop_settings`, `subscriptions`).
5. Проверка, что магазин может принимать заказы (`canAcceptOrders`).
6. Загрузка товаров, валидация доступности.
7. Расчет subtotal/delivery/total.
8. Upsert клиента по `(shop_id, phone)`.
9. Создание `orders` + `order_items`.
10. Обновление customer stats.
11. Отправка Telegram-уведомления.

## 5) Биллинг и подписка

### Создание checkout

- `actions/billing.ts#createBillingCheckoutAction`

Варианты:

- `demo`: мгновенная активация подписки в БД.
- `yookassa`: создание платежа + redirect на confirmation_url.
- `stripe`: создание Stripe Checkout Session + redirect на `session.url`.

### Stripe webhook

- `app/api/stripe/webhook/route.ts`

События:

- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`
- `invoice.payment_succeeded`

### YooKassa webhook

- `app/api/yookassa/webhook/route.ts`

Особенность:

- payload не доверяется, платеж перепроверяется через `getYooKassaPayment`.

## 6) Dashboard и аналитика

### Обзор

- `app/dashboard/page.tsx`
- `lib/queries.ts#getDashboardMetrics`
- `lib/queries.ts#getDashboardOrderAnalytics`

Показывается:

- базовые KPI (orders, revenue, products, customers)
- динамика за период (сравнение с предыдущим периодом)
- качество потока заказов (статусы/источники)
- дневная аналитика по выручке и заказам

### Заказы/клиенты

- `components/dashboard/orders-workspace.tsx`
- `components/dashboard/customers-workspace.tsx`

Возможности:

- фильтрация, поиск, сортировки
- обновление статуса заказа (`actions/orders.ts`)

## 7) Доступ и авторизация по интерфейсу

- На маркетинговых страницах CTA динамический:
  - гость -> `Вход/Начать`
  - авторизованный -> `Кабинет`
- `/login`, `/register`, `/forgot-password` перенаправляют авторизованных в `/dashboard`.
