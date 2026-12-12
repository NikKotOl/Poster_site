from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints

from app.models import FileFormat, Poster, PosterStatus, ReviewDecision, UserRole

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, pattern=r"^[^\x00]+$")]


class Login(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=128)


class Register(Login):
    full_name: Text = Field(max_length=150)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: UserRole


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class SectionCreate(BaseModel):
    title: Text = Field(max_length=200)
    description: Text | None = None


class SectionUpdate(BaseModel):
    title: Text | None = Field(default=None, max_length=200)
    description: Text | None = None


class SectionOut(SectionCreate):
    id: int


class PosterOut(BaseModel):
    id: int
    title: str
    uploader_id: int
    authors: str
    affiliation: str | None
    section_id: int
    abstract: str
    keywords: str | None
    file_format: FileFormat
    status: PosterStatus
    created_at: datetime
    file_url: str
    preview_url: str | None

    @classmethod
    def from_poster(cls, poster: Poster):
        # Клиент получает адреса API с проверкой доступа, пути на диске остаются на сервере.
        base = f"/posters/{poster.id}"
        return cls.model_validate(poster, from_attributes=True).model_copy(
            update={
                "file_url": f"{base}/file",
                "preview_url": f"{base}/preview" if poster.preview_url else None,
            }
        )


class ReviewCreate(BaseModel):
    decision: ReviewDecision
    comment: Text = Field(max_length=5000)


class ReviewOut(ReviewCreate):
    id: int
    reviewer_id: int
    poster_id: int
    created_at: datetime


class CommentCreate(BaseModel):
    content: Text = Field(max_length=2000)


class CommentOut(CommentCreate):
    id: int
    poster_id: int
    user_id: int
    full_name: str
    created_at: datetime
