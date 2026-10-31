import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin, require_content_or_super
from app.models import AdminUser, Event, EventRegistration
from app.schemas import (
    EventCreate, EventUpdate, EventOut,
    APIResponse, PagedAPIResponse, PageMeta,
    EventRegistrationOut
)
from app.services.audit_service import log_action

router = APIRouter()


@router.get("/", response_model=PagedAPIResponse[EventOut])
async def list_events(
    event_type: str | None = Query(None),
    search: str | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(Event)
    if event_type:
        query = query.where(Event.event_type == event_type)
    if search:
        query = query.where(Event.title.ilike(f"%{search}%"))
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


@router.post("/", response_model=APIResponse[EventOut], status_code=201)
async def create_event(
    payload: EventCreate,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    event = Event(**payload.model_dump(), created_by=admin.id)
    db.add(event)
    await db.flush()
    await db.refresh(event)
    await log_action(db, admin.id, "CREATE", "event", event.id, new_value=payload.model_dump())
    return APIResponse(data=EventOut.model_validate(event))


@router.get("/{event_id}", response_model=APIResponse[EventOut])
async def get_event(
    event_id: uuid.UUID,
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Event).where(Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(404, "Event not found")
    return APIResponse(data=EventOut.model_validate(event))


@router.patch("/{event_id}", response_model=APIResponse[EventOut])
async def update_event(
    event_id: uuid.UUID,
    payload: EventUpdate,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Event).where(Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(404, "Event not found")

    old = EventOut.model_validate(event).model_dump()
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)

    await db.flush()
    await db.refresh(event)
    await log_action(db, admin.id, "UPDATE", "event", event.id, old_value=old, new_value=update_data)
    return APIResponse(data=EventOut.model_validate(event))


@router.delete("/{event_id}", status_code=204)
async def delete_event(
    event_id: uuid.UUID,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Event).where(Event.id == event_id))
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(404, "Event not found")

    await log_action(db, admin.id, "DELETE", "event", event.id,
                     old_value={"title": event.title})
    await db.delete(event)


@router.get("/{event_id}/registrations", response_model=APIResponse[list[EventRegistrationOut]])
async def list_event_registrations(
    event_id: uuid.UUID,
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(EventRegistration)
        .where(EventRegistration.event_id == event_id)
        .order_by(EventRegistration.created_at.desc())
    )
    return APIResponse(data=[EventRegistrationOut.model_validate(r) for r in result.scalars().all()])
