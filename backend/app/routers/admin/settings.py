from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin, require_super_admin
from app.models import AdminUser, SiteSettings, SectionConfig
from app.schemas import (
    SiteSettingsOut, SiteSettingsUpdate,
    SectionOut, SectionsUpdate, APIResponse
)
from app.services.audit_service import log_action

router = APIRouter()


# ── SITE SETTINGS ─────────────────────────────────────
@router.get("/site", response_model=APIResponse[SiteSettingsOut])
async def get_site_settings(
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(SiteSettings).where(SiteSettings.id == 1))
    settings = result.scalar_one_or_none()
    if not settings:
        raise HTTPException(404, "Site settings not found")
    return APIResponse(data=SiteSettingsOut.model_validate(settings))


@router.patch("/site", response_model=APIResponse[SiteSettingsOut])
async def update_site_settings(
    payload: SiteSettingsUpdate,
    admin: AdminUser = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(SiteSettings).where(SiteSettings.id == 1))
    settings = result.scalar_one_or_none()
    if not settings:
        settings = SiteSettings(id=1)
        db.add(settings)

    update_data = payload.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(settings, k, v)

    await db.flush()
    await db.refresh(settings)
    await log_action(db, admin.id, "UPDATE", "site_settings", new_value=update_data)
    return APIResponse(data=SiteSettingsOut.model_validate(settings))


# ── SECTION CONFIG ────────────────────────────────────
@router.get("/sections", response_model=APIResponse[list[SectionOut]])
async def get_sections(
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SectionConfig).order_by(SectionConfig.display_order.asc())
    )
    sections = result.scalars().all()
    return APIResponse(data=[SectionOut.model_validate(s) for s in sections])


@router.patch("/sections", response_model=APIResponse[list[SectionOut]])
async def update_sections(
    payload: SectionsUpdate,
    admin: AdminUser = Depends(require_super_admin),
    db: AsyncSession = Depends(get_db),
):
    for item in payload.sections:
        result = await db.execute(
            select(SectionConfig).where(SectionConfig.section_key == item.section_key)
        )
        section = result.scalar_one_or_none()
        if section:
            if item.is_visible is not None:
                section.is_visible = item.is_visible
            if item.display_order is not None:
                section.display_order = item.display_order

    await db.flush()
    result = await db.execute(
        select(SectionConfig).order_by(SectionConfig.display_order.asc())
    )
    sections = result.scalars().all()
    await log_action(db, admin.id, "UPDATE", "sections")
    return APIResponse(data=[SectionOut.model_validate(s) for s in sections])
