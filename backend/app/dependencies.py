from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_async_session
from app.core.security import decode_token
from app.models import Poster, PosterStatus, User, UserRole

Session = Annotated[AsyncSession, Depends(get_async_session)]
bearer = HTTPBearer(auto_error=False)


async def optional_user(
    session: Session,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> User | None:
    if credentials is None:
        return None
    try:
        user_id = decode_token(credentials.credentials)
    except (jwt.InvalidTokenError, ValueError):
        raise HTTPException(401, "Недействительный или просроченный токен")
    user = await session.get(User, user_id)
    if user is None:
        raise HTTPException(401, "Пользователь не найден")
    return user


Viewer = Annotated[User | None, Depends(optional_user)]


async def current_user(user: Viewer) -> User:
    if not user:
        raise HTTPException(401, "Войдите в систему", headers={"WWW-Authenticate": "Bearer"})
    return user


CurrentUser = Annotated[User, Depends(current_user)]


async def reviewer(user: CurrentUser) -> User:
    if user.role not in (UserRole.REVIEWER, UserRole.ADMIN):
        raise HTTPException(403, "Требуются права рецензента")
    return user


async def admin(user: CurrentUser) -> User:
    if user.role != UserRole.ADMIN:
        raise HTTPException(403, "Требуются права администратора")
    return user


Reviewer = Annotated[User, Depends(reviewer)]
Admin = Annotated[User, Depends(admin)]


async def visible_poster(poster_id: int, session: Session, user: Viewer) -> Poster:
    poster = await session.get(Poster, poster_id)
    if not poster:
        raise HTTPException(404, "Постер не найден")
    allowed = user and (
        user.id == poster.uploader_id or user.role in (UserRole.ADMIN, UserRole.REVIEWER)
    )
    if poster.status != PosterStatus.APPROVED and not allowed:
        raise HTTPException(404, "Постер не найден")
    return poster


VisiblePoster = Annotated[Poster, Depends(visible_poster)]
