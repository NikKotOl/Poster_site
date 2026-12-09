from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, DateTime, Enum as SQLEnum, func
from app.models.base import Base
from app.models.enums import UserRole
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key = True)
    full_name: Mapped[str] = mapped_column(String(150), nullable = False)
    email: Mapped[str] = mapped_column(String(255), unique = True, nullable = False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable = False)
    role: Mapped[UserRole] = mapped_column(
        SQLEnum(UserRole, name = "user_role_enum"),
        nullable = False,
        default = UserRole.PARTICIPANT
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default= func.now(), nullable = False)

    # Связи
    posters: Mapped[list["Poster"]] = relationship(back_populates = "uploader")
    reviews: Mapped[list["Review"]] = relationship(back_populates = "reviewer")
    comments: Mapped[list["Comment"]] = relationship(back_populates = "user")
    notifications: Mapped[list["Notification"]] = relationship(back_populates = "user", cascade = "all, delete-orphan")