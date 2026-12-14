"""Trip log of an EV user. Field names match the app's trips screen."""

import time
from typing import Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import Float, ForeignKey, Integer, String, select
from sqlalchemy.orm import Mapped, Session, mapped_column

from app.api.deps import require_ev_user
from app.db import Base, User, get_session
from app.features.common import owned, parse_day

router = APIRouter(prefix="/ev-users/trips", tags=["EV trips"])


class Trip(Base):
    __tablename__ = "ev_trips"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    origin: Mapped[str] = mapped_column(String(150))
    destination: Mapped[str] = mapped_column(String(150))
    trip_date: Mapped[str] = mapped_column(String(10))
    distance_km: Mapped[float] = mapped_column(Float)
    cost: Mapped[float] = mapped_column(Float)
    energy_kwh: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(16))
    vehicle: Mapped[str] = mapped_column(String(100))
    battery_start: Mapped[int] = mapped_column(Integer)
    battery_end: Mapped[int] = mapped_column(Integer)
    duration: Mapped[str] = mapped_column(String(32))
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


# API name -> column name.
FIELDS = {"from": "origin", "to": "destination", "date": "trip_date", "distance": "distance_km",
          "cost": "cost", "energy": "energy_kwh", "status": "status", "vehicle": "vehicle",
          "battery": "battery_start", "endBattery": "battery_end", "duration": "duration"}


class TripBody(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    origin: str = Field(alias="from", min_length=1, max_length=150)
    destination: str = Field(alias="to", min_length=1, max_length=150)
    date: str
    distance: float = Field(ge=0, le=10000)
    cost: float = Field(default=0, ge=0, le=1_000_000)
    energy: float = Field(default=0, ge=0, le=10000)
    status: Literal["Completed", "Cancelled", "In Progress"] = "Completed"
    vehicle: str = Field(default="", max_length=100)
    battery: int = Field(default=0, ge=0, le=100)
    endBattery: int = Field(default=0, ge=0, le=100)
    duration: str = Field(default="", max_length=32)

    def columns(self) -> dict:
        parse_day(self.date)
        return {FIELDS[key]: value for key, value in self.model_dump(by_alias=True).items()}


def out(trip: Trip) -> dict:
    return {"id": trip.id, **{key: getattr(trip, column) for key, column in FIELDS.items()}}


@router.get("")
def list_trips(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    rows = session.scalars(
        select(Trip).where(Trip.user_id == user.id).order_by(Trip.trip_date.desc(), Trip.id.desc())
    )
    return {"trips": [out(t) for t in rows]}


@router.post("", status_code=201)
def add_trip(body: TripBody, user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    trip = Trip(user_id=user.id, **body.columns())
    session.add(trip)
    session.commit()
    session.refresh(trip)
    return out(trip)


@router.put("/{trip_id}")
def edit_trip(
    trip_id: int,
    body: TripBody,
    user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    trip = owned(session, Trip, trip_id, user.id, "Trip")
    for column, value in body.columns().items():
        setattr(trip, column, value)
    session.commit()
    return out(trip)


@router.delete("/{trip_id}")
def delete_trip(trip_id: int, user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    session.delete(owned(session, Trip, trip_id, user.id, "Trip"))
    session.commit()
    return {"ok": True}
