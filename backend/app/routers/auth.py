from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin
from app.models import AdminUser
from app.schemas import LoginRequest, TokenResponse, RefreshRequest, AdminOut, APIResponse
from app.services.auth_service import (
    create_access_token, create_refresh_token, decode_refresh_token
)
from app.services.audit_service import log_action
from app.utils.security import verify_password

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
async def login(
    payload: LoginRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(AdminUser).where(AdminUser.email == payload.email)
    )
    admin = result.scalar_one_or_none()

    if not admin or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not admin.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is deactivated")

    # update last_login
    await db.execute(
        update(AdminUser)
        .where(AdminUser.id == admin.id)
        .values(last_login=datetime.now(timezone.utc))
    )

    access_token = create_access_token(str(admin.id), admin.role)
    refresh_token = create_refresh_token(str(admin.id))

    await log_action(
        db, admin.id, "LOGIN",
        ip_address=request.client.host if request.client else None,
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        admin=AdminOut.model_validate(admin),
    )


@router.post("/refresh", response_model=dict)
async def refresh_token(payload: RefreshRequest, db: AsyncSession = Depends(get_db)):
    admin_id = decode_refresh_token(payload.refresh_token)

    result = await db.execute(
        select(AdminUser).where(AdminUser.id == admin_id)
    )
    admin = result.scalar_one_or_none()

    if not admin or not admin.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Admin not found")

    access_token = create_access_token(str(admin.id), admin.role)
    return {"success": True, "data": {"access_token": access_token, "token_type": "bearer"}}


@router.get("/me", response_model=APIResponse[AdminOut])
async def get_me(admin: AdminUser = Depends(get_current_admin)):
    return APIResponse(data=AdminOut.model_validate(admin))


@router.post("/logout")
async def logout():
    # Stateless JWT: instruct client to discard tokens
    return {"success": True, "message": "Logged out successfully"}
