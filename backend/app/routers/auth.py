from fastapi import APIRouter, HTTPException
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.security import create_token, password_hash
from app.dependencies import CurrentUser, Session
from app.models import User, UserRole
from app.schemas import Login, Register, Token, UserOut

router = APIRouter(prefix="/auth", tags=["Авторизация"])


@router.post("/register", response_model=UserOut, status_code=201)
async def register(data: Register, session: Session):
    user = User(
        full_name=data.full_name,
        email=data.email.lower(),
        password_hash=await run_in_threadpool(password_hash.hash, data.password),
        role=UserRole.PARTICIPANT,
    )
    session.add(user)
    try:
        await session.commit()
    except IntegrityError:
        await session.rollback()
        raise HTTPException(409, "Этот email уже зарегистрирован")
    return user


@router.post("/login")
async def login(data: Login, session: Session) -> Token:
    user = await session.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not await run_in_threadpool(
        password_hash.verify, data.password, user.password_hash
    ):
        raise HTTPException(401, "Неверный email или пароль")
    return Token(access_token=create_token(user.id))


@router.get("/me", response_model=UserOut)
async def me(user: CurrentUser):
    return user
