from fastapi import APIRouter, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError

from app.dependencies import Admin, Session
from app.models import Section
from app.schemas import SectionCreate, SectionOut, SectionUpdate

router = APIRouter(prefix="/sections", tags=["Секции"])


async def save_changes(session: Session):
    try:
        await session.commit()
    except IntegrityError:
        await session.rollback()
        raise HTTPException(409, "Секция с таким названием уже существует")


@router.get("", response_model=list[SectionOut])
async def sections(session: Session):
    return (await session.scalars(select(Section).order_by(Section.title))).all()


@router.post("", response_model=SectionOut, status_code=201)
async def create_section(data: SectionCreate, session: Session, user: Admin):
    section = Section(**data.model_dump())
    session.add(section)
    await save_changes(session)
    return section


@router.patch("/{section_id}", response_model=SectionOut)
async def update_section(section_id: int, data: SectionUpdate, session: Session, user: Admin):
    section = await session.get(Section, section_id)
    if not section:
        raise HTTPException(404, "Секция не найдена")
    changes = data.model_dump(exclude_unset=True)
    if not changes or ("title" in changes and data.title is None):
        raise HTTPException(422, "Передайте название или описание секции")
    for key, value in changes.items():
        setattr(section, key, value)
    await save_changes(session)
    return section


@router.delete("/{section_id}", status_code=204)
async def delete_section(section_id: int, session: Session, user: Admin):
    try:
        # Внешний ключ в PostgreSQL запрещает удалять секцию с постерами.
        result = await session.execute(delete(Section).where(Section.id == section_id))
        if not result.rowcount:
            raise HTTPException(404, "Секция не найдена")
        await session.commit()
    except IntegrityError:
        await session.rollback()
        raise HTTPException(409, "Нельзя удалить секцию с постерами")
