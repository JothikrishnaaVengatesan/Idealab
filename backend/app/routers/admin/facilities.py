import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin, require_content_or_super
from app.models import AdminUser, Facility
from app.schemas import FacilityCreate, FacilityUpdate, FacilityOut, APIResponse
from app.services.audit_service import log_action

router = APIRouter()


@router.get("/", response_model=APIResponse[list[FacilityOut]])
async def list_facilities(
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Facility).order_by(Facility.display_order.asc()))
    return APIResponse(data=[FacilityOut.model_validate(f) for f in result.scalars().all()])


@router.post("/", response_model=APIResponse[FacilityOut], status_code=201)
async def create_facility(
    payload: FacilityCreate,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    facility = Facility(**payload.model_dump(), created_by=admin.id)
    db.add(facility)
    await db.flush()
    await db.refresh(facility)
    await log_action(db, admin.id, "CREATE", "facility", facility.id, new_value=payload.model_dump())
    return APIResponse(data=FacilityOut.model_validate(facility))


@router.patch("/{facility_id}", response_model=APIResponse[FacilityOut])
async def update_facility(
    facility_id: uuid.UUID,
    payload: FacilityUpdate,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Facility).where(Facility.id == facility_id))
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(404, "Facility not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(facility, k, v)
    await db.flush()
    await db.refresh(facility)
    await log_action(db, admin.id, "UPDATE", "facility", facility.id)
    return APIResponse(data=FacilityOut.model_validate(facility))


@router.delete("/{facility_id}", status_code=204)
async def delete_facility(
    facility_id: uuid.UUID,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Facility).where(Facility.id == facility_id))
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(404, "Facility not found")
    await log_action(db, admin.id, "DELETE", "facility", facility.id, old_value={"name": facility.name})
    await db.delete(facility)
