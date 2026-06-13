# 01. Обзор проекта

## Назначение

FlowerSaaS — SaaS-продукт для локальных магазинов, который совмещает:

- публичную витрину (`/shop/[slug]`)
- оформление заказа
- внутреннюю dashboard-панель магазина
- подписки и биллинг
- Telegram-уведомления по заказам

## Ключевые возможности

- Мультитенантность через `shop_id` и роли в `shop_users`.
- Авторизация Supabase Auth: email/password, magic link, reset password.
- Онбординг магазина с созданием базовых сущностей.
- Управление категориями, товарами, заказами, клиентами.
- Checkout API с валидацией, rate limiting и анти-ошибочной логикой.
- Биллинг: `demo`, `Stripe`, `YooKassa`.
- Webhook-обработчики платежей.
- Обзор dashboard с аналитикой (срезы и дневная динамика).

## Текущая структура проекта

```text
actions/        server actions (auth, billing, products, categories, settings, orders, onboarding)
app/            Next.js App Router (страницы, API routes, layout)
components/     UI, формы, dashboard, storefront, providers, layout
hooks/          клиентские хуки
lib/            доменная и инфраструктурная логика
supabase/       SQL миграции и схема
tests/          unit-тесты (validators, telegram verification)
types/          типы доменной модели и БД
docs/           техническая документация
```

## Границы системы

- Внутри проекта:
  - Web UI (Next.js)
  - Бизнес-логика оформления заказов и управления магазином
  - API для checkout и webhooks
  - Серверные действия dashboard
- Внешние системы:
  - Supabase (Auth, Postgres, Storage)
  - Telegram Bot API
  - Stripe API
  - YooKassa API

## Основные роли

- Неавторизованный посетитель:
  - смотрит витрину и оформляет заказ
- Авторизованный пользователь магазина:
  - управляет каталогом, заказами, настройками, подпиской
- Super admin / full access:
  - расширенный доступ к админским возможностям

## Текущий уровень качества

- Сильные стороны:
  - разделение уровней (UI/actions/lib)
  - строгая валидация входных данных (Zod)
  - RLS в базе + серверные проверки доступа
  - есть unit-тесты на критичные куски
  - стабильная сборка (`lint`, `typecheck`, `test`, `build`)
- Текущие ограничения:
  - интеграционные/e2e тесты отсутствуют
  - rate limit в памяти (не распределенный)
  - нет централизованной observability/alerting
