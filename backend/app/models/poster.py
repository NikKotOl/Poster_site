from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Text, ForeignKey, DateTime, Enum as SQLEnum, func
from app.models.base import Base
from app.models.enums import FileFormat, PosterStatus
from datetime import datetime

class Poster(Base):
    __tablename__ = "posters"

    id: Mapped[int] = mapped_column(primary_key = True)
    title: Mapped[str] = mapped_column(String(300), nullable = False)
    uploader_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete = "CASCADE"),
        nullable = False
    )
    authors: Mapped[str] = mapped_column(Text, nullable = False)
    affiliation: Mapped[str | None] = mapped_column(String(255), nullable = True)
    section_id: Mapped[int] = mapped_column(
        ForeignKey("sections.id", ondelete = "RESTRICT"),
        nullable = False
    )
    abstract: Mapped[str] = mapped_column(Text, nullable = False)
    keywords: Mapped[str | None] = mapped_column(Text, nullable = True)
    file_url: Mapped[str] = mapped_column(String(500), nullable = False)
    file_format: Mapped[FileFormat] = mapped_column(
        SQLEnum(FileFormat, name = "file_format_enum"),
        nullable = False
    )
    preview_url: Mapped[str | None] = mapped_column(String(500), nullable = True)
    status: Mapped[PosterStatus] =  mapped_column(
        SQLEnum(PosterStatus, name = "poster_status_enum"),
        nullable = False,
        default = PosterStatus.PENDING
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default = func.now(), nullable = False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default= func.now(), onupdate = func.now(), nullable = False)

    # Связи
    uploader: Mapped["User"] = relationship(back_populates = "posters")
    section: Mapped["Section"] = relationship(back_populates = "posters")
    reviews: Mapped[list["Review"]] = relationship(back_populates = "poster", cascade="all, delete-orphan")
    comments: Mapped[list["Comment"]] = relationship(back_populates = "poster", cascade="all, delete-orphan")