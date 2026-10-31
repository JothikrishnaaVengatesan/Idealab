import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin, require_super_admin
from app.models import AdminUser, AuditLog
from app.schemas import AdminCreate, AdminUpdate, AdminOut, APIResponse, PagedAPIResponse, PageMeta
from app.services.audit_service import log_action
from app.utils.security import hash_password

router = APIRouter()


# ── ADMIN USER MANAGEMENT (Super Admin only) ──────────
@router.get("/", response_model=APIResponse[list[AdminOut]])
async def list_admins(
    admin: AdminUser = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(AdminUser).order_by(AdminUser.created_at.desc()))
    admins = result.scalars().all()
    return APIResponse(data=[AdminOut.model_validate(a) for a in admins])


@router.post("/", response_model=APIResponse[AdminOut], status_code=201)
async def create_admin(
    payload: AdminCreate,
    admin: AdminUser = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(select(AdminUser).where(AdminUser.email == payload.email))
    if existing.scalar_one_or_none():
        raise HTTPException(400, "Email already registered")

    new_admin = AdminUser(
        email=payload.email,
        full_name=payload.full_name,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(new_admin)
    await db.flush()
    await db.refresh(new_admin)
    await log_action(db, admin.id, "CREATE", "admin_user", new_admin.id,
                     new_value={"email": new_admin.email, "role": new_admin.role})
    return APIResponse(data=AdminOut.model_validate(new_admin))


@router.patch("/{user_id}", response_model=APIResponse[AdminOut])
async def update_admin(
    user_id: uuid.UUID,
    payload: AdminUpdate,
    admin: AdminUser = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(AdminUser).where(AdminUser.id == user_id))
    target = result.scalar_one_or_none()
    if not target:
        raise HTTPException(404, "Admin user not found")

    update_data = payload.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(target, k, v)
    await db.flush()
    await db.refresh(target)
    await log_action(db, admin.id, "UPDATE", "admin_user", target.id, new_value=update_data)
    return APIResponse(data=AdminOut.model_validate(target))


@router.delete("/{user_id}", status_code=204)
async def delete_admin(
    user_id: uuid.UUID,
    admin: AdminUser = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    if user_id == admin.id:
        raise HTTPException(400, "Cannot delete your own account")
    result = await db.execute(select(AdminUser).where(AdminUser.id == user_id))
    target = result.scalar_one_or_none()
    if not target:
        raise HTTPException(404, "Admin user not found")
    await log_action(db, admin.id, "DELETE", "admin_user", target.id,
                     old_value={"email": target.email})
    await db.delete(target)


# ── AUDIT LOG ────────────────────────────────────────
@router.get("/audit-logs", response_model=PagedAPIResponse[dict])
async def list_audit_logs(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    admin: AdminUser = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(AuditLog).order_by(desc(AuditLog.created_at))
    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar_one()
    offset = (page - 1) * limit
    result = await db.execute(query.offset(offset).limit(limit))
    logs = result.scalars().all()

    data = [
        {
            "id": str(log.id),
            "admin_id": str(log.admin_id) if log.admin_id else None,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": str(log.entity_id) if log.entity_id else None,
            "ip_address": log.ip_address,
            "created_at": log.created_at.isoformat(),
        }
        for log in logs
    ]

    return PagedAPIResponse(
        data=data,
        meta=PageMeta(page=page, limit=limit, total=total, total_pages=-(-total // limit)),
    )
