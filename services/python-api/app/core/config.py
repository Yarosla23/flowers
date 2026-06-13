from __future__ import annotations

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "FlowerSaaS API"
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./flowers.db"
    secret_key: str = "change-me-super-secret"
    access_token_expire_minutes: int = 60 * 24 * 7
    cors_origins: str = "http://localhost:5173,http://localhost:3000"
    telegram_bot_token: str | None = None
    telegram_webapp_auth_max_age_seconds: int = 60 * 60 * 24
    app_base_url: str = "http://localhost:5173"
    billing_demo_mode: bool = True

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
