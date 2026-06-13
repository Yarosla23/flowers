# 02. Архитектура и модули

## Технологический стек

- Framework: Next.js 16 (App Router)
- Язык: TypeScript
- UI: React 19 + Tailwind + shadcn/ui primitives
- Backend BaaS: Supabase (Auth, Postgres, Storage)
- Платежи: Stripe / YooKassa / demo mode
- Нотификации: Telegram Bot API

## Архитектурные слои

### 1) Presentation layer

- `app/**` — маршруты и страницы.
- `components/**` — визуальные компоненты, формы, таблицы, dashboard-блоки.

Ответственность:

- рендер интерфейса
- запуск server actions через формы
- клиентское состояние и UX-поведение

### 2) Application layer

- `actions/**` — серверные действия для CRUD и orchestration.

Ответственность:

- проверка входных данных через validators
- вызов доменной/инфраструктурной логики
- revalidatePath и redirect

### 3) Domain/service layer

- `lib/**` — бизнес-правила и сервисы:
  - `lib/orders/checkout-service.ts` — центральная логика checkout
  - `lib/billing.ts` — правила статусов подписки и провайдера
  - `lib/auth.ts` — access control и текущий пользователь
  - `lib/queries.ts` — чтение данных и агрегации аналитики
  - `lib/validators/**` — схемы валидации

Ответственность:

- детерминированная бизнес-логика
- нормализация входа/выхода
- вычисление агрегатов и derived state

### 4) Infrastructure layer

- `lib/supabase/*` — клиенты Supabase (browser/server/admin), middleware, env.
- `app/api/*` — API endpoints и webhooks.
- `lib/stripe.ts`, `lib/yookassa.ts`, `lib/telegram.ts`.

Ответственность:

- интеграция с внешними API
- безопасная работа с ключами
- перехват и проверка webhook-событий

## Роутинг и зоны доступа

### Публичная зона

- `/`
- `/features`
- `/pricing`
- `/shop/[slug]`
- `/shop/[slug]/products/[productSlug]`
- `/login`, `/register`, `/forgot-password`, `/reset-password`

### Приватная зона

- `/dashboard/**`

Проверки доступа:

- `proxy.ts` + `lib/supabase/middleware.ts` обновляют auth-cookies.
- `requireUser()` и `requireShopMembership()` в server components/actions.

## Поток запроса (упрощенно)

1. Клиент открывает страницу/отправляет форму.
2. Next.js route/server action вызывает `lib/auth` guard.
3. Валидация payload (Zod) в `lib/validators`.
4. Бизнес-логика в `lib/*` или прямой CRUD в `actions/*`.
5. Запрос к Supabase/внешнему API.
6. Возврат состояния, `revalidatePath`, redirect или JSON response.

## Безопасность и надежность

- RLS включен для всех основных таблиц.
- Ограничение checkout-rate на уровне API (`assertRateLimit`).
- Stripe webhook подпись проверяется `constructEvent`.
- YooKassa webhook перепроверяется запросом `getYooKassaPayment`.
- Sanitization пользовательских строк перед записью.
- Fallback-логика для старой схемы `products` (без новых колонок).

## Принятые архитектурные решения

- Тяжелая логика checkout вынесена из route в сервис (`checkout-service.ts`).
- Разделение server action и domain logic.
- Мультитенантность на уровне всех сущностей через `shop_id`.
- Валидация формализована в Zod-схемах, а не ad-hoc проверками.
