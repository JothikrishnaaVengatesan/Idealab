import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.dependencies.db import get_db
from app.dependencies.auth import get_current_admin
from app.models import AdminUser, MediaFile
from app.schemas import MediaOut, APIResponse, PagedAPIResponse, PageMeta
from app.services.cloudinary_service import upload_file, delete_file

router = APIRouter()


@router.get("/", response_model=PagedAPIResponse[MediaOut])
async def list_media(
    file_type: str | None = Query(None, description="image | pdf | video"),
    page: int = Query(1, ge=1),
    limit: int = Query(30, ge=1, le=100),
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    query = select(MediaFile)
    if file_type:
        query = query.where(MediaFile.file_type == file_type)
    query = query.order_by(MediaFile.created_at.desc())

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar_one()
    offset = (page - 1) * limit
    result = await db.execute(query.offset(offset).limit(limit))
    files = result.scalars().all()

    return PagedAPIResponse(
        data=[MediaOut.model_validate(f) for f in files],
        meta=PageMeta(page=page, limit=limit, total=total, total_pages=-(-total // limit)),
    )


@router.post("/upload", response_model=APIResponse[MediaOut], status_code=201)
async def upload_media(
    file: UploadFile = File(...),
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await upload_file(file, folder="idealab")

    media = MediaFile(
        file_name=file.filename or "upload",
        original_name=file.filename,
        file_type=result["file_type"],
        mime_type=file.content_type,
        cloudinary_id=result["cloudinary_id"],
        url=result["url"],
        thumbnail_url=result.get("thumbnail_url"),
        file_size_kb=result.get("file_size_kb"),
        width=result.get("width"),
        height=result.get("height"),
        uploaded_by=admin.id,
    )
    db.add(media)
    await db.flush()
    await db.refresh(media)
    return APIResponse(data=MediaOut.model_validate(media))


@router.delete("/{media_id}", status_code=204)
async def delete_media(
    media_id: uuid.UUID,
    admin: AdminUser = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(MediaFile).where(MediaFile.id == media_id))
    media = result.scalar_one_or_none()
    if not media:
        raise HTTPException(404, "File not found")

    if media.cloudinary_id:
        await delete_file(media.cloudinary_id, media.file_type or "image")

    await db.delete(media)
