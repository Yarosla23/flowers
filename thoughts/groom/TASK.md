# Task: Full Migration from Next.js to Python FastAPI + React

## Original Description (verbatim)
сделай план миграции полноценной с удалением старого кода с next js и переписывание на python + react с сохранением всей логики и дизайна, postgres, так же redis добавь под будущие действия и чтобы все через докер запускалось + tg настройка, важно раздели на фазы чтобы можно было поочередно их выполнять и не перезагружать тебя. А в конеце удаление старого не нужного кода

## Key Requirements Extracted

- Full rewrite: Next.js monolith → FastAPI (backend) + React (frontend, decoupled SPA)
- Preserve all business logic (auth, checkout, billing, dashboard, storefront, Telegram Mini App)
- Preserve all existing UI design (Tailwind CSS, Framer Motion, GSAP, Lenis animations)
- Database: PostgreSQL — keep schema, migrate data if any
- Add Redis (for future use — exact use-case TBD)
- Everything runs via Docker Compose (dev + prod configs)
- Telegram Bot setup included (notifications + Mini App / WebApp auth)
- Phases must be independently executable without context reload between them
- Delete old Next.js and unused code in final phase

## Interview Answers

- A1 (Frontend stack): Vite + React Router — pure SPA, no SSR needed (Telegram Mini App context).
- A2 (Production data): No — DB is empty/test; schema can be recreated from scratch via Alembic migrations.
- A3 (Docker): Dev + Prod — two separate compose files. Dev with hot-reload volumes; Prod with nginx, gunicorn/uvicorn workers, built React bundle, SSL-ready.
- A4 (Redis use-cases): (1) query caching — storefront/catalog pages; (2) background task queue — Celery or ARQ for email, Telegram notifications, webhook processing async.

## Key Requirements — Confirmed

1. Backend: Python FastAPI (async, SQLAlchemy 2.0 async, asyncpg) — build on existing `services/python-api/` prototype
2. Frontend: Vite + React Router (SPA), preserve all existing React components and Tailwind/Framer Motion/GSAP design
3. Database: PostgreSQL — recreate schema via Alembic (no data migration needed)
4. Cache + Queue: Redis — storefront caching + Celery/ARQ background tasks
5. Docker Compose: two configs — `docker-compose.yml` (dev, hot-reload) + `docker-compose.prod.yml` (nginx, prod build)
6. Telegram: Bot notifications to shop owners (already partially in prototype) + Mini App WebApp support
7. Phases must be independently executable: each phase produces a working, testable system state
8. Final phase: delete all Next.js code, node_modules, TS configs, leftover files

## Open Questions

*(none — all pre-research questions resolved)*
