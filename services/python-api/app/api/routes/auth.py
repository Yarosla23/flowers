from __future__ import annotations

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.security import create_access_token, get_password_hash, verify_password
from app.core.telegram import TelegramAuthError, verify_telegram_init_data
from app.db.models import User
from app.db.session import get_db
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TelegramWebAppAuthRequest,
    TokenResponse,
    UserMeResponse,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> TokenResponse:
    existing = db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже существует.")

    user = User(
        email=payload.email.lower(),
        full_name=payload.full_name.strip(),
        password_hash=get_password_hash(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный email или пароль.")

    token = create_access_token(user.id)
    return TokenResponse(access_token=token)


@router.post("/telegram-webapp", response_model=TokenResponse)
def telegram_webapp_login(payload: TelegramWebAppAuthRequest, db: Session = Depends(get_db)) -> TokenResponse:
    try:
        tg_user = verify_telegram_init_data(payload.init_data)
    except TelegramAuthError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc

    telegram_id = str(tg_user.get("id", "")).strip()
    if not telegram_id:
        raise HTTPException(status_code=401, detail="Telegram user id is missing.")

    user = db.scalar(select(User).where(User.telegram_id == telegram_id))

    if not user:
        username = str(tg_user.get("username") or "").strip()
        first_name = str(tg_user.get("first_name") or "").strip()
        last_name = str(tg_user.get("last_name") or "").strip()
        display_name = " ".join(part for part in [first_name, last_name] if part).strip() or f"Telegram {telegram_id}"
        fallback_email = f"tg_{telegram_id}@telegram.local"

        user = User(
            email=fallback_email,
            full_name=display_name,
            telegram_id=telegram_id,
            telegram_username=username or None,
            # Telegram auth is separate; random strong hash placeholder to keep password auth valid.
            password_hash=get_password_hash(f"telegram::{telegram_id}::{display_name}"),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        username = str(tg_user.get("username") or "").strip()
        if username and user.telegram_username != username:
            user.telegram_username = username
            db.commit()

    token = create_access_token(user.id, expires_delta=timedelta(days=30), extra={"auth": "telegram"})
    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserMeResponse)
def me(current_user: User = Depends(get_current_user)) -> UserMeResponse:
    return UserMeResponse.model_validate(current_user)
