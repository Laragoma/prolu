"""Slot bookings and charging sessions for EV users. Payment is not handled yet."""

import time
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import Float, ForeignKey, Integer, String, Text, select, text
from sqlalchemy.orm import Mapped, Session, mapped_column

from app.api.deps import require_ev_user
from app.api.routes.stations import get_visible, ratings_for
from app.api.routes.supplier import approved_supplier
from app.db import Base, ChargingStation, User, get_session
from app.features.common import IST, now_ist, owned, parse_day, reference
from app.features.notifications import notify

router = APIRouter(prefix="/ev-users", tags=["EV bookings"])
supplier_router = APIRouter(prefix="/suppliers/me", tags=["Supplier"])

SERVICE_FEE_PAISE = 1000
# A booking holds its charger while it waits and while it is charging
BUSY = ("confirmed", "charging")  # Same Rs 10 fee the app shows on the slot screen.


class Booking(Base):
    """Matches the bookings table already in the shared database, column for column."""

    __tablename__ = "bookings"

    id: Mapped[int] = mapped_column(primary_key=True)
    booking_reference: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    station_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    station_name: Mapped[str] = mapped_column(String(150))
    station_address: Mapped[str] = mapped_column(Text)
    station_rating: Mapped[str | None] = mapped_column(String(16), nullable=True)
    station_distance: Mapped[str | None] = mapped_column(String(32), nullable=True)
    booking_date: Mapped[str] = mapped_column(String(32))  # YYYY-MM-DD
    time_slot: Mapped[str] = mapped_column(String(64))  # HH:MM - HH:MM
    duration_minutes: Mapped[int] = mapped_column(Integer)
    connector_type: Mapped[str] = mapped_column(String(32))
    power: Mapped[str] = mapped_column(String(32))
    amount_paise: Mapped[int] = mapped_column(Integer)
    fee_paise: Mapped[int] = mapped_column(Integer)
    total_paise: Mapped[int] = mapped_column(Integer)
    payment_method: Mapped[str] = mapped_column(String(16))
    payment_status: Mapped[str] = mapped_column(String(32), server_default=text("'development_simulated'"))
    payment_provider: Mapped[str] = mapped_column(String(32), server_default=text("'development'"))
    booking_status: Mapped[str] = mapped_column(String(20), server_default=text("'confirmed'"))
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


class ChargingSession(Base):
    __tablename__ = "charging_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    power_kw: Mapped[float] = mapped_column(Float)
    price_per_unit: Mapped[float] = mapped_column(Float)
    started_at: Mapped[float] = mapped_column(Float, default=time.time)
    ended_at: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    energy_kwh: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    cost_paise: Mapped[int | None] = mapped_column(Integer, nullable=True, default=None)
    status: Mapped[str] = mapped_column(String(16), default="charging")  # charging, completed


class BookingRequest(BaseModel):
    stationId: int
    date: str
    startTime: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    durationMinutes: int = Field(ge=15, le=480)
    connectorType: str = Field(min_length=1, max_length=32)


class StartSessionRequest(BaseModel):
    bookingId: int


def minutes(clock: str) -> int:
    hours, mins = clock.split(":")
    return int(hours) * 60 + int(mins)


def window(slot: str, duration: int) -> tuple[int, int] | None:
    """Start and end minute of a stored slot; None for formats this module did not write."""
    try:
        start = minutes(slot.split(" - ")[0])
    except ValueError:
        return None
    return start, start + duration


def booking_out(b: Booking) -> dict:
    return {
        "id": b.id, "bookingId": b.booking_reference, "stationId": b.station_id,
        "stationName": b.station_name, "stationAddress": b.station_address,
        "stationRating": b.station_rating, "date": b.booking_date, "time": b.time_slot,
        "durationMinutes": b.duration_minutes, "connectorType": b.connector_type, "power": b.power,
        "chargingAmount": b.amount_paise / 100, "fee": b.fee_paise / 100,
        "totalAmount": b.total_paise / 100, "paymentMethod": b.payment_method,
        "paymentStatus": b.payment_status, "bookingStatus": b.booking_status, "createdAt": b.created_at,
    }


