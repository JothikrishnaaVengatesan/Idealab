import os
import uuid
import cloudinary
import cloudinary.uploader
import cloudinary.api
from fastapi import UploadFile, HTTPException
from app.config import settings

if settings.CLOUDINARY_CLOUD_NAME:
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )

ALLOWED_TYPES = {
    "image/jpeg", "image/png", "image/webp", "image/gif",
    "application/pdf", "video/mp4", "video/webm",
}
MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


async def upload_file(file: UploadFile, folder: str = "idealab") -> dict:
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, f"File type '{file.content_type}' not allowed.")

    contents = await file.read()
    if len(contents) > MAX_SIZE_BYTES:
        raise HTTPException(400, "File exceeds 10 MB limit.")

    resource_type = "video" if file.content_type.startswith("video") else (
        "raw" if file.content_type == "application/pdf" else "image"
    )

    if settings.CLOUDINARY_CLOUD_NAME:
        result = cloudinary.uploader.upload(
            contents,
            folder=folder,
            resource_type=resource_type,
            use_filename=True,
            unique_filename=True,
        )

        return {
            "cloudinary_id": result["public_id"],
            "url": result["secure_url"],
            "thumbnail_url": result.get("secure_url", "").replace("/upload/", "/upload/w_300,h_300,c_fill/"),
            "file_type": resource_type,
            "width": result.get("width"),
            "height": result.get("height"),
            "file_size_kb": result.get("bytes", 0) // 1024,
        }

    # Local disk fallback
    upload_dir = os.path.join(os.getcwd(), "uploads")
    os.makedirs(upload_dir, exist_ok=True)

    ext = os.path.splitext(file.filename or "")[1]
    saved_filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(upload_dir, saved_filename)

    with open(file_path, "wb") as f:
        f.write(contents)

    local_url = f"/uploads/{saved_filename}"
    return {
        "cloudinary_id": saved_filename,
        "url": local_url,
        "thumbnail_url": local_url,
        "file_type": resource_type,
        "width": None,
        "height": None,
        "file_size_kb": len(contents) // 1024,
    }


async def delete_file(cloudinary_id: str, resource_type: str = "image") -> bool:
    if settings.CLOUDINARY_CLOUD_NAME:
        try:
            result = cloudinary.uploader.destroy(cloudinary_id, resource_type=resource_type)
            return result.get("result") == "ok"
        except Exception:
            return False

    # Local disk fallback
    upload_dir = os.path.join(os.getcwd(), "uploads")
    file_path = os.path.join(upload_dir, cloudinary_id)
    if os.path.exists(file_path):
        try:
            os.remove(file_path)
            return True
        except Exception:
            return False
    return True
