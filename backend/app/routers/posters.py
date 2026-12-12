from typing import Annotated

from fastapi import APIRouter, Form, HTTPException, Query, UploadFile
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError

from app.dependencies import CurrentUser, Session, VisiblePoster
from app.files import remove_files, save_files, serve_file
from app.models import FileFormat, Poster, PosterStatus, Section, UserRole
from app.schemas import PosterOut, Text

router = APIRouter(prefix="/posters", tags=["Постеры"])


@router.post("", status_code=201)
async def upload_poster(
    session: Session,
    user: CurrentUser,
    file: UploadFile,
    title: Annotated[Text, Form(max_length=300)],
    authors: Annotated[Text, Form()],
    section_id: Annotated[int, Form(gt=0)],
    abstract: Annotated[Text, Form()],
    affiliation: Annotated[Text | None, Form(max_length=255)] = None,
    keywords: Annotated[Text | None, Form()] = None,
) -> PosterOut:
    if user.role == UserRole.REVIEWER:
        raise HTTPException(403, "Рецензент не может загружать постеры")
    if not await session.get(Section, section_id):
        raise HTTPException(404, "Секция не найдена")
    original, preview, fmt = await run_in_threadpool(save_files, file)
    poster = Poster(
        title=title,
        authors=authors,
        uploader_id=user.id,
        section_id=section_id,
        abstract=abstract,
        affiliation=affiliation,
        keywords=keywords,
        file_url=original,
        preview_url=preview,
        file_format=fmt,
        status=PosterStatus.PENDING,
    )
    session.add(poster)
    try:
        await session.commit()
    except IntegrityError:
        remove_files(original, preview)
        await session.rollback()
        raise HTTPException(409, "Секция или пользователь больше не существуют")
    except Exception:
        remove_files(original, preview)
        raise
    return PosterOut.from_poster(poster)


@router.get("")
async def catalog(
    session: Session,
    q: Annotated[str | None, Query(max_length=200)] = None,
    section_id: int | None = None,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
) -> list[PosterOut]:
    query = select(Poster).where(Poster.status == PosterStatus.APPROVED)
    if section_id is not None:
        query = query.where(Poster.section_id == section_id)
    if q and q.strip():
        query = query.where(
            or_(
                Poster.title.icontains(q.strip(), autoescape=True),
                Poster.authors.icontains(q.strip(), autoescape=True),
                Poster.keywords.icontains(q.strip(), autoescape=True),
            )
        )
    results = await session.scalars(query.order_by(Poster.id.desc()).offset(offset).limit(limit))
    return [PosterOut.from_poster(p) for p in results]


@router.get("/my")
async def my_posters(session: Session, user: CurrentUser) -> list[PosterOut]:
    query = select(Poster).where(Poster.uploader_id == user.id).order_by(Poster.id.desc())
    return [PosterOut.from_poster(p) for p in await session.scalars(query)]


@router.get("/{poster_id}")
async def poster_details(poster: VisiblePoster) -> PosterOut:
    return PosterOut.from_poster(poster)


@router.get("/{poster_id}/file")
async def original_file(poster: VisiblePoster):
    return serve_file(poster.file_url, poster.file_format)


@router.get("/{poster_id}/preview")
async def preview_file(poster: VisiblePoster):
    return serve_file(poster.preview_url, FileFormat.JPG)
