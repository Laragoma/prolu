"""Authenticated EV User vehicle management routes."""

from __future__ import annotations

import math
import re
import time
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import AliasChoices, BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.api.deps import require_ev_user, require_ev_user_session
from app.db import (
    EV_VEHICLE_MIGRATION_KEY,
    EVUser,
    EVUserSavedAddress,
    EVUserVehicle,
    User,
    UserSession,
    ensure_migration_marker,
    get_session,
)
from app.services.profile_mapper import clean_str

router = APIRouter(prefix="/ev-users", tags=["EV Users"])


class _StrictVehicleModel(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)


class VehicleCreateRequest(_StrictVehicleModel):
    vehicleType: str | None = Field(default=None, max_length=32)
    vehicleBrand: str | None = Field(
        default=None,
        max_length=100,
        validation_alias=AliasChoices("vehicleBrand", "brand"),
    )
    vehicleModel: str | None = Field(
        default=None,
        max_length=100,
        validation_alias=AliasChoices("vehicleModel", "model"),
    )
    registrationNumber: str | None = Field(
        default=None,
        max_length=32,
        validation_alias=AliasChoices("registrationNumber", "registration"),
    )
    evType: str | None = Field(
        default=None,
        max_length=32,
        validation_alias=AliasChoices("evType", "powertrainType"),
    )
    batteryCapacityKwh: float | None = Field(
        default=None,
        validation_alias=AliasChoices("batteryCapacityKwh", "batteryCapacity"),
    )
    connectorType: str | None = Field(default=None, max_length=32)
    chargingPreference: str | None = Field(default=None, max_length=32)
    isPrimary: bool | None = None


class VehicleUpdateRequest(VehicleCreateRequest):
    pass


def _serialize_vehicle(vehicle: EVUserVehicle) -> dict[str, Any]:
    return {
        "id": vehicle.id,
        "userId": vehicle.user_id,
        "vehicleType": vehicle.vehicle_type,
        "vehicleBrand": vehicle.vehicle_brand,
        "vehicleModel": vehicle.vehicle_model,
        "registrationNumber": vehicle.registration_number,
        "evType": vehicle.ev_type,
        "batteryCapacityKwh": vehicle.battery_capacity_kwh,
        "connectorType": vehicle.connector_type,
        "chargingPreference": vehicle.charging_preference,
        "isPrimary": vehicle.is_primary,
        "createdAt": vehicle.created_at,
        "updatedAt": vehicle.updated_at,
    }


def _get_owned_vehicle(session: Session, user_id: int, vehicle_id: int) -> EVUserVehicle:
    vehicle = session.scalar(
        select(EVUserVehicle).where(
            EVUserVehicle.id == vehicle_id,
            EVUserVehicle.user_id == user_id,
        )
    )
    if vehicle is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found.")
    return vehicle


def _validate_battery_capacity(value: float | None) -> float | None:
    if value is None:
        return None
    if not math.isfinite(value) or value <= 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Battery capacity must be a positive number.",
        )
    return value


def _serialize_ev_user_profile(ev_user: EVUser | None) -> dict[str, Any] | None:
    if ev_user is None:
        return None
    return {
        "id": ev_user.id,
        "userId": ev_user.user_id,
        "dateOfBirth": ev_user.date_of_birth.isoformat() if ev_user.date_of_birth else None,
        "gender": ev_user.gender,
        "permanentAddress": ev_user.permanent_address,
        "currentAddress": ev_user.current_address,
        "city": ev_user.city,
        "pinCode": ev_user.pin_code,
        "acceptedTerms": ev_user.accepted_terms,
        "createdAt": ev_user.created_at,
        "updatedAt": ev_user.updated_at,
    }


