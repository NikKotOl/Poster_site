from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from app.dependencies import CurrentUser, Reviewer, Session
from app.models import Poster, PosterStatus, Review, UserRole
from app.schemas import PosterOut, ReviewCreate, ReviewOut

router = APIRouter(tags=["Рецензирование"])


@router.get("/reviews/pending")
async def pending(session: Session, user: Reviewer) -> list[PosterOut]:
    query = select(Poster).where(Poster.status == PosterStatus.PENDING).order_by(Poster.id)
    return [PosterOut.from_poster(p) for p in await session.scalars(query)]


@router.get("/reviews/history", response_model=list[ReviewOut])
async def history(session: Session, user: Reviewer):
    return (await session.scalars(select(Review).order_by(Review.id.desc()))).all()


@router.post("/posters/{poster_id}/review", response_model=ReviewOut, status_code=201)
async def review(poster_id: int, data: ReviewCreate, session: Session, user: Reviewer):
    # Блокируем строку до сохранения решения, чтобы два рецензента не приняли работу одновременно.
    query = select(Poster).where(Poster.id == poster_id).with_for_update()
    poster = await session.scalar(query)
    if not poster:
        raise HTTPException(404, "Постер не найден")
    if poster.uploader_id == user.id:
        raise HTTPException(403, "Нельзя рецензировать собственную работу")
    if poster.status != PosterStatus.PENDING:
        raise HTTPException(409, "Решение по работе уже принято")
    item = Review(poster_id=poster_id, reviewer_id=user.id, **data.model_dump())
    poster.status = PosterStatus(data.decision.value)
    session.add(item)
    await session.commit()
    return item


@router.get("/posters/{poster_id}/review", response_model=ReviewOut)
async def read_review(poster_id: int, session: Session, user: CurrentUser):
    poster = await session.get(Poster, poster_id)
    if not poster:
        raise HTTPException(404, "Постер не найден")
    if user.role == UserRole.PARTICIPANT and poster.uploader_id != user.id:
        raise HTTPException(403, "Нет доступа к рецензии")
    item = await session.scalar(select(Review).where(Review.poster_id == poster_id))
    if not item:
        raise HTTPException(404, "Рецензии пока нет")
    return item
