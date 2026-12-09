from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import Text, ForeignKey, DateTime, Enum as SQLEnum, func
from app.models.base import Base
from app.models.enums import ReviewDecision
from datetime import datetime

class Review(Base):
    __tablename__ = "reviews"

    id: Mapped[int] = mapped_column(primary_key = True)
    reviewer_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete = "CASCADE"),
        nullable = False
    )
    poster_id: Mapped[int] = mapped_column(
        ForeignKey("posters.id", ondelete = "CASCADE"),
        nullable = False
    )
    comment: Mapped[str] = mapped_column(Text, nullable = False)
    decision: Mapped[ReviewDecision] = mapped_column(
        SQLEnum(ReviewDecision, name = "review_decision_enum"),
        nullable = False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default= func.now(), nullable = False)

    # Связи
    reviewer: Mapped["User"] = relationship(back_populates = "reviews")
    poster: Mapped["Poster"] = relationship(back_populates = "reviews")