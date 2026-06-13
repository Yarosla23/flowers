.PHONY: dev prod down logs migrate migrate-create shell-backend shell-db redis-cli test lint seed

dev:
	docker compose up --build

dev-detach:
	docker compose up --build -d

prod:
	docker compose -f docker-compose.prod.yml up --build -d

down:
	docker compose down

down-prod:
	docker compose -f docker-compose.prod.yml down

logs:
	docker compose logs -f

logs-backend:
	docker compose logs -f backend

logs-worker:
	docker compose logs -f celery_worker

migrate:
	docker compose exec backend alembic upgrade head

migrate-create:
	@read -p "Migration name: " name; \
	docker compose exec backend alembic revision --autogenerate -m "$$name"

migrate-history:
	docker compose exec backend alembic history

migrate-current:
	docker compose exec backend alembic current

shell-backend:
	docker compose exec backend bash

shell-db:
	docker compose exec postgres psql -U postgres -d flowers

redis-cli:
	docker compose exec redis redis-cli

seed:
	docker compose exec backend python -m scripts.seed_demo

test:
	docker compose exec backend sh -c "pip install -q -r requirements-dev.txt && python -m pytest"

lint:
	docker compose exec backend sh -c "pip install -q -r requirements-dev.txt && python -m ruff check app tests"
