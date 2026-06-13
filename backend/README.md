# FlowerSaaS Backend (FastAPI)

Асинхронный backend на Python/FastAPI + SQLAlchemy 2.0 (async) + PostgreSQL + Redis + Celery.

## Структура проекта

```
backend/
  app/
    api/
      deps.py              # общие FastAPI-зависимости (auth, membership, rate-limit helpers)
      v1/
        api.py              # агрегатор всех роутеров версии v1
        endpoints/          # обработчики эндпоинтов, один файл на ресурс
          auth.py
          shops.py
          storefront.py
          dashboard.py
          admin.py
    core/                   # конфигурация, security, redis, celery, email, rate-limit
    db/                     # SQLAlchemy модели, сессия, база
    schemas/                # Pydantic-схемы запросов/ответов
    services/               # бизнес-логика, не привязанная к HTTP-слою (checkout и т.п.)
    tasks/                  # Celery-задачи (email, telegram)
    main.py                 # точка входа FastAPI, lifespan, middleware
  alembic/                  # миграции БД
  scripts/                  # разовые скрипты (seed_demo.py и т.п.)
  tests/                    # pytest-тесты
  requirements.txt          # прод-зависимости
  requirements-dev.txt      # + pytest, ruff
  pyproject.toml            # конфиг ruff/pytest
  Dockerfile
```

## Что реализовано

- JWT авторизация: `register`, `login`, `refresh`, `me`
- Восстановление пароля: `forgot-password` / `reset-password`
- Вход по magic-ссылке: `magic-link` / `magic-link/verify`
- Telegram WebApp auth: проверка `initData` и выдача JWT
- Онбординг магазина, обновление профиля магазина
- CRUD категорий/товаров, управление настройками магазина
- Клиенты: список (пагинация), детали с историей заказов
- Dashboard metrics + аналитика
- Публичный storefront API
- Checkout API с rate-limiting (Redis) и Telegram-уведомлением
- Admin API (только для супер-админов): список магазинов, блокировка/разблокировка
- Оплата подписки через ЮKassa: `POST /shops/{id}/billing/checkout`, webhook `POST /billing/webhooks/yookassa` (с обязательной re-fetch проверкой платежа); демо-режим и full-access email активируют тариф мгновенно, без похода к провайдеру. Stripe пока не подключён (заглушка 501)

## Быстрый старт (Docker, рекомендуется)

Из корня репозитория:

```bash
cp .env.example .env
make dev        # docker compose up --build
make migrate    # alembic upgrade head
make seed       # опционально: демо-данные
```

## Быстрый старт (локально, без Docker)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp ../.env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

## Тесты и линтер

```bash
make test   # pytest в контейнере backend
make lint   # ruff check
```

## Проверка

```bash
curl http://localhost:8000/health
```

OpenAPI: http://localhost:8000/docs
