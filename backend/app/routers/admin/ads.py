import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin, require_ad_manager
from app.models import AdminUser, Ad, AdZone
from app.schemas import AdCreate, AdUpdate, AdOut, AdZoneOut, APIResponse, PagedAPIResponse, PageMeta
from app.services.audit_service import log_action

router = APIRouter()


@router.get("/zones", response_model=APIResponse[list[AdZoneOut]])
async def list_zones(admin: AdminUser = Depends(get_current_admin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AdZone))
    return APIResponse(data=[AdZoneOut.model_validate(z) for z in result.scalars().all()])


@router.get("/", response_model=PagedAPIResponse[AdOut])
async def list_ads(
    zone_key: str | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(Ad).options(selectinload(Ad.zone))
    if zone_key:
        query = query.join(Ad.zone).where(AdZone.zone_key == zone_key)
    query = query.order_by(Ad.display_order.asc(), Ad.created_at.desc())

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar_one()
    offset = (page - 1) * limit
    result = await db.execute(query.offset(offset).limit(limit))
    ads = result.scalars().all()

    return PagedAPIResponse(
        data=[AdOut.model_validate(a) for a in ads],
        meta=PageMeta(page=page, limit=limit, total=total, total_pages=-(-total // limit)),
    )


@router.post("/", response_model=APIResponse[AdOut], status_code=201)
async def create_ad(
    payload: AdCreate,
    admin: AdminUser = Depends(require_ad_manager),
    db: AsyncSession = Depends(get_db),
):
    ad = Ad(**payload.model_dump(), created_by=admin.id)
    db.add(ad)
    await db.flush()
    result = await db.execute(select(Ad).options(selectinload(Ad.zone)).where(Ad.id == ad.id))
    ad = result.scalar_one()
    await log_action(db, admin.id, "CREATE", "ad", ad.id, new_value=payload.model_dump())
    return APIResponse(data=AdOut.model_validate(ad))


@router.patch("/{ad_id}", response_model=APIResponse[AdOut])
async def update_ad(
    ad_id: uuid.UUID,
    payload: AdUpdate,
    admin: AdminUser = Depends(require_ad_manager),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Ad).options(selectinload(Ad.zone)).where(Ad.id == ad_id)
    )
    ad = result.scalar_one_or_none()
    if not ad:
        raise HTTPException(404, "Ad not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(ad, k, v)
    await db.flush()
    result = await db.execute(select(Ad).options(selectinload(Ad.zone)).where(Ad.id == ad_id))
    ad = result.scalar_one()
    await log_action(db, admin.id, "UPDATE", "ad", ad.id)
    return APIResponse(data=AdOut.model_validate(ad))


@router.patch("/{ad_id}/toggle", response_model=APIResponse[AdOut])
async def toggle_ad(
    ad_id: uuid.UUID,
    admin: AdminUser = Depends(require_ad_manager),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Ad).options(selectinload(Ad.zone)).where(Ad.id == ad_id)
    )
    ad = result.scalar_one_or_none()
    if not ad:
        raise HTTPException(404, "Ad not found")
    ad.is_active = not ad.is_active
    await db.flush()
    await db.refresh(ad)
    return APIResponse(data=AdOut.model_validate(ad))


@router.delete("/{ad_id}", status_code=204)
async def delete_ad(
    ad_id: uuid.UUID,
    admin: AdminUser = Depends(require_ad_manager),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Ad).where(Ad.id == ad_id))
    ad = result.scalar_one_or_none()
    if not ad:
        raise HTTPException(404, "Ad not found")
    await log_action(db, admin.id, "DELETE", "ad", ad.id, old_value={"title": ad.title})
    await db.delete(ad)
