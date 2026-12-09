from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import Text, ForeignKey, DateTime, func
from app.models.base import Base
from datetime import datetime

class Comment(Base):
    __tablename__ = "comments"

    id: Mapped[int] = mapped_column(primary_key = True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete = "CASCADE"),
        nullable = False
    )
    poster_id: Mapped[int] = mapped_column(
        ForeignKey("posters.id", ondelete = "CASCADE"),
        nullable = False
    )
    content: Mapped[str] = mapped_column(Text, nullable = False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default = func.now(), nullable = False)

    # Связи
    user: Mapped["User"] = relationship(back_populates = "comments")
    poster: Mapped["Poster"] = relationship(back_populates = "comments")