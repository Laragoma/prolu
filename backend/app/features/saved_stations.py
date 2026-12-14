"""Stations an EV user has saved."""

import time

from fastapi import APIRouter, Depends
from sqlalchemy import Float, ForeignKey, select
from sqlalchemy.orm import Mapped, Session, mapped_column

from app.api.deps import require_ev_user
from app.api.routes.stations import get_visible, public_station, ratings_for, visible_stations
from app.db import Base, ChargingStation, User, get_session

router = APIRouter(prefix="/ev-users/saved-stations", tags=["EV saved stations"])


class SavedStation(Base):
    __tablename__ = "ev_saved_stations"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    station_id: Mapped[int] = mapped_column(
        ForeignKey("charging_stations.id", ondelete="CASCADE"), primary_key=True
    )
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


@router.get("")
def list_saved(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    # Stations of suppliers who are no longer approved stay saved but are not shown.
    stations = list(session.scalars(
        visible_stations()
        .join(SavedStation, SavedStation.station_id == ChargingStation.id)
        .where(SavedStation.user_id == user.id)
        .order_by(SavedStation.created_at.desc())
    ))
    ratings = ratings_for(session, [s.id for s in stations])
    return {"stations": [public_station(s, ratings) for s in stations]}


@router.put("/{station_id}")
def save_station(
    station_id: int, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    get_visible(session, station_id)
    if session.get(SavedStation, (user.id, station_id)) is None:
        session.add(SavedStation(user_id=user.id, station_id=station_id))
        session.commit()
    return {"ok": True}


@router.delete("/{station_id}")
def remove_station(
    station_id: int, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    row = session.get(SavedStation, (user.id, station_id))
    if row:
        session.delete(row)
        session.commit()
    return {"ok": True}
