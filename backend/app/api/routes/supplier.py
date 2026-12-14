"""APIs for a logged-in supplier: profile, approval status, stations and station reviews."""

import time
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, Field, field_validator, model_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import authenticate_access_token, extract_bearer_token
from app.db import (
    ChargingStation,
    StationReview,
    Supplier,
    SupplierStation,
    User,
    get_session,
)
from app.services.supplier_status import supplier_approval

router = APIRouter(prefix="/suppliers/me", tags=["Supplier"])


def current_supplier(
    authorization: str = Header(""), session: Session = Depends(get_session)
) -> User:
    user, _ = authenticate_access_token(extract_bearer_token(authorization), session)
    if user.account_type != "Supplier":
        raise HTTPException(403, "Only suppliers can use this.")
    return user


def approved_supplier(
    user: User = Depends(current_supplier), session: Session = Depends(get_session)
) -> User:
    if supplier_approval(session, user) != "approved":
        raise HTTPException(403, "Your supplier account is not approved yet.")
    return user


# Note: GET /api/v1/suppliers/me is served by suppliers.py (unified status + profile +
# split stations + bankDetails) so both auth.ts and supplier.ts share one canonical route.


class StationBody(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    location: str = Field(min_length=2)
    contact: str = Field(pattern=r"^\+?[0-9 ()-]{7,20}$")
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    type: Literal["AC", "DC", "Both"]
    capacity: float = Field(gt=0)
    total: int = Field(ge=1, le=500)
    available: int = Field(ge=0)
    price: float = Field(ge=0)
    hours: str = Field(default="24/7", max_length=100)
    status: Literal["Active", "Inactive", "Maintenance"]

    @field_validator("name", "location", "contact", "hours")
    @classmethod
    def strip(cls, value: str) -> str:
        return value.strip()

    @model_validator(mode="after")
    def check_available(self):
        if self.available > self.total:
            raise ValueError("Available chargers cannot be more than total chargers.")
        return self


def station_out(s: ChargingStation) -> dict:
    return {
        "dbId": s.id,
        "id": f"ST-{s.id:03d}",
        "supplier": f"SUP-{s.user_id:03d}",
        "name": s.name,
        "location": s.location,
        "contact": s.contact,
        "latitude": s.latitude,
        "longitude": s.longitude,
        "type": s.charger_type,
        "capacity": s.capacity_kw,
        "total": s.total_chargers,
        "available": s.available_chargers,
        "price": s.price_per_unit,
        "hours": s.operating_hours,
        "status": s.status,
    }


def fill(s: ChargingStation, body: StationBody) -> None:
    s.name, s.location, s.contact = body.name, body.location, body.contact
    s.latitude, s.longitude = body.latitude, body.longitude
    s.charger_type, s.capacity_kw = body.type, body.capacity
    s.total_chargers, s.price_per_unit = body.total, body.price
    s.operating_hours, s.status = body.hours, body.status
    # Chargers that are not in service cannot be free.
    s.available_chargers = body.available if body.status == "Active" else 0
    s.updated_at = time.time()


def own_station(session: Session, user: User, station_id: int) -> ChargingStation:
    station = session.scalar(
        select(ChargingStation).where(
            ChargingStation.id == station_id, ChargingStation.user_id == user.id
        )
    )
    if not station:
        raise HTTPException(404, "Station not found.")
    return station


@router.get("/stations")
def list_stations(user: User = Depends(approved_supplier), session: Session = Depends(get_session)):
    rows = session.scalars(
        select(ChargingStation).where(ChargingStation.user_id == user.id).order_by(ChargingStation.id)
    )
    return [station_out(s) for s in rows]


@router.post("/stations", status_code=201)
def add_station(
    body: StationBody, user: User = Depends(approved_supplier), session: Session = Depends(get_session)
):
    station = ChargingStation(user_id=user.id)
    fill(station, body)
    session.add(station)
    session.commit()
    return station_out(station)


@router.put("/stations/{station_id}")
def edit_station(
    station_id: int,
    body: StationBody,
    user: User = Depends(approved_supplier),
    session: Session = Depends(get_session),
):
    station = own_station(session, user, station_id)
    fill(station, body)
    session.commit()
    return station_out(station)


@router.delete("/stations/{station_id}")
def remove_station(
    station_id: int, user: User = Depends(approved_supplier), session: Session = Depends(get_session)
):
    session.delete(own_station(session, user, station_id))
    session.commit()
    return {"ok": True}


# ---------------------------------------------------------------- profile


class ProfileBody(BaseModel):
    """Only fields the supplier may change. Email and mobile need OTP, so they are not here."""

    name: str = Field(min_length=2, max_length=100)
    gender: str | None = Field(default=None, max_length=32)
    permanentAddress: str | None = Field(default=None, max_length=500)
    currentAddress: str | None = Field(default=None, max_length=500)
    city: str | None = Field(default=None, max_length=100)
    pinCode: str | None = Field(default=None, pattern=r"^\d{6}$")
    stationId: int | None = Field(default=None, ge=1)
    contactPerson: str | None = Field(default=None, max_length=100)
    stationPhone: str | None = Field(default=None, pattern=r"^\+?[0-9 ()-]{7,16}$")
    operatingHours: str | None = Field(default=None, max_length=100)
    paymentMethods: list[str] | None = None

    @field_validator("name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Name is too short.")
        return value


_PROFILE_STATION_FIELDS = frozenset({"contactPerson", "stationPhone", "operatingHours"})


def own_profile(session: Session, user: User) -> Supplier:
    profile = session.scalar(select(Supplier).where(Supplier.user_id == user.id))
    if not profile:
        raise HTTPException(404, "This supplier has no profile yet.")
    return profile


def _supplier_stations(session: Session, user_id: int) -> list[SupplierStation]:
    return list(
        session.scalars(
            select(SupplierStation)
            .where(SupplierStation.user_id == user_id)
            .order_by(SupplierStation.id.asc())
        )
    )


def _own_registration_station(session: Session, user_id: int, station_id: int) -> SupplierStation:
    station = session.scalar(
        select(SupplierStation).where(
            SupplierStation.id == station_id,
            SupplierStation.user_id == user_id,
        )
    )
    if not station:
        raise HTTPException(404, "Station not found.")
    return station


def profile_out(
    session: Session, user: User, p: Supplier, station: SupplierStation | None = None
) -> dict:
    return {
        "id": user.id,
        "supplierId": f"SUP-{user.id:03d}",
        "name": user.name,
        "email": user.email,
        "mobile": user.mobile,
        "approvalStatus": supplier_approval(session, user),
        "gender": p.gender,
        "dateOfBirth": p.date_of_birth.isoformat() if p.date_of_birth else None,
        "permanentAddress": p.permanent_address,
        "currentAddress": p.current_address,
        "city": p.city,
        "pinCode": p.pin_code,
        "stationId": station.id if station else None,
        "contactPerson": station.contact_person if station else None,
        "stationPhone": station.station_phone if station else None,
        "operatingHours": station.operating_hours if station else None,
        "paymentMethods": [m.strip() for m in (p.accepted_payment_methods or "").split(",") if m.strip()],
        "registeredAt": user.created_at,
    }


@router.get("/profile")
def get_profile(
    stationId: int | None = Query(default=None, ge=1),
    user: User = Depends(current_supplier),
    session: Session = Depends(get_session),
):
    p = own_profile(session, user)
    if stationId is not None:
        station: SupplierStation | None = _own_registration_station(session, user.id, stationId)
    else:
        stations = _supplier_stations(session, user.id)
        station = stations[0] if stations else None
    return profile_out(session, user, p, station)


@router.put("/profile")
def update_profile(
    body: ProfileBody, user: User = Depends(current_supplier), session: Session = Depends(get_session)
):
    p = own_profile(session, user)

    def text(value: str | None) -> str | None:
        return (value or "").strip() or None

    sent_station_fields = body.model_fields_set & _PROFILE_STATION_FIELDS
    has_non_null_station_values = any(
        text(getattr(body, field)) is not None for field in _PROFILE_STATION_FIELDS
    )

    target_station: SupplierStation | None = None
    if body.stationId is not None:
        target_station = _own_registration_station(session, user.id, body.stationId)
    else:
        stations = _supplier_stations(session, user.id)
        if not stations:
            if has_non_null_station_values:
                raise HTTPException(
                    400,
                    "No registration station record found for this supplier. Create a station via /api/v1/suppliers/stations first.",
                )
        elif len(stations) == 1:
            target_station = stations[0]
        else:
            if sent_station_fields:
                raise HTTPException(
                    409,
                    "Multiple stations exist for this supplier. Specify stationId or use PATCH /api/v1/suppliers/stations/{station_id} to update station contact details.",
                )
            target_station = stations[0]

    now = time.time()
    user.name = body.name
    p.gender = text(body.gender)
    p.permanent_address = text(body.permanentAddress)
    p.current_address = text(body.currentAddress)
    p.city = text(body.city)
    p.pin_code = body.pinCode
    if target_station is not None and (body.stationId is not None or sent_station_fields):
        # Preserve omitted station fields when callers pass stationId for targeted updates,
        # while honoring explicit PUT updates (including explicit nulls on a single station).
        station_updated = False
        if "contactPerson" in body.model_fields_set:
            target_station.contact_person = text(body.contactPerson)
            station_updated = True
        if "stationPhone" in body.model_fields_set:
            target_station.station_phone = text(body.stationPhone)
            station_updated = True
        if "operatingHours" in body.model_fields_set:
            target_station.operating_hours = text(body.operatingHours)
            station_updated = True
        if station_updated:
            target_station.updated_at = now
    if body.paymentMethods is not None:
        methods = [m.strip() for m in body.paymentMethods if m.strip()]
        p.accepted_payment_methods = ", ".join(methods) or None
    p.updated_at = now
    session.commit()
    return profile_out(session, user, p, target_station)


# ---------------------------------------------------------------- reviews


class ReplyBody(BaseModel):
    reply: str = Field(min_length=1, max_length=1000)

    @field_validator("reply")
    @classmethod
    def strip_reply(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Reply cannot be empty.")
        return value


def review_out(r: StationReview, station: ChargingStation, reviewer: User) -> dict:
    return {
        "id": r.id,
        "stationId": station.id,
        "stationName": station.name,
        "reviewer": reviewer.name,
        "rating": r.rating,
        "comment": r.comment,
        "reply": r.supplier_reply,
        "repliedAt": r.replied_at,
        "createdAt": r.created_at,
    }


def own_review(session: Session, user: User, review_id: int) -> StationReview:
    review = session.scalar(
        select(StationReview)
        .join(ChargingStation, ChargingStation.id == StationReview.station_id)
        .where(StationReview.id == review_id, ChargingStation.user_id == user.id)
    )
    if not review:
        raise HTTPException(404, "Review not found.")
    return review


@router.get("/reviews")
def list_reviews(
    stationId: int | None = None,
    rating: int | None = Query(default=None, ge=1, le=5),
    unanswered: bool = False,
    user: User = Depends(approved_supplier),
    session: Session = Depends(get_session),
):
    """Reviews on this supplier's stations, newest first, with the average and a 1-5 breakdown."""
    if stationId is not None:
        own_station(session, user, stationId)
    base = (
        select(StationReview, ChargingStation, User)
        .join(ChargingStation, ChargingStation.id == StationReview.station_id)
        .join(User, User.id == StationReview.user_id)
        .where(ChargingStation.user_id == user.id)
    )
    if stationId is not None:
        base = base.where(StationReview.station_id == stationId)

    # Summary covers the chosen station(s) only, not the rating/unanswered filters.
    all_rows = session.execute(base).all()
    counts = {n: 0 for n in range(1, 6)}
    for r, _, _ in all_rows:
        counts[r.rating] += 1
    total = len(all_rows)
    average = round(sum(n * c for n, c in counts.items()) / total, 1) if total else 0

    rows = [x for x in all_rows if (rating is None or x[0].rating == rating)
            and (not unanswered or x[0].supplier_reply is None)]
    rows.sort(key=lambda x: x[0].created_at, reverse=True)
    return {
        "summary": {"average": average, "total": total, "breakdown": counts,
                    "unanswered": sum(1 for r, _, _ in all_rows if r.supplier_reply is None)},
        "reviews": [review_out(r, s, u) for r, s, u in rows],
    }


@router.put("/reviews/{review_id}/reply")
def reply_to_review(
    review_id: int,
    body: ReplyBody,
    user: User = Depends(approved_supplier),
    session: Session = Depends(get_session),
):
    review = own_review(session, user, review_id)
    review.supplier_reply = body.reply
    review.replied_at = time.time()
    session.commit()
    return review_out(review, session.get(ChargingStation, review.station_id), session.get(User, review.user_id))


@router.delete("/reviews/{review_id}/reply")
def delete_reply(
    review_id: int, user: User = Depends(approved_supplier), session: Session = Depends(get_session)
):
    review = own_review(session, user, review_id)
    review.supplier_reply = None
    review.replied_at = None
    session.commit()
    return {"ok": True}


