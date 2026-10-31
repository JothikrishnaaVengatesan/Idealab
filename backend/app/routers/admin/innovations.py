import csv
import io
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin
from app.models import AdminUser, Innovation
from app.schemas import InnovationOut, InnovationStatusUpdate, APIResponse, PagedAPIResponse, PageMeta
from app.services.audit_service import log_action

router = APIRouter()


@router.get("/", response_model=PagedAPIResponse[InnovationOut])
async def list_innovations(
    status: str | None = Query(None, description="pending | reviewed | approved | rejected"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(Innovation)
    if status:
        query = query.where(Innovation.status == status)
    query = query.order_by(Innovation.submitted_at.desc())

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar_one()
    offset = (page - 1) * limit
    result = await db.execute(query.offset(offset).limit(limit))
    items = result.scalars().all()

    return PagedAPIResponse(
        data=[InnovationOut.model_validate(i) for i in items],
        meta=PageMeta(page=page, limit=limit, total=total, total_pages=-(-total // limit)),
    )


@router.get("/export")
async def export_csv(
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Innovation).order_by(Innovation.submitted_at.desc()))
    items = result.scalars().all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "ID", "Name", "Email", "Department", "Roll No",
        "Idea Title", "Status", "Submitted At"
    ])
    for i in items:
        writer.writerow([
            str(i.id), i.submitter_name, i.submitter_email or "",
            i.department or "", i.roll_number or "",
            i.idea_title, i.status, i.submitted_at.isoformat()
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=innovations.csv"},
    )


@router.get("/{innovation_id}", response_model=APIResponse[InnovationOut])
async def get_innovation(
    innovation_id: uuid.UUID,
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Innovation).where(Innovation.id == innovation_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(404, "Innovation not found")
    return APIResponse(data=InnovationOut.model_validate(item))


@router.patch("/{innovation_id}/status", response_model=APIResponse[InnovationOut])
async def update_status(
    innovation_id: uuid.UUID,
    payload: InnovationStatusUpdate,
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Innovation).where(Innovation.id == innovation_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(404, "Innovation not found")

    item.status = payload.status
    item.admin_notes = payload.admin_notes
    item.reviewed_by = admin.id
    item.reviewed_at = datetime.now(timezone.utc)

    await db.flush()
    await db.refresh(item)
    await log_action(db, admin.id, "UPDATE", "innovation", item.id,
                     new_value={"status": payload.status})
    return APIResponse(data=InnovationOut.model_validate(item))


@router.delete("/{innovation_id}", status_code=204)
async def delete_innovation(
    innovation_id: uuid.UUID,
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Innovation).where(Innovation.id == innovation_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(404, "Innovation not found")
    await db.delete(item)
