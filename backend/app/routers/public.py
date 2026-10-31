from datetime import date
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, update, and_

from app.dependencies.db import get_db
from app.models import (
    SiteSettings, SectionConfig, Event, Project,
    Member, Facility, Innovation, Ad, EventRegistration
)
from app.schemas import (
    SiteSettingsOut, SectionOut, EventOut, ProjectOut,
    MemberOut, FacilityOut, InnovationCreate, InnovationOut,
    AdOut, APIResponse, PagedAPIResponse, PageMeta,
    EventRegistrationCreate, EventRegistrationOut
)

router = APIRouter()


# ── SITE SETTINGS ────────────────────────────────────
@router.get("/site-settings", response_model=APIResponse[SiteSettingsOut])
async def get_site_settings(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SiteSettings).where(SiteSettings.id == 1))
    settings = result.scalar_one_or_none()
    if not settings:
        raise HTTPException(404, "Site settings not configured")
    return APIResponse(data=SiteSettingsOut.model_validate(settings))


# ── SECTION CONFIG ───────────────────────────────────
@router.get("/sections", response_model=APIResponse[list[SectionOut]])
async def get_sections(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SectionConfig).order_by(SectionConfig.display_order)
    )
    sections = result.scalars().all()
    return APIResponse(data=[SectionOut.model_validate(s) for s in sections])


# ── EVENTS ───────────────────────────────────────────
@router.get("/events", response_model=PagedAPIResponse[EventOut])
async def list_events(
    event_type: str | None = Query(None, description="attended | organised"),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    query = select(Event).where(Event.is_visible == True)
    if event_type:
        query = query.where(Event.event_type == event_type)
    query = query.order_by(Event.event_date.desc())

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar_one()

    offset = (page - 1) * limit
    result = await db.execute(query.offset(offset).limit(limit))
    events = result.scalars().all()

    return PagedAPIResponse(
        data=[EventOut.model_validate(e) for e in events],
        meta=PageMeta(page=page, limit=limit, total=total, total_pages=-(-total // limit)),
    )


@router.get("/events/{event_id}", response_model=APIResponse[EventOut])
async def get_event(event_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Event).where(Event.id == event_id, Event.is_visible == True)
    )
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(404, "Event not found")
    return APIResponse(data=EventOut.model_validate(event))


# ── PROJECTS ─────────────────────────────────────────
@router.get("/projects", response_model=PagedAPIResponse[ProjectOut])
async def list_projects(
    category: str | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    query = select(Project).where(Project.is_visible == True)
    if category:
        query = query.where(Project.category == category)
    query = query.order_by(Project.display_order.asc(), Project.created_at.desc())

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar_one()

    offset = (page - 1) * limit
    result = await db.execute(query.offset(offset).limit(limit))
    projects = result.scalars().all()

    return PagedAPIResponse(
        data=[ProjectOut.model_validate(p) for p in projects],
        meta=PageMeta(page=page, limit=limit, total=total, total_pages=-(-total // limit)),
    )


@router.get("/projects/{project_id}", response_model=APIResponse[ProjectOut])
async def get_project(project_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Project).where(Project.id == project_id, Project.is_visible == True)
    )
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(404, "Project not found")
    return APIResponse(data=ProjectOut.model_validate(project))


# ── MEMBERS ──────────────────────────────────────────
@router.get("/members", response_model=APIResponse[list[MemberOut]])
async def list_members(
    member_type: str | None = Query(None, description="faculty | student | alumni"),
    db: AsyncSession = Depends(get_db),
):
    query = select(Member).where(Member.is_visible == True, Member.is_active == True)
    if member_type:
        query = query.where(Member.member_type == member_type)
    query = query.order_by(Member.display_order.asc())

    result = await db.execute(query)
    members = result.scalars().all()
    return APIResponse(data=[MemberOut.model_validate(m) for m in members])


# ── FACILITIES ───────────────────────────────────────
@router.get("/facilities", response_model=APIResponse[list[FacilityOut]])
async def list_facilities(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Facility)
        .where(Facility.is_visible == True)
        .order_by(Facility.display_order.asc())
    )
    facilities = result.scalars().all()
    return APIResponse(data=[FacilityOut.model_validate(f) for f in facilities])


# ── ADS ──────────────────────────────────────────────
@router.get("/ads", response_model=APIResponse[list[AdOut]])
async def get_ads_by_zone(
    zone: str = Query(..., description="banner_top | sidebar_right | footer_strip"),
    db: AsyncSession = Depends(get_db),
):
    today = date.today()
    result = await db.execute(
        select(Ad)
        .join(Ad.zone)
        .where(
            Ad.is_active == True,
            and_(
                (Ad.start_date == None) | (Ad.start_date <= today),
                (Ad.end_date == None) | (Ad.end_date >= today),
            ),
        )
        .order_by(Ad.display_order.asc())
    )
    ads = result.scalars().all()
    return APIResponse(data=[AdOut.model_validate(a) for a in ads])


@router.post("/ads/{ad_id}/impression")
async def track_impression(ad_id: str, db: AsyncSession = Depends(get_db)):
    await db.execute(
        update(Ad).where(Ad.id == ad_id).values(impressions=Ad.impressions + 1)
    )
    return {"success": True}


@router.post("/ads/{ad_id}/click")
async def track_click(ad_id: str, db: AsyncSession = Depends(get_db)):
    await db.execute(
        update(Ad).where(Ad.id == ad_id).values(clicks=Ad.clicks + 1)
    )
    return {"success": True}


# ── INNOVATIONS SUBMISSION ────────────────────────────
@router.post("/innovations", response_model=APIResponse[InnovationOut], status_code=201)
async def submit_innovation(
    payload: InnovationCreate,
    db: AsyncSession = Depends(get_db),
):
    innovation = Innovation(**payload.model_dump())
    db.add(innovation)
    await db.flush()
    await db.refresh(innovation)
    return APIResponse(data=InnovationOut.model_validate(innovation), message="Innovation submitted successfully!")


# ── EVENT REGISTRATION ────────────────────────────────
@router.post("/events/register", response_model=APIResponse[EventRegistrationOut], status_code=201)
@router.post("/events/{event_id}/register", response_model=APIResponse[EventRegistrationOut], status_code=201)
async def register_event(
    payload: EventRegistrationCreate,
    event_id: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    data = payload.model_dump()
    if event_id and not data.get("event_id"):
        data["event_id"] = event_id

    reg = EventRegistration(**data)
    db.add(reg)
    await db.flush()
    await db.refresh(reg)
    return APIResponse(data=EventRegistrationOut.model_validate(reg), message="Registration successful!")
