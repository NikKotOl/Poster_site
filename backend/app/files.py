from io import BytesIO
from pathlib import Path
from threading import Lock
from uuid import uuid4

import pymupdf
from fastapi import HTTPException, UploadFile
from fastapi.responses import FileResponse
from PIL import Image, ImageOps

from app.core.config import settings
from app.models import FileFormat

MAX_SIZE = 20 * 1024 * 1024
PREVIEW_SIZE = 800
pdf_lock = Lock()
MIME = {
    FileFormat.JPG: "image/jpeg",
    FileFormat.PNG: "image/png",
    FileFormat.PDF: "application/pdf",
}


def image_preview(data: bytes, fmt: FileFormat) -> bytes:
    expected = "JPEG" if fmt == FileFormat.JPG else "PNG"
    with Image.open(BytesIO(data), formats=[expected]) as image:
        if image.width * image.height > 50_000_000:
            raise HTTPException(413, "Изображение больше 50 мегапикселей")
        image.thumbnail((PREVIEW_SIZE, PREVIEW_SIZE))
        preview = ImageOps.exif_transpose(image).convert("RGBA")
        background = Image.new("RGB", preview.size, "white")
        background.paste(preview, mask=preview.getchannel("A"))
        output = BytesIO()
        background.save(output, format="JPEG", quality=85)
        return output.getvalue()


def pdf_preview(data: bytes) -> bytes:
    # PyMuPDF не поддерживает одновременную обработку документов из разных потоков.
    if not data.startswith(b"%PDF-"):
        raise ValueError
    with pdf_lock, pymupdf.open(stream=data, filetype="pdf") as document:
        if not document.is_pdf or document.needs_pass or not document.page_count:
            raise ValueError
        page = document[0]
        scale = PREVIEW_SIZE / max(page.rect.width, page.rect.height)
        pixmap = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), colorspace=pymupdf.csRGB)
        return pixmap.tobytes("jpg")


def save_files(upload: UploadFile) -> tuple[str, str, FileFormat]:
    extension = Path(upload.filename or "").suffix.lower().lstrip(".")
    if extension not in {"jpg", "jpeg", "png", "pdf"}:
        raise HTTPException(415, "Допустимы PNG, JPG и PDF")
    fmt = FileFormat("jpg" if extension == "jpeg" else extension)
    data = upload.file.read(MAX_SIZE + 1)
    if len(data) > MAX_SIZE:
        raise HTTPException(413, "Файл больше 20 МБ")
    try:
        preview = pdf_preview(data) if fmt == FileFormat.PDF else image_preview(data, fmt)
    except (
        ValueError,
        RuntimeError,
        OSError,
        Image.DecompressionBombError,
        SyntaxError,
        ZeroDivisionError,
    ):
        raise HTTPException(422, "Файл повреждён, защищён паролем или не соответствует формату")

    name = uuid4().hex
    original_path = f"posters/{name}.{fmt.value}"
    preview_path = f"previews/{name}.jpg"
    try:
        for path, content in ((original_path, data), (preview_path, preview)):
            destination = settings.UPLOAD_DIR / path
            destination.parent.mkdir(exist_ok=True, parents=True)
            destination.write_bytes(content)
    except OSError:
        remove_files(original_path, preview_path)
        raise
    return original_path, preview_path, fmt


def remove_files(*paths: str):
    for path in paths:
        (settings.UPLOAD_DIR / path).unlink(missing_ok=True)


def serve_file(path: str | None, fmt: FileFormat) -> FileResponse:
    root = settings.UPLOAD_DIR.resolve()
    target = (root / (path or "")).resolve()
    if not target.is_relative_to(root) or not target.is_file():
        raise HTTPException(404, "Файл не найден")
    return FileResponse(
        target,
        media_type=MIME[fmt],
        headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store"},
    )