def session_out(s: ChargingSession) -> dict:
    return {
        "id": s.id, "bookingId": s.booking_id, "powerKw": s.power_kw,
        "pricePerUnit": s.price_per_unit, "startedAt": s.started_at, "endedAt": s.ended_at,
        "energyKwh": s.energy_kwh,
        "cost": None if s.cost_paise is None else s.cost_paise / 100, "status": s.status,
    }


@router.post("/bookings", status_code=201)
def create_booking(
    body: BookingRequest,
    user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    day = parse_day(body.date)
    start = minutes(body.startTime)
    end = start + body.durationMinutes
    if end > 24 * 60:
        raise HTTPException(422, "A booking cannot run past midnight.")
    begins = datetime.combine(day, datetime.min.time(), IST) + timedelta(minutes=start)
    if begins <= now_ist():
        raise HTTPException(422, "Choose a time in the future.")

    get_visible(session, body.stationId)
    # Lock the station so two people cannot take the last charger at the same moment.
    station = session.scalar(
        select(ChargingStation).where(ChargingStation.id == body.stationId).with_for_update()
    )
    if station.status != "Active" or station.total_chargers < 1:
        raise HTTPException(409, "This station is not taking bookings.")

    overlapping = 0
    for other in session.scalars(
        select(Booking).where(
            Booking.station_id == str(station.id),
            Booking.booking_date == body.date,
            Booking.booking_status.in_(BUSY),
        )
    ):
        span = window(other.time_slot, other.duration_minutes)
        if span and span[0] < end and start < span[1]:
            if other.user_id == user.id:
                raise HTTPException(409, "You already have a booking at this time.")
            overlapping += 1
    if overlapping >= station.total_chargers:
        raise HTTPException(409, "All chargers are booked for this time.")

    # The server sets the price; the app's numbers are never trusted.
    amount = round(station.capacity_kw * body.durationMinutes / 60 * station.price_per_unit * 100)
    rating = ratings_for(session, [station.id]).get(station.id)
    booking = Booking(
        booking_reference=reference("EVB"), user_id=user.id, station_id=str(station.id),
        station_name=station.name, station_address=station.location,
        station_rating=str(rating[0]) if rating else None,
        booking_date=body.date, time_slot=f"{body.startTime} - {end // 60 % 24:02d}:{end % 60:02d}",
        duration_minutes=body.durationMinutes, connector_type=body.connectorType,
        power=f"{station.capacity_kw:g} kW", amount_paise=amount, fee_paise=SERVICE_FEE_PAISE,
        total_paise=amount + SERVICE_FEE_PAISE, payment_method="unpaid",
        payment_status="pending", payment_provider="none",
    )
    session.add(booking)
    notify(session, user.id, "Bookings", "Booking confirmed",
           f"Your slot at {station.name} on {body.date} at {body.startTime} is booked.")
    session.commit()
    session.refresh(booking)
    return booking_out(booking)


@router.get("/stations/{station_id}/slots")
def free_slots(
    station_id: int,
    date: str,
    user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    """Chargers still free in each half hour of one day, counted the same way create_booking does."""
    day = parse_day(date)
    station = get_visible(session, station_id)
    spans = [
        window(b.time_slot, b.duration_minutes)
        for b in session.scalars(select(Booking).where(
            Booking.station_id == str(station.id),
            Booking.booking_date == day.isoformat(),
            Booking.booking_status.in_(BUSY),
        ))
    ]
    total = station.total_chargers if station.status == "Active" else 0
    midnight = datetime.combine(day, datetime.min.time(), IST)
    now = now_ist()
    slots = []
    for start in range(0, 24 * 60, 30):
        busy = sum(1 for span in spans if span and span[0] < start + 30 and start < span[1])
        past = midnight + timedelta(minutes=start) <= now
        slots.append({"time": f"{start // 60:02d}:{start % 60:02d}",
                      "free": 0 if past else max(0, total - busy), "past": past})
    return {"total": total, "slots": slots}


@router.get("/bookings")
def list_bookings(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    rows = session.scalars(select(Booking).where(Booking.user_id == user.id).order_by(Booking.id.desc()))
    return {"bookings": [booking_out(b) for b in rows]}


@router.get("/bookings/{booking_id}")
def get_booking(
    booking_id: int, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    return booking_out(owned(session, Booking, booking_id, user.id, "Booking"))


@router.post("/bookings/{booking_id}/cancel")
def cancel_booking(
    booking_id: int, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    booking = owned(session, Booking, booking_id, user.id, "Booking")
    if booking.booking_status != "confirmed":
        raise HTTPException(409, "Only a confirmed booking can be cancelled.")
    booking.booking_status = "cancelled"
    notify(session, user.id, "Bookings", "Booking cancelled",
           f"Your booking {booking.booking_reference} was cancelled.")
    session.commit()
    return booking_out(booking)


# Energy is estimated from time and charger power until real chargers report meter readings.
@router.post("/charging-sessions", status_code=201)
def start_session(
    body: StartSessionRequest,
    user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    booking = owned(session, Booking, body.bookingId, user.id, "Booking")
    if booking.booking_status != "confirmed":
        raise HTTPException(409, "This booking cannot start charging.")
    if booking.booking_date != f"{now_ist():%Y-%m-%d}":
        raise HTTPException(409, "Charging can only start on the booked date.")
    if session.scalar(select(ChargingSession.id).where(
        ChargingSession.user_id == user.id, ChargingSession.status == "charging"
    )):
        raise HTTPException(409, "You already have a charging session running.")
    station_id = booking.station_id or ""
    station = session.get(ChargingStation, int(station_id)) if station_id.isdigit() else None
    if station is None:
        raise HTTPException(409, "The station for this booking no longer exists.")
    row = ChargingSession(booking_id=booking.id, user_id=user.id,
                          power_kw=station.capacity_kw, price_per_unit=station.price_per_unit)
    booking.booking_status = "charging"
    session.add(row)
    session.commit()
    session.refresh(row)
    return session_out(row)


@router.get("/charging-sessions")
def list_sessions(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    rows = session.scalars(
        select(ChargingSession).where(ChargingSession.user_id == user.id).order_by(ChargingSession.id.desc())
    )
    return {"sessions": [session_out(s) for s in rows]}


@router.post("/charging-sessions/{session_id}/stop")
def stop_session(
    session_id: int, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    row = owned(session, ChargingSession, session_id, user.id, "Charging session")
    if row.status != "charging":
        raise HTTPException(409, "This charging session has already ended.")
    booking = session.get(Booking, row.booking_id)
    row.ended_at = time.time()
    hours = min(row.ended_at - row.started_at, booking.duration_minutes * 60) / 3600
    row.energy_kwh = round(row.power_kw * hours, 3)
    row.cost_paise = round(row.energy_kwh * row.price_per_unit * 100)
    row.status = "completed"
    booking.booking_status = "completed"
    notify(session, user.id, "Charging", "Charging completed",
           f"{row.energy_kwh:g} kWh added at {booking.station_name}.")
    session.commit()
    return session_out(row)


@supplier_router.get("/bookings")
def supplier_bookings(user: User = Depends(approved_supplier), session: Session = Depends(get_session)):
    """Bookings made on this supplier's own stations, newest date first."""
    stations = {str(s.id): s for s in session.scalars(
        select(ChargingStation).where(ChargingStation.user_id == user.id))}
    rows = session.execute(
        select(Booking, User)
        .join(User, User.id == Booking.user_id)
        .where(Booking.station_id.in_(list(stations)))
        .order_by(Booking.booking_date.desc(), Booking.time_slot.desc())
    ).all()
    return {"bookings": [{
        "id": b.id,
        "bookingId": b.booking_reference,
        "customerName": customer.name,
        "stationName": stations[b.station_id].name,
        "date": b.booking_date,
        "time": b.time_slot,
        "durationMinutes": b.duration_minutes,
        "connectorType": b.connector_type,
        "power": b.power,
        "amount": b.amount_paise / 100,
        "paymentStatus": b.payment_status,
        "bookingStatus": b.booking_status,
    } for b, customer in rows]}
