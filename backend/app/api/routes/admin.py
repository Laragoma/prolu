"""APIs for the admin panel. Every route except /login needs an admin token."""

import hmac
from datetime import datetime, timezone
from typing import Literal
from urllib.parse import quote

from fastapi import APIRouter, Depends, Header, HTTPException, Response
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.routes.documents import bearer
from app.core.config import settings
from app.core.security import create_token
from app.db import (
    EV_VEHICLE_MIGRATION_KEY,
    AdminDeletedSupplier,
    AdminDeletedUser,
    ChargingStation,
    DataMigrationMarker,
    EVUser,
    EVUserVehicle,
    Supplier,
    SupplierStation,
    User,
    UserDocument,
    get_session,
)

router = APIRouter(prefix="/admin", tags=["Admin"])


class AdminLogin(BaseModel):
    email: str
    password: str


def require_admin(authorization: str = Header("")) -> None:
    bearer(authorization, "admin")


@router.post("/login")
def admin_login(body: AdminLogin):
    if not settings.admin_email or not settings.admin_password:
        raise HTTPException(503, "Admin login is not set up. Add ADMIN_EMAIL and ADMIN_PASSWORD to backend/.env.")
    email_ok = hmac.compare_digest(body.email.strip().lower().encode(), settings.admin_email.lower().encode())
    password_ok = hmac.compare_digest(body.password.encode(), settings.admin_password.encode())
    if not (email_ok and password_ok):
        raise HTTPException(401, "Invalid email or password. Please try again.")
    return {"accessToken": create_token(settings.admin_email, "admin", 60 * 8)}


def day(timestamp: float) -> str:
    return datetime.fromtimestamp(timestamp, timezone.utc).date().isoformat()


def joined(*parts: str | None) -> str:
    return ", ".join(p for p in parts if p)


@router.get("/suppliers", dependencies=[Depends(require_admin)])
def list_suppliers(session: Session = Depends(get_session)):
    rows = session.execute(
        select(User, Supplier)
        .outerjoin(Supplier, Supplier.user_id == User.id)
        .where(User.account_type == "Supplier", User.id.not_in(select(AdminDeletedSupplier.user_id)))
        .order_by(User.created_at.desc())
    ).all()
    documents: dict[int, list[dict]] = {}
    # Columns only, so file contents are not loaded for the list.
    for d in session.execute(
        select(UserDocument.id, UserDocument.user_id, UserDocument.kind,
               UserDocument.filename, UserDocument.size_bytes).order_by(UserDocument.kind)
    ):
        documents.setdefault(d.user_id, []).append(
            {"id": d.id, "kind": d.kind, "filename": d.filename, "size": d.size_bytes}
        )

    stations_by_user: dict[int, SupplierStation] = {}
    for st in session.scalars(select(SupplierStation).order_by(SupplierStation.id.asc())).all():
        stations_by_user.setdefault(st.user_id, st)

    result = []
    for user, s in rows:
        st = stations_by_user.get(user.id)
        city_val = (st and st.station_city) or (s and s.city) or ""
        station_name = st and st.station_name
        station_addr = (
            joined(st.station_address, st.station_city, st.station_pin_code) if st else ""
        )
        station_type = st and st.station_type
        charger_count = st and st.charger_count
        charger_type = st and st.charger_type
        charger_capacity = st and st.charger_capacity_kw
        operating_hours = st and st.operating_hours
        contact_person = st and st.contact_person
        station_phone = st and st.station_phone

        result.append({
            "userId": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.mobile,
            "registeredDate": day(user.created_at),
            "status": (s.approval_status if s else "pending"),
            "gender": s and s.gender,
            "dateOfBirth": s.date_of_birth.isoformat() if s and s.date_of_birth else None,
            "address": joined(s.current_address, s.city, s.pin_code) if s else "",
            "city": city_val,
            "stationName": station_name,
            "stationAddress": station_addr,
            "stationType": station_type,
            "chargerCount": charger_count,
            "chargerType": charger_type,
            "chargerCapacity": charger_capacity,
            "operatingHours": operating_hours,
            "contactPerson": contact_person,
            "stationPhone": station_phone,
            "paymentMethods": s and s.accepted_payment_methods,
            "documents": documents.get(user.id, []),
        })
    return result


class StatusUpdate(BaseModel):
    status: Literal["pending", "verified", "rejected", "suspended"]


def _add_charging_station(
    session: Session,
    *,
    user_id: int,
    name: str,
    location: str,
    contact: str,
    charger_type: str | None,
    charger_capacity_kw: float | None,
    charger_count: int | None,
    operating_hours: str | None,
    latitude: float | None = None,
    longitude: float | None = None,
) -> None:
    session.add(
        ChargingStation(
            user_id=user_id,
            name=name,
            location=location,
            contact=contact,
            latitude=latitude,
            longitude=longitude,
            charger_type=charger_type if charger_type in ("AC", "DC", "Both") else "AC",
            capacity_kw=charger_capacity_kw or 1,
            total_chargers=min(max(charger_count or 1, 1), 500),
            available_chargers=0,
            price_per_unit=0,
            operating_hours=operating_hours or "24/7",
            # No price was asked at registration, so the supplier sets it before going live.
            status="Inactive",
        )
    )


