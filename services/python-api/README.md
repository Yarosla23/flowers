# FlowerSaaS Backend (FastAPI)

Новый backend приложения на Python/FastAPI.

## Что реализовано

- JWT авторизация: `register`, `login`, `me`
- Telegram WebApp auth: проверка `initData` и выдача JWT
- Онбординг магазина
- CRUD категорий/товаров
- Управление настройками магазина
- Dashboard metrics + аналитика
- Публичный storefront API
- Checkout API с созданием заказа и Telegram уведомлением

## Быстрый старт

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Healthcheck:

```bash
curl http://localhost:8000/health
```

OpenAPI:

```text
http://localhost:8000/docs
```
