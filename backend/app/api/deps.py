from __future__ import annotations

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import ALGORITHM
from app.db.models import ShopUser, User
from app.db.session import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


async def get_current_user(
    db: AsyncSession = Depends(get_db),
    token: str = Depends(oauth2_scheme),
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
        token_type: str = payload.get("type", "access")
        if token_type != "access":
            raise credentials_exception
        user_id: str | None = payload.get("sub")
        if not user_id:
            raise credentials_exception
    except JWTError as exc:
        raise credentials_exception from exc

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise credentials_exception

    return user


async def require_membership(shop_id: str, user: User, db: AsyncSession) -> ShopUser:
    result = await db.execute(
        select(ShopUser).where(ShopUser.shop_id == shop_id, ShopUser.user_id == user.id)
    )
    membership = result.scalar_one_or_none()
    if not membership and not user.is_super_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions for this shop")

    if membership:
        return membership

    shadow = ShopUser(shop_id=shop_id, user_id=user.id, role="owner")
    return shadow


async def require_super_admin(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_super_admin and current_user.email.lower() not in settings.full_access_emails:
        raise HTTPException(status_code=403, detail="Super admin access required")
    return current_user


def get_client_ip(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()

    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip

    return request.client.host if request.client else "unknown"