def seed_station(session: Session, supplier: Supplier) -> None:
    """Give a newly approved supplier their registered stations in charging_stations if none exist."""
    if session.scalar(
        select(ChargingStation.id).where(ChargingStation.user_id == supplier.user_id)
    ):
        return

    user = session.get(User, supplier.user_id)
    fallback_contact = user.mobile if user else ""

    split_stations = session.scalars(
        select(SupplierStation)
        .where(SupplierStation.user_id == supplier.user_id)
        .order_by(SupplierStation.id.asc())
    ).all()
    for st in split_stations:
        if not st.station_name:
            continue
        _add_charging_station(
            session,
            user_id=supplier.user_id,
            name=st.station_name,
            location=joined(st.station_address, st.station_city, st.station_pin_code),
            contact=st.station_phone or fallback_contact,
            charger_type=st.charger_type,
            charger_capacity_kw=st.charger_capacity_kw,
            charger_count=st.charger_count,
            operating_hours=st.operating_hours,
            latitude=st.station_latitude,
            longitude=st.station_longitude,
        )


@router.patch("/suppliers/{user_id}/status", dependencies=[Depends(require_admin)])
def set_supplier_status(user_id: int, body: StatusUpdate, session: Session = Depends(get_session)):
    supplier = session.scalar(select(Supplier).where(Supplier.user_id == user_id))
    if not supplier:
        raise HTTPException(404, "This supplier has no profile to update.")
    supplier.approval_status = body.status
    for st in session.scalars(
        select(SupplierStation).where(SupplierStation.user_id == user_id)
    ).all():
        st.approval_status = body.status
    if body.status == "verified":
        seed_station(session, supplier)
    session.commit()
    return {"status": body.status}


@router.get("/users", dependencies=[Depends(require_admin)])
def list_users(session: Session = Depends(get_session)):
    rows = session.execute(
        select(User, EVUser)
        .outerjoin(EVUser, EVUser.user_id == User.id)
        .where(User.account_type == "EV User", User.id.not_in(select(AdminDeletedUser.user_id)))
        .order_by(User.created_at.desc())
    ).all()
    vehicles_by_user: dict[int, EVUserVehicle] = {}
    for v in session.scalars(
        select(EVUserVehicle).order_by(EVUserVehicle.is_primary.desc(), EVUserVehicle.id.asc())
    ).all():
        vehicles_by_user.setdefault(v.user_id, v)
    migrated_ev_user_ids = set(
        session.scalars(
            select(DataMigrationMarker.user_id).where(
                DataMigrationMarker.migration_key == EV_VEHICLE_MIGRATION_KEY,
                DataMigrationMarker.status == "completed",
            )
        ).all()
    )

    result = []
    for user, p in rows:
        v = vehicles_by_user.get(user.id)
        use_split_vehicles = (user.id in migrated_ev_user_ids) or (v is not None)
        if use_split_vehicles:
            vehicle_val = (
                joined(v.vehicle_type, v.vehicle_brand, v.vehicle_model, v.connector_type)
                if v
                else ""
            )
        else:
            vehicle_val = joined(p.vehicle_type, p.vehicle_model, p.connector_type) if p else ""
        result.append({
            "userId": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.mobile,
            "joined": day(user.created_at),
            "location": joined(p.city, p.pin_code) if p else "",
            "vehicle": vehicle_val,
        })
    return result


def record_deletion(session: Session, user_id: int, account_type: str, table) -> dict:
    user = session.get(User, user_id)
    if not user or user.account_type != account_type:
        raise HTTPException(404, "Account not found.")
    if not session.scalar(select(table.id).where(table.user_id == user_id)):
        session.add(table(user_id=user.id, name=user.name, email=user.email, mobile=user.mobile))
        session.commit()
    return {"ok": True}


@router.delete("/suppliers/{user_id}", dependencies=[Depends(require_admin)])
def delete_supplier(user_id: int, session: Session = Depends(get_session)):
    return record_deletion(session, user_id, "Supplier", AdminDeletedSupplier)


@router.delete("/users/{user_id}", dependencies=[Depends(require_admin)])
def delete_user(user_id: int, session: Session = Depends(get_session)):
    return record_deletion(session, user_id, "EV User", AdminDeletedUser)


@router.get("/documents/{document_id}", dependencies=[Depends(require_admin)])
def get_document(document_id: int, session: Session = Depends(get_session)):
    document = session.get(UserDocument, document_id)
    if not document:
        raise HTTPException(404, "Document not found.")
    return Response(
        document.content,
        media_type=document.content_type,
        headers={
            "Content-Disposition": f"inline; filename*=UTF-8''{quote(document.filename)}",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "no-store",
        },
    )
