from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import AdminDeletedSupplier, Supplier, User

# Database wording -> wording the app uses.
LABELS = {"pending": "pending", "verified": "approved", "rejected": "rejected", "suspended": "suspended"}


def supplier_approval(session: Session, user: User) -> str:
    """pending | approved | rejected | suspended. Deleted suppliers count as suspended."""
    if session.scalar(select(AdminDeletedSupplier.id).where(AdminDeletedSupplier.user_id == user.id)):
        return "suspended"
    status = session.scalar(select(Supplier.approval_status).where(Supplier.user_id == user.id))
    return LABELS.get(status or "pending", "pending")
