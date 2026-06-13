from __future__ import annotations

import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.security import (
    ALGORITHM,
    create_access_token,
    create_refresh_token,
    get_password_hash,
    verify_password,
)
from app.core.telegram import TelegramAuthError, verify_telegram_init_data
from app.db.models import PasswordResetToken, User
from app.db.session import get_db
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    MagicLinkRequest,
    MagicLinkVerifyRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TelegramWebAppAuthRequest,
    TokenResponse,
    UserMeResponse,
)
from app.schemas.common import MessageResponse
from app.tasks.email_tasks import send_magic_link_email_task, send_password_reset_email_task
from jose import JWTError, jwt

router = APIRouter(prefix="/auth", tags=["auth"])

RESET_TOKEN_TTL = timedelta(hours=1)


async def _issue_reset_token(db: AsyncSession, email: str) -> str:
    await db.execute(delete(PasswordResetToken).where(PasswordResetToken.email == email))
    token = secrets.token_hex(32)
    db.add(
        PasswordResetToken(
            email=email,
            token=token,
            expires=datetime.now(timezone.utc) + RESET_TOKEN_TTL,
        )
    )
    await db.commit()
    return token


@router.post("/register", response_model=TokenResponse)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже существует.")

    user = User(
        email=payload.email.lower(),
        full_name=payload.full_name.strip(),
        password_hash=get_password_hash(payload.password),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный email или пароль.")

    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_tokens(payload: RefreshRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired refresh token",
    )
    try:
        decoded = jwt.decode(payload.refresh_token, settings.secret_key, algorithms=[ALGORITHM])
        if decoded.get("type") != "refresh":
            raise credentials_exception
        user_id: str | None = decoded.get("sub")
        if not user_id:
            raise credentials_exception
    except JWTError as exc:
        raise credentials_exception from exc

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise credentials_exception

    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/forgot-password", response_model=MessageResponse)
async def forgot_password(payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)) -> MessageResponse:
    generic_message = MessageResponse(
        message="Если этот email зарегистрирован, вы получите письмо для восстановления."
    )

    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()
    if not user:
        return generic_message

    token = await _issue_reset_token(db, user.email)
    send_password_reset_email_task.delay(user.email, token)

    return generic_message


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(payload: ResetPasswordRequest, db: AsyncSession = Depends(get_db)) -> MessageResponse:
    result = await db.execute(select(PasswordResetToken).where(PasswordResetToken.token == payload.token))
    reset_token = result.scalar_one_or_none()
    if not reset_token or reset_token.expires < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Ссылка для сброса пароля устарела или недействительна.")

    result = await db.execute(select(User).where(User.email == reset_token.email))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=400, detail="Ссылка для сброса пароля устарела или недействительна.")

    user.password_hash = get_password_hash(payload.password)
    await db.delete(reset_token)
    await db.commit()

    return MessageResponse(message="Пароль успешно изменён.")


@router.post("/magic-link", response_model=MessageResponse)
async def request_magic_link(payload: MagicLinkRequest, db: AsyncSession = Depends(get_db)) -> MessageResponse:
    generic_message = MessageResponse(message="Если этот email зарегистрирован, вы получите письмо для входа.")

    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()
    if not user:
        return generic_message

    token = await _issue_reset_token(db, user.email)
    send_magic_link_email_task.delay(user.email, token)

    return generic_message


@router.post("/magic-link/verify", response_model=TokenResponse)
async def verify_magic_link(payload: MagicLinkVerifyRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    result = await db.execute(select(PasswordResetToken).where(PasswordResetToken.token == payload.token))
    magic_token = result.scalar_one_or_none()
    if not magic_token or magic_token.expires < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Ссылка для входа устарела или недействительна.")

    result = await db.execute(select(User).where(User.email == magic_token.email))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=400, detail="Ссылка для входа устарела или недействительна.")

    await db.delete(magic_token)
    await db.commit()

    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/telegram-webapp", response_model=TokenResponse)
async def telegram_webapp_login(
    payload: TelegramWebAppAuthRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    try:
        tg_user = verify_telegram_init_data(payload.init_data)
    except TelegramAuthError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc

    telegram_id = str(tg_user.get("id", "")).strip()
    if not telegram_id:
        raise HTTPException(status_code=401, detail="Telegram user id is missing.")

    result = await db.execute(select(User).where(User.telegram_id == telegram_id))
    user = result.scalar_one_or_none()

    if not user:
        username = str(tg_user.get("username") or "").strip()
        first_name = str(tg_user.get("first_name") or "").strip()
        last_name = str(tg_user.get("last_name") or "").strip()
        display_name = " ".join(p for p in [first_name, last_name] if p).strip() or f"Telegram {telegram_id}"

        user = User(
            email=f"tg_{telegram_id}@telegram.internal",
            full_name=display_name,
            telegram_id=telegram_id,
            telegram_username=username or None,
            password_hash=get_password_hash(f"telegram::{telegram_id}::{display_name}"),
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
    else:
        username = str(tg_user.get("username") or "").strip()
        if username and user.telegram_username != username:
            user.telegram_username = username
            await db.commit()

    return TokenResponse(
        access_token=create_access_token(user.id, expires_delta=timedelta(days=30), extra={"auth": "telegram"}),
        refresh_token=create_refresh_token(user.id),
    )


@router.get("/me", response_model=UserMeResponse)
async def me(current_user: User = Depends(get_current_user)) -> UserMeResponse:
    return UserMeResponse.model_validate(current_user)
