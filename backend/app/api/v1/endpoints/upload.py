from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.api.deps import get_current_user
from app.core.cloudinary_client import CloudinaryError, upload_image
from app.db.models import User
from app.schemas.upload import UploadResponse

router = APIRouter(prefix="/upload", tags=["upload"])

MAX_FILE_SIZE = 10 * 1024 * 1024
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "video/mp4",
    "video/webm",
    "video/quicktime",
}


@router.post("", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
) -> UploadResponse:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Неподдерживаемый формат. Используйте JPEG, PNG, WebP, GIF или MP4/WebM/MOV.",
        )

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="Файл слишком большой. Максимум 10МБ.")

    try:
        result = await upload_image(contents, folder=f"flowersaas/shops/{current_user.id}")
    except CloudinaryError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return UploadResponse(url=result["url"], public_id=result["public_id"])
