from __future__ import annotations

import redis.asyncio as aioredis
from fastapi import HTTPException, status


async def assert_rate_limit(redis: aioredis.Redis, key: str, limit: int, window_seconds: int = 60) -> None:
    current = await redis.incr(key)
    if current == 1:
        await redis.expire(key, window_seconds)

    if current > limit:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Слишком много запросов. Подождите минуту и попробуйте снова.",
        )
