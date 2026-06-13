from __future__ import annotations

import asyncio

import cloudinary
import cloudinary.uploader

from app.core.config import settings

cloudinary.config(
    cloud_name=settings.cloudinary_cloud_name,
    api_key=settings.cloudinary_api_key,
    api_secret=settings.cloudinary_api_secret,
)


class CloudinaryError(Exception):
    pass


async def upload_image(file_bytes: bytes, folder: str) -> dict:
    if not (settings.cloudinary_cloud_name and settings.cloudinary_api_key and settings.cloudinary_api_secret):
        raise CloudinaryError("Cloudinary не настроен (заполните CLOUDINARY_* переменные окружения).")

    def _upload() -> dict:
        return cloudinary.uploader.upload(file_bytes, folder=folder, resource_type="auto")

    result = await asyncio.to_thread(_upload)
    return {"url": result["secure_url"], "public_id": result["public_id"]}


async def delete_image(public_id: str) -> None:
    await asyncio.to_thread(cloudinary.uploader.destroy, public_id)
