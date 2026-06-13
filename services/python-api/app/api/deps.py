from __future__ import annotations

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import ALGORITHM
from app.db.models import ShopUser, User
from app.db.session import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
        user_id: str | None = payload.get("sub")
        if not user_id:
            raise credentials_exception
    except JWTError as exc:
        raise credentials_exception from exc

    user = db.scalar(select(User).where(User.id == user_id))
    if not user:
        raise credentials_exception

    return user


def require_membership(shop_id: str, user: User, db: Session) -> ShopUser:
    membership = db.scalar(
        select(ShopUser).where(ShopUser.shop_id == shop_id, ShopUser.user_id == user.id)
    )
    if not membership and not user.is_super_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions for this shop")

    if membership:
        return membership

    # for super admin without explicit membership
    shadow = ShopUser(shop_id=shop_id, user_id=user.id, role="owner")
    return shadow