@router.get("/me")
def get_my_ev_user_profile(
    response: Response,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    response.headers["Cache-Control"] = "no-store"
    ev_user = session.scalar(
        select(EVUser).where(EVUser.user_id == current_ev_user.id)
    )
    return {
        "user": {
            "id": current_ev_user.id,
            "accountType": current_ev_user.account_type,
            "name": current_ev_user.name,
            "email": current_ev_user.email,
            "mobile": current_ev_user.mobile,
            "verifiedContactType": current_ev_user.verified_contact_type,
            "createdAt": current_ev_user.created_at,
        },
        "profile": _serialize_ev_user_profile(ev_user),
    }


@router.get("/vehicles")
def list_my_vehicles(
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    vehicles = session.scalars(
        select(EVUserVehicle)
        .where(EVUserVehicle.user_id == current_ev_user.id)
        .order_by(EVUserVehicle.is_primary.desc(), EVUserVehicle.id.asc())
    ).all()
    return {"vehicles": [_serialize_vehicle(v) for v in vehicles]}


@router.post("/vehicles", status_code=status.HTTP_201_CREATED)
def create_vehicle(
    body: VehicleCreateRequest,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    payload = body.model_dump()
    vehicle_type = clean_str(payload, "vehicleType")
    vehicle_brand = clean_str(payload, "vehicleBrand")
    vehicle_model = clean_str(payload, "vehicleModel")
    reg_num_raw = clean_str(payload, "registrationNumber")
    registration_number = reg_num_raw.upper() if reg_num_raw else None
    ev_type = clean_str(payload, "evType")
    battery_capacity_kwh = _validate_battery_capacity(body.batteryCapacityKwh)
    connector_type = clean_str(payload, "connectorType")
    charging_preference = clean_str(payload, "chargingPreference")

    if not any(
        val is not None
        for val in (
            vehicle_type,
            vehicle_brand,
            vehicle_model,
            registration_number,
            ev_type,
            battery_capacity_kwh,
            connector_type,
            charging_preference,
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="At least one vehicle field must be provided.",
        )

    now = time.time()
    existing_ids = session.scalars(
        select(EVUserVehicle.id).where(EVUserVehicle.user_id == current_ev_user.id)
    ).all()
    is_primary = (len(existing_ids) == 0) if body.isPrimary is None else body.isPrimary

    if is_primary:
        session.execute(
            update(EVUserVehicle)
            .where(EVUserVehicle.user_id == current_ev_user.id)
            .values(is_primary=False, updated_at=now)
        )

    vehicle = EVUserVehicle(
        user_id=current_ev_user.id,
        vehicle_type=vehicle_type,
        vehicle_brand=vehicle_brand,
        vehicle_model=vehicle_model,
        registration_number=registration_number,
        ev_type=ev_type,
        battery_capacity_kwh=battery_capacity_kwh,
        connector_type=connector_type,
        charging_preference=charging_preference,
        is_primary=is_primary,
        created_at=now,
        updated_at=now,
    )
    session.add(vehicle)
    ensure_migration_marker(session, EV_VEHICLE_MIGRATION_KEY, current_ev_user.id, now)
    session.commit()
    session.refresh(vehicle)
    return {"vehicle": _serialize_vehicle(vehicle)}


@router.get("/vehicles/{vehicle_id}")
def get_vehicle(
    vehicle_id: int,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    vehicle = _get_owned_vehicle(session, current_ev_user.id, vehicle_id)
    return {"vehicle": _serialize_vehicle(vehicle)}


@router.patch("/vehicles/{vehicle_id}")
def update_vehicle(
    vehicle_id: int,
    body: VehicleUpdateRequest,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    vehicle = _get_owned_vehicle(session, current_ev_user.id, vehicle_id)
    payload = body.model_dump(exclude_unset=True)
    now = time.time()

    string_fields = {
        "vehicleType": "vehicle_type",
        "vehicleBrand": "vehicle_brand",
        "vehicleModel": "vehicle_model",
        "evType": "ev_type",
        "connectorType": "connector_type",
        "chargingPreference": "charging_preference",
    }
    for api_key, attr in string_fields.items():
        if api_key in payload:
            setattr(vehicle, attr, clean_str(payload, api_key))

    if "registrationNumber" in payload:
        reg_num = clean_str(payload, "registrationNumber")
        vehicle.registration_number = reg_num.upper() if reg_num else None

    if "batteryCapacityKwh" in payload:
        vehicle.battery_capacity_kwh = _validate_battery_capacity(payload["batteryCapacityKwh"])

    if payload.get("isPrimary") is True:
        session.execute(
            update(EVUserVehicle)
            .where(
                EVUserVehicle.user_id == current_ev_user.id,
                EVUserVehicle.id != vehicle.id,
            )
            .values(is_primary=False, updated_at=now)
        )
        vehicle.is_primary = True
    elif payload.get("isPrimary") is False:
        vehicle.is_primary = False

    vehicle.updated_at = now
    ensure_migration_marker(session, EV_VEHICLE_MIGRATION_KEY, current_ev_user.id, now)
    session.commit()
    session.refresh(vehicle)
    return {"vehicle": _serialize_vehicle(vehicle)}


@router.delete("/vehicles/{vehicle_id}")
def delete_vehicle(
    vehicle_id: int,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    vehicle = _get_owned_vehicle(session, current_ev_user.id, vehicle_id)
    was_primary = vehicle.is_primary
    session.delete(vehicle)
    session.flush()

    now = time.time()
    if was_primary:
        next_vehicle = session.scalar(
            select(EVUserVehicle)
            .where(EVUserVehicle.user_id == current_ev_user.id)
            .order_by(EVUserVehicle.id.asc())
        )
        if next_vehicle is not None:
            next_vehicle.is_primary = True
            next_vehicle.updated_at = now

    ensure_migration_marker(session, EV_VEHICLE_MIGRATION_KEY, current_ev_user.id, now)
    session.commit()
    return {"deleted": True, "id": vehicle_id}


_PINCODE_RE = re.compile(r"^\d{6}$")
_INDIAN_MOBILE_RE = re.compile(r"^[6-9]\d{9}$")


def _normalize_required_text(value: Any, field_label: str, *, max_length: int | None = None) -> str:
    if not isinstance(value, str):
        raise ValueError(f"{field_label} must be a string.")
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_label} is required.")
    if max_length is not None and len(cleaned) > max_length:
        raise ValueError(f"{field_label} must be at most {max_length} characters.")
    return cleaned


def _normalize_indian_mobile(value: Any) -> str:
    if not isinstance(value, str):
        raise ValueError("Phone number must be a string.")
    raw = value.strip()
    if not raw:
        raise ValueError("Phone number is required.")
    if re.search(r"[^\d+\s()-]", raw):
        raise ValueError("Enter a valid 10-digit Indian mobile number.")
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if not _INDIAN_MOBILE_RE.fullmatch(digits):
        raise ValueError("Enter a valid 10-digit Indian mobile number.")
    return digits


def _normalize_pincode(value: Any) -> str:
    if not isinstance(value, str):
        raise ValueError("PIN code must be a string.")
    cleaned = value.strip()
    if not _PINCODE_RE.fullmatch(cleaned):
        raise ValueError("Enter a valid 6-digit PIN code.")
    return cleaned


def _normalize_optional_label(value: Any) -> str | None:
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError("Label must be a string.")
    cleaned = value.strip()
    if not cleaned:
        return None
    if len(cleaned) > 32:
        raise ValueError("Label must be at most 32 characters.")
    return cleaned


class _StrictSavedAddressModel(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)


class SavedAddressCreateRequest(_StrictSavedAddressModel):
    name: str
    phone: str
    address: str
    city: str
    pincode: str = Field(validation_alias=AliasChoices("pincode", "pinCode", "pin_code"))
    label: str | None = None
    isDefault: bool | None = Field(
        default=None, validation_alias=AliasChoices("isDefault", "is_default")
    )

    @field_validator("name")
    @classmethod
    def _validate_name(cls, value: str) -> str:
        return _normalize_required_text(value, "Recipient name", max_length=100)

    @field_validator("phone")
    @classmethod
    def _validate_phone(cls, value: str) -> str:
        return _normalize_indian_mobile(value)

    @field_validator("address")
    @classmethod
    def _validate_address(cls, value: str) -> str:
        return _normalize_required_text(value, "Delivery address")

    @field_validator("city")
    @classmethod
    def _validate_city(cls, value: str) -> str:
        return _normalize_required_text(value, "City", max_length=100)

    @field_validator("pincode")
    @classmethod
    def _validate_pincode(cls, value: str) -> str:
        return _normalize_pincode(value)

    @field_validator("label")
    @classmethod
    def _validate_label(cls, value: str | None) -> str | None:
        return _normalize_optional_label(value)


class SavedAddressUpdateRequest(_StrictSavedAddressModel):
    name: str | None = None
    phone: str | None = None
    address: str | None = None
    city: str | None = None
    pincode: str | None = Field(
        default=None, validation_alias=AliasChoices("pincode", "pinCode", "pin_code")
    )
    label: str | None = None
    isDefault: bool | None = Field(
        default=None, validation_alias=AliasChoices("isDefault", "is_default")
    )

    @field_validator("name")
    @classmethod
    def _validate_name(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("Recipient name cannot be null.")
        return _normalize_required_text(value, "Recipient name", max_length=100)

    @field_validator("phone")
    @classmethod
    def _validate_phone(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("Phone number cannot be null.")
        return _normalize_indian_mobile(value)

    @field_validator("address")
    @classmethod
    def _validate_address(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("Delivery address cannot be null.")
        return _normalize_required_text(value, "Delivery address")

    @field_validator("city")
    @classmethod
    def _validate_city(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("City cannot be null.")
        return _normalize_required_text(value, "City", max_length=100)

    @field_validator("pincode")
    @classmethod
    def _validate_pincode(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("PIN code cannot be null.")
        return _normalize_pincode(value)

    @field_validator("label")
    @classmethod
    def _validate_label(cls, value: str | None) -> str | None:
        return _normalize_optional_label(value)

    @field_validator("isDefault")
    @classmethod
    def _validate_is_default(cls, value: bool | None) -> bool | None:
        if value is None:
            raise ValueError("isDefault cannot be null.")
        return value


def _serialize_saved_address(saved_address: EVUserSavedAddress) -> dict[str, Any]:
    return {
        "id": saved_address.id,
        "userId": saved_address.user_id,
        "name": saved_address.name,
        "phone": saved_address.phone,
        "address": saved_address.address,
        "city": saved_address.city,
        "pincode": saved_address.pincode,
        "label": saved_address.label,
        "isDefault": bool(saved_address.is_default),
        "createdAt": saved_address.created_at,
        "updatedAt": saved_address.updated_at,
    }


def _lock_user_saved_addresses(session: Session, user_id: int) -> None:
    if session.bind is not None and session.bind.dialect.name == "postgresql":
        session.scalar(select(User.id).where(User.id == user_id).with_for_update())
        session.scalars(
            select(EVUserSavedAddress.id)
            .where(EVUserSavedAddress.user_id == user_id)
            .with_for_update()
        ).all()


def _get_owned_saved_address(
    session: Session, user_id: int, address_id: int
) -> EVUserSavedAddress:
    saved_address = session.scalar(
        select(EVUserSavedAddress).where(
            EVUserSavedAddress.id == address_id,
            EVUserSavedAddress.user_id == user_id,
        )
    )
    if saved_address is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Saved address not found.",
        )
    return saved_address


def _set_no_store(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store"


@router.get("/saved-addresses")
def list_saved_addresses(
    response: Response,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    _set_no_store(response)
    addresses = session.scalars(
        select(EVUserSavedAddress)
        .where(EVUserSavedAddress.user_id == current_ev_user.id)
        .order_by(
            EVUserSavedAddress.is_default.desc(),
            EVUserSavedAddress.created_at.desc(),
            EVUserSavedAddress.id.desc(),
        )
    ).all()
    return {"addresses": [_serialize_saved_address(item) for item in addresses]}


@router.post("/saved-addresses", status_code=status.HTTP_201_CREATED)
def create_saved_address(
    request: SavedAddressCreateRequest,
    response: Response,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    _set_no_store(response)
    _lock_user_saved_addresses(session, current_ev_user.id)

    has_existing = (
        session.scalar(
            select(EVUserSavedAddress.id).where(
                EVUserSavedAddress.user_id == current_ev_user.id
            )
        )
        is not None
    )
    should_be_default = True if not has_existing else bool(request.isDefault)

    now = time.time()
    if should_be_default and has_existing:
        session.execute(
            update(EVUserSavedAddress)
            .where(
                EVUserSavedAddress.user_id == current_ev_user.id,
                EVUserSavedAddress.is_default.is_(True),
            )
            .values(is_default=False, updated_at=now)
        )
        session.flush()

    saved_address = EVUserSavedAddress(
        user_id=current_ev_user.id,
        name=request.name,
        phone=request.phone,
        address=request.address,
        city=request.city,
        pincode=request.pincode,
        label=request.label,
        is_default=should_be_default,
        created_at=now,
        updated_at=now,
    )
    session.add(saved_address)
    session.commit()
    session.refresh(saved_address)
    return {"address": _serialize_saved_address(saved_address)}


@router.patch("/saved-addresses/{address_id}")
def update_saved_address(
    address_id: int,
    request: SavedAddressUpdateRequest,
    response: Response,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    _set_no_store(response)
    _lock_user_saved_addresses(session, current_ev_user.id)
    saved_address = _get_owned_saved_address(session, current_ev_user.id, address_id)

    payload = request.model_dump(exclude_unset=True)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No address fields were provided to update.",
        )

    now = time.time()
    if payload.get("isDefault") is False and saved_address.is_default:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Cannot unset default address directly. Set another saved address as default instead.",
        )

    if "name" in payload:
        saved_address.name = payload["name"]
    if "phone" in payload:
        saved_address.phone = payload["phone"]
    if "address" in payload:
        saved_address.address = payload["address"]
    if "city" in payload:
        saved_address.city = payload["city"]
    if "pincode" in payload:
        saved_address.pincode = payload["pincode"]
    if "label" in payload:
        saved_address.label = payload["label"]

    if payload.get("isDefault") is True and not saved_address.is_default:
        session.execute(
            update(EVUserSavedAddress)
            .where(
                EVUserSavedAddress.user_id == current_ev_user.id,
                EVUserSavedAddress.id != saved_address.id,
                EVUserSavedAddress.is_default.is_(True),
            )
            .values(is_default=False, updated_at=now)
        )
        session.flush()
        saved_address.is_default = True

    saved_address.updated_at = now
    session.commit()
    session.refresh(saved_address)
    return {"address": _serialize_saved_address(saved_address)}


@router.patch("/saved-addresses/{address_id}/default")
def set_default_saved_address(
    address_id: int,
    response: Response,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    _set_no_store(response)
    _lock_user_saved_addresses(session, current_ev_user.id)
    saved_address = _get_owned_saved_address(session, current_ev_user.id, address_id)

    now = time.time()
    if not saved_address.is_default:
        session.execute(
            update(EVUserSavedAddress)
            .where(
                EVUserSavedAddress.user_id == current_ev_user.id,
                EVUserSavedAddress.id != saved_address.id,
                EVUserSavedAddress.is_default.is_(True),
            )
            .values(is_default=False, updated_at=now)
        )
        session.flush()
        saved_address.is_default = True
        saved_address.updated_at = now
        session.commit()
        session.refresh(saved_address)

    return {"address": _serialize_saved_address(saved_address)}


@router.delete("/saved-addresses/{address_id}")
def delete_saved_address(
    address_id: int,
    response: Response,
    current_ev_user: User = Depends(require_ev_user),
    session: Session = Depends(get_session),
):
    _set_no_store(response)
    _lock_user_saved_addresses(session, current_ev_user.id)
    saved_address = _get_owned_saved_address(session, current_ev_user.id, address_id)

    was_default = bool(saved_address.is_default)
    session.delete(saved_address)
    session.flush()

    now = time.time()
    promoted_default_id: int | None = None
    if was_default:
        next_address = session.scalar(
            select(EVUserSavedAddress)
            .where(EVUserSavedAddress.user_id == current_ev_user.id)
            .order_by(EVUserSavedAddress.created_at.asc(), EVUserSavedAddress.id.asc())
        )
        if next_address is not None:
            next_address.is_default = True
            next_address.updated_at = now
            promoted_default_id = next_address.id

    session.commit()
    return {
        "deleted": True,
        "id": address_id,
        "promotedDefaultId": promoted_default_id,
    }


def _session_status(row: UserSession, now: float) -> str:
    if row.revoked_at is not None:
        return "logged_out"
    if row.expires_at <= now:
        return "expired"
    return "active"


def _serialize_session(
    row: UserSession,
    current_session_id: str,
    now: float,
) -> dict[str, Any]:
    status_val = _session_status(row, now)
    return {
        "id": row.id,
        "deviceName": row.device_name,
        "platform": row.device_platform,
        "osVersion": row.os_version,
        "appVersion": row.app_version,
        "status": status_val,
        "createdAt": row.created_at,
        "lastLoginAt": row.created_at,
        "lastActiveAt": row.last_active_at,
        "expiresAt": row.expires_at,
        "revokedAt": row.revoked_at,
        "loggedOutAt": row.revoked_at,
        "isCurrent": status_val == "active" and row.session_id == current_session_id,
    }


def _history_sort_key(row: UserSession) -> tuple[float, int]:
    event_ts = row.revoked_at if row.revoked_at is not None else row.expires_at
    return (float(event_ts), int(row.id))


@router.get("/sessions")
def list_my_sessions(
    response: Response,
    auth_ctx: tuple[User, UserSession] = Depends(require_ev_user_session),
    session: Session = Depends(get_session),
):
    _set_no_store(response)
    current_ev_user, current_session = auth_ctx
    now = time.time()
    all_rows = session.scalars(
        select(UserSession)
        .where(UserSession.user_id == current_ev_user.id)
        .order_by(UserSession.created_at.desc(), UserSession.id.desc())
    ).all()

    active_rows: list[UserSession] = []
    inactive_rows: list[UserSession] = []
    for row in all_rows:
        if _session_status(row, now) == "active":
            active_rows.append(row)
        else:
            inactive_rows.append(row)

    active_sorted = sorted(
        active_rows,
        key=lambda r: (r.session_id == current_session.session_id, r.last_active_at, r.id),
        reverse=True,
    )
    active_installations = {row.installation_id for row in active_sorted}

    # Group historical sessions by installation_id, skipping devices currently active
    # and retaining only the most recent logged-out or expired session per device.
    latest_history_by_install: dict[str, UserSession] = {}
    for row in sorted(inactive_rows, key=_history_sort_key, reverse=True):
        if row.installation_id in active_installations:
            continue
        if row.installation_id not in latest_history_by_install:
            latest_history_by_install[row.installation_id] = row

    history_rows = list(latest_history_by_install.values())[:20]
    serialized_active = [
        _serialize_session(r, current_session.session_id, now) for r in active_sorted
    ]
    serialized_history = [
        _serialize_session(r, current_session.session_id, now) for r in history_rows
    ]
    return {
        "sessions": serialized_active,
        "activeSessions": serialized_active,
        "history": serialized_history,
    }


@router.delete("/sessions/{session_row_id}")
def revoke_my_session(
    session_row_id: int,
    response: Response,
    auth_ctx: tuple[User, UserSession] = Depends(require_ev_user_session),
    session: Session = Depends(get_session),
):
    _set_no_store(response)
    current_ev_user, current_session = auth_ctx
    now = time.time()
    target = session.scalar(
        select(UserSession).where(
            UserSession.id == session_row_id,
            UserSession.user_id == current_ev_user.id,
            UserSession.revoked_at.is_(None),
            UserSession.expires_at > now,
        )
    )
    if target is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active session not found.",
        )

    target.revoked_at = now
    session.commit()
    return {
        "ok": True,
        "revokedId": session_row_id,
        "revokedCurrent": target.session_id == current_session.session_id,
    }


@router.delete("/sessions")
def revoke_other_sessions(
    response: Response,
    auth_ctx: tuple[User, UserSession] = Depends(require_ev_user_session),
    session: Session = Depends(get_session),
):
    _set_no_store(response)
    current_ev_user, current_session = auth_ctx
    now = time.time()
    result = session.execute(
        update(UserSession)
        .where(
            UserSession.user_id == current_ev_user.id,
            UserSession.revoked_at.is_(None),
            UserSession.expires_at > now,
            UserSession.id != current_session.id,
        )
        .values(revoked_at=now)
    )
    session.commit()
    return {"ok": True, "revokedCount": int(result.rowcount or 0)}
