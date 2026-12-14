"""In-app notifications for EV users."""

import time

from fastapi import APIRouter, Depends, Query
from sqlalchemy import Boolean, Float, ForeignKey, String, Text, func, select, update
from sqlalchemy.orm import Mapped, Session, mapped_column

from app.api.deps import require_ev_user
from app.db import Base, User, get_session
from app.features.common import owned

router = APIRouter(prefix="/ev-users/notifications", tags=["EV notifications"])


class Notification(Base):
    __tablename__ = "ev_notifications"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(150))
    message: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(20))  # Bookings, Charging, Orders, Offers
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


def notify(session: Session, user_id: int, category: str, title: str, message: str) -> None:
    """Queue a notification. The caller commits it together with the change it reports."""
    session.add(Notification(user_id=user_id, category=category, title=title, message=message))


def out(n: Notification) -> dict:
    return {"id": n.id, "title": n.title, "message": n.message, "category": n.category,
            "read": n.is_read, "createdAt": n.created_at}


@router.get("")
def list_notifications(
    limit: int = Query(default=50, ge=1, le=100),
    user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    mine = Notification.user_id == user.id
    rows = session.scalars(select(Notification).where(mine).order_by(Notification.id.desc()).limit(limit))
    unread = session.scalar(
        select(func.count()).select_from(Notification).where(mine, Notification.is_read.is_(False))
    )
    return {"unread": unread, "notifications": [out(n) for n in rows]}


@router.post("/read-all")
def read_all(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    session.execute(update(Notification).where(Notification.user_id == user.id).values(is_read=True))
    session.commit()
    return {"ok": True}


@router.patch("/{notification_id}/read")
def mark_read(
    notification_id: int,
    user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    row = owned(session, Notification, notification_id, user.id, "Notification")
    row.is_read = True
    session.commit()
    return out(row)


@router.delete("/{notification_id}")
def delete_notification(
    notification_id: int,
    user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    session.delete(owned(session, Notification, notification_id, user.id, "Notification"))
    session.commit()
    return {"ok": True}
