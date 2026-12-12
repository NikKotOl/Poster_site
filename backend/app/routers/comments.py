from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from app.dependencies import Admin, CurrentUser, Session
from app.models import Comment, Poster, PosterStatus, User
from app.schemas import CommentCreate, CommentOut

router = APIRouter(tags=["Комментарии"])


async def check_published(poster_id: int, session: Session):
    poster = await session.get(Poster, poster_id)
    if not poster or poster.status != PosterStatus.APPROVED:
        raise HTTPException(404, "Опубликованный постер не найден")


def comment_out(comment: Comment, full_name: str) -> CommentOut:
    return CommentOut(
        id=comment.id,
        poster_id=comment.poster_id,
        user_id=comment.user_id,
        full_name=full_name,
        content=comment.content,
        created_at=comment.created_at,
    )


@router.get("/posters/{poster_id}/comments")
async def comments(poster_id: int, session: Session) -> list[CommentOut]:
    await check_published(poster_id, session)
    query = (
        select(Comment, User.full_name)
        .join(User)
        .where(Comment.poster_id == poster_id)
        .order_by(Comment.id)
    )
    return [comment_out(comment, name) for comment, name in await session.execute(query)]


@router.post("/posters/{poster_id}/comments", status_code=201)
async def add_comment(
    poster_id: int, data: CommentCreate, session: Session, user: CurrentUser
) -> CommentOut:
    await check_published(poster_id, session)
    comment = Comment(poster_id=poster_id, user_id=user.id, content=data.content)
    session.add(comment)
    await session.commit()
    return comment_out(comment, user.full_name)


@router.delete("/comments/{comment_id}", status_code=204)
async def delete_comment(comment_id: int, session: Session, user: Admin):
    comment = await session.get(Comment, comment_id)
    if not comment:
        raise HTTPException(404, "Комментарий не найден")
    await session.delete(comment)
    await session.commit()
