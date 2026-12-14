"""Small helpers shared by the EV user feature modules."""

import secrets
from datetime import date, datetime, timedelta, timezone

from fastapi import HTTPException

# Bookings, trips and orders are for India, so "today" is the IST date.
IST = timezone(timedelta(hours=5, minutes=30))


def now_ist() -> datetime:
    return datetime.now(IST)


def parse_day(value: str) -> date:
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(422, "Date must be YYYY-MM-DD.")


def reference(prefix: str) -> str:
    return f"{prefix}-{now_ist():%y%m%d}-{secrets.token_hex(4).upper()}"


def owned(session, model, row_id: int, user_id: int, label: str):
    """The row, only if it belongs to this user. Anyone else gets 404."""
    row = session.get(model, row_id)
    if row is None or row.user_id != user_id:
        raise HTTPException(404, f"{label} not found.")
    return row
