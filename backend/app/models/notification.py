from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Text, ForeignKey, Boolean, DateTime, func
from app.models.base import Base
from datetime import datetime

class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(primary_key = True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete = "CASCADE"),
        nullable = False
    )
    title: Mapped[str] = mapped_column(String(150), nullable = False)
    message: Mapped[str] = mapped_column(Text, nullable = False)
    is_read: Mapped[bool] = mapped_column(Boolean, nullable = False, default = False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default = func.now(), nullable = False)

    # Связи
    user: Mapped["User"] = relationship(back_populates = "notifications")