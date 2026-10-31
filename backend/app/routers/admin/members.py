import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin, require_content_or_super
from app.models import AdminUser, Member
from app.schemas import MemberCreate, MemberUpdate, MemberOut, APIResponse, PagedAPIResponse, PageMeta
from app.services.audit_service import log_action

router = APIRouter()


@router.get("/", response_model=PagedAPIResponse[MemberOut])
async def list_members(
    member_type: str | None = Query(None),
    search: str | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(Member)
    if member_type:
        query = query.where(Member.member_type == member_type)
    if search:
        query = query.where(Member.full_name.ilike(f"%{search}%"))
    query = query.order_by(Member.display_order.asc())

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar_one()
    offset = (page - 1) * limit
    result = await db.execute(query.offset(offset).limit(limit))
    members = result.scalars().all()

    return PagedAPIResponse(
        data=[MemberOut.model_validate(m) for m in members],
        meta=PageMeta(page=page, limit=limit, total=total, total_pages=-(-total // limit)),
    )


@router.post("/", response_model=APIResponse[MemberOut], status_code=201)
async def create_member(
    payload: MemberCreate,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    member = Member(**payload.model_dump(), created_by=admin.id)
    db.add(member)
    await db.flush()
    await db.refresh(member)
    await log_action(db, admin.id, "CREATE", "member", member.id, new_value=payload.model_dump())
    return APIResponse(data=MemberOut.model_validate(member))


@router.patch("/{member_id}", response_model=APIResponse[MemberOut])
async def update_member(
    member_id: uuid.UUID,
    payload: MemberUpdate,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Member).where(Member.id == member_id))
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(404, "Member not found")
    old = MemberOut.model_validate(member).model_dump()
    update_data = payload.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(member, k, v)
    await db.flush()
    await db.refresh(member)
    await log_action(db, admin.id, "UPDATE", "member", member.id, old_value=old, new_value=update_data)
    return APIResponse(data=MemberOut.model_validate(member))


@router.delete("/{member_id}", status_code=204)
async def delete_member(
    member_id: uuid.UUID,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Member).where(Member.id == member_id))
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(404, "Member not found")
    await log_action(db, admin.id, "DELETE", "member", member.id, old_value={"full_name": member.full_name})
    await db.delete(member)
