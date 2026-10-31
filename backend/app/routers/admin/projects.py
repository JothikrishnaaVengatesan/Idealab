import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin, require_content_or_super
from app.models import AdminUser, Project
from app.schemas import (
    ProjectCreate, ProjectUpdate, ProjectOut,
    ReorderRequest, APIResponse, PagedAPIResponse, PageMeta
)
from app.services.audit_service import log_action

router = APIRouter()


@router.get("/", response_model=PagedAPIResponse[ProjectOut])
async def list_projects(
    category: str | None = Query(None),
    search: str | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(Project)
    if category:
        query = query.where(Project.category == category)
    if search:
        query = query.where(Project.title.ilike(f"%{search}%"))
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


@router.post("/", response_model=APIResponse[ProjectOut], status_code=201)
async def create_project(
    payload: ProjectCreate,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    project = Project(**payload.model_dump(), created_by=admin.id)
    db.add(project)
    await db.flush()
    await db.refresh(project)
    await log_action(db, admin.id, "CREATE", "project", project.id, new_value=payload.model_dump())
    return APIResponse(data=ProjectOut.model_validate(project))


@router.get("/{project_id}", response_model=APIResponse[ProjectOut])
async def get_project(
    project_id: uuid.UUID,
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(404, "Project not found")
    return APIResponse(data=ProjectOut.model_validate(project))


@router.patch("/{project_id}", response_model=APIResponse[ProjectOut])
async def update_project(
    project_id: uuid.UUID,
    payload: ProjectUpdate,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(404, "Project not found")

    old = ProjectOut.model_validate(project).model_dump()
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(project, field, value)

    await db.flush()
    await db.refresh(project)
    await log_action(db, admin.id, "UPDATE", "project", project.id, old_value=old, new_value=update_data)
    return APIResponse(data=ProjectOut.model_validate(project))


@router.delete("/{project_id}", status_code=204)
async def delete_project(
    project_id: uuid.UUID,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(404, "Project not found")
    await log_action(db, admin.id, "DELETE", "project", project.id, old_value={"title": project.title})
    await db.delete(project)


@router.patch("/reorder/bulk", response_model=APIResponse[list])
async def reorder_projects(
    payload: ReorderRequest,
    admin: AdminUser = Depends(require_content_or_super),
    db: AsyncSession = Depends(get_db),
):
    for item in payload.items:
        result = await db.execute(select(Project).where(Project.id == item.id))
        project = result.scalar_one_or_none()
        if project:
            project.display_order = item.display_order
    await db.flush()
    return APIResponse(data=[], message="Order updated")
