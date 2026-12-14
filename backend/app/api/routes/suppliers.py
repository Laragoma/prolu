"""Authenticated Supplier profile, charging station, and encrypted bank detail routes."""

from __future__ import annotations

import math
import re
import time
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.api.deps import require_supplier
from app.core.security import (
    EncryptionConfigError,
    encrypt_bank_field,
    hmac_bank_field,
    mask_pan,
)
from app.db import (
    SUPPLIER_STATION_MIGRATION_KEY,
    Supplier,
    SupplierBankDetail,
    SupplierStation,
    User,
    ensure_migration_marker,
    get_session,
)
from app.services.profile_mapper import (
    ACCOUNT_NUMBER_RE,
    ALLOWED_BANK_ACCOUNT_TYPES,
    GST_RE,
    IFSC_RE,
    PAN_RE,
    build_supplier_bank_details,
    clean_payment_methods,
    clean_str,
    parse_date,
)
from app.services.supplier_status import supplier_approval

router = APIRouter(prefix="/suppliers", tags=["Suppliers"])


class _StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class SupplierProfileUpdateRequest(_StrictModel):
    dateOfBirth: str | None = None
    gender: str | None = Field(default=None, max_length=32)
    permanentAddress: str | None = None
    currentAddress: str | None = None
    city: str | None = Field(default=None, max_length=100)
    pinCode: str | None = Field(default=None, max_length=6)
    acceptedPaymentMethods: list[str] | str | None = None


class StationCreateRequest(_StrictModel):
    stationName: str = Field(min_length=2, max_length=150)
    stationAddress: str | None = None
    stationCity: str | None = Field(default=None, max_length=100)
    stationPinCode: str | None = Field(default=None, max_length=6)
    stationType: str | None = Field(default=None, max_length=20)
    chargerCount: int | None = Field(default=None, ge=1)
    chargerType: str | None = Field(default=None, max_length=16)
    chargerCapacityKw: float | None = Field(default=None, gt=0)
    operatingHours: str | None = Field(default=None, max_length=100)
    contactPerson: str | None = Field(default=None, max_length=100)
    stationPhone: str | None = Field(default=None, max_length=16)
    stationLatitude: float | None = Field(default=None, ge=-90, le=90)
    stationLongitude: float | None = Field(default=None, ge=-180, le=180)

    @field_validator("stationLatitude", "stationLongitude")
    @classmethod
    def _validate_finite_coords(cls, value: float | None) -> float | None:
        if value is not None and not math.isfinite(value):
            raise ValueError("Coordinate must be a finite number.")
        return value


class StationUpdateRequest(_StrictModel):
    stationName: str | None = Field(default=None, min_length=2, max_length=150)
    stationAddress: str | None = None
    stationCity: str | None = Field(default=None, max_length=100)
    stationPinCode: str | None = Field(default=None, max_length=6)
    stationType: str | None = Field(default=None, max_length=20)
    chargerCount: int | None = Field(default=None, ge=1)
    chargerType: str | None = Field(default=None, max_length=16)
    chargerCapacityKw: float | None = Field(default=None, gt=0)
    operatingHours: str | None = Field(default=None, max_length=100)
    contactPerson: str | None = Field(default=None, max_length=100)
    stationPhone: str | None = Field(default=None, max_length=16)
    stationLatitude: float | None = Field(default=None, ge=-90, le=90)
    stationLongitude: float | None = Field(default=None, ge=-180, le=180)

    @field_validator("stationLatitude", "stationLongitude")
    @classmethod
    def _validate_finite_coords(cls, value: float | None) -> float | None:
        if value is not None and not math.isfinite(value):
            raise ValueError("Coordinate must be a finite number.")
        return value


class BankDetailCreateRequest(_StrictModel):
    accountHolderName: str = Field(min_length=2, max_length=150)
    bankName: str = Field(min_length=2, max_length=150)
    branchName: str | None = Field(default=None, max_length=150)
    accountType: str = Field(default="savings", max_length=32)
    ifscCode: str = Field(min_length=11, max_length=11)
    accountNumber: str = Field(min_length=9, max_length=24)
    confirmAccountNumber: str | None = Field(default=None, min_length=9, max_length=24)
    panNumber: str | None = Field(default=None, min_length=10, max_length=10)
    gstNumber: str | None = Field(default=None, min_length=15, max_length=15)
    upiId: str | None = Field(default=None, max_length=100)
    isPrimary: bool | None = None


class BankDetailUpdateRequest(_StrictModel):
    accountHolderName: str | None = Field(default=None, min_length=2, max_length=150)
    bankName: str | None = Field(default=None, min_length=2, max_length=150)
    branchName: str | None = Field(default=None, max_length=150)
    accountType: str | None = Field(default=None, max_length=32)
    ifscCode: str | None = Field(default=None, min_length=11, max_length=11)
    accountNumber: str | None = Field(default=None, min_length=9, max_length=24)
    confirmAccountNumber: str | None = Field(default=None, min_length=9, max_length=24)
    panNumber: str | None = Field(default=None, min_length=10, max_length=10)
    gstNumber: str | None = Field(default=None, min_length=15, max_length=15)
    upiId: str | None = Field(default=None, max_length=100)
    isPrimary: bool | None = None


def _serialize_supplier_profile(supplier: Supplier | None) -> dict[str, Any] | None:
    if supplier is None:
        return None
    return {
        "id": supplier.id,
        "userId": supplier.user_id,
        "dateOfBirth": supplier.date_of_birth.isoformat() if supplier.date_of_birth else None,
        "gender": supplier.gender,
        "permanentAddress": supplier.permanent_address,
        "currentAddress": supplier.current_address,
        "city": supplier.city,
        "pinCode": supplier.pin_code,
        "acceptedTerms": supplier.accepted_terms,
        "acceptedPaymentMethods": supplier.accepted_payment_methods,
        "approvalStatus": supplier.approval_status,
        "createdAt": supplier.created_at,
        "updatedAt": supplier.updated_at,
    }


def _serialize_station(station: SupplierStation) -> dict[str, Any]:
    return {
        "id": station.id,
        "userId": station.user_id,
        "stationName": station.station_name,
        "stationAddress": station.station_address,
        "stationCity": station.station_city,
        "stationPinCode": station.station_pin_code,
        "stationType": station.station_type,
        "chargerCount": station.charger_count,
        "chargerType": station.charger_type,
        "chargerCapacityKw": station.charger_capacity_kw,
        "operatingHours": station.operating_hours,
        "contactPerson": station.contact_person,
        "stationPhone": station.station_phone,
        "stationLatitude": station.station_latitude,
        "stationLongitude": station.station_longitude,
        "approvalStatus": station.approval_status,
        "createdAt": station.created_at,
        "updatedAt": station.updated_at,
    }


def _serialize_bank_detail(bank: SupplierBankDetail) -> dict[str, Any]:
    return {
        "id": bank.id,
        "userId": bank.user_id,
        "accountHolderName": bank.account_holder_name,
        "bankName": bank.bank_name,
        "branchName": bank.branch_name,
        "accountType": bank.account_type,
        "ifscCode": bank.ifsc_code,
        "accountNumberLast4": bank.account_number_last4,
        "accountNumberMasked": f"****{bank.account_number_last4}",
        "panMasked": bank.pan_masked,
        "gstNumber": bank.gst_number,
        "upiId": bank.upi_id,
        "isPrimary": bank.is_primary,
        "verificationStatus": bank.verification_status,
        "createdAt": bank.created_at,
        "updatedAt": bank.updated_at,
    }


def _get_owned_station(session: Session, user_id: int, station_id: int) -> SupplierStation:
    station = session.scalar(
        select(SupplierStation).where(
            SupplierStation.id == station_id,
            SupplierStation.user_id == user_id,
        )
    )
    if station is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Station not found.")
    return station


def _get_owned_bank_detail(
    session: Session, user_id: int, bank_id: int
) -> SupplierBankDetail:
    bank = session.scalar(
        select(SupplierBankDetail).where(
            SupplierBankDetail.id == bank_id,
            SupplierBankDetail.user_id == user_id,
        )
    )
    if bank is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bank detail not found.")
    return bank


@router.get("/me")
def get_my_supplier_profile(
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    supplier = session.scalar(
        select(Supplier).where(Supplier.user_id == current_supplier.id)
    )
    stations = session.scalars(
        select(SupplierStation)
        .where(SupplierStation.user_id == current_supplier.id)
        .order_by(SupplierStation.id.asc())
    ).all()
    bank_details = session.scalars(
        select(SupplierBankDetail)
        .where(SupplierBankDetail.user_id == current_supplier.id)
        .order_by(SupplierBankDetail.is_primary.desc(), SupplierBankDetail.id.asc())
    ).all()
    approval_status = supplier_approval(session, current_supplier)
    return {
        "id": current_supplier.id,
        "name": current_supplier.name,
        "approvalStatus": approval_status,
        "user": {
            "id": current_supplier.id,
            "accountType": current_supplier.account_type,
            "name": current_supplier.name,
            "email": current_supplier.email,
            "mobile": current_supplier.mobile,
        },
        "profile": _serialize_supplier_profile(supplier),
        "stations": [_serialize_station(s) for s in stations],
        "bankDetails": [_serialize_bank_detail(b) for b in bank_details],
    }


@router.patch("/me")
def update_my_supplier_profile(
    body: SupplierProfileUpdateRequest,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    supplier = session.scalar(
        select(Supplier).where(Supplier.user_id == current_supplier.id)
    )
    now = time.time()
    if supplier is None:
        supplier = Supplier(user_id=current_supplier.id, created_at=now, updated_at=now)
        session.add(supplier)

    payload = body.model_dump(exclude_unset=True)
    if "dateOfBirth" in payload:
        supplier.date_of_birth = parse_date({"dateOfBirth": payload["dateOfBirth"]}, "dateOfBirth")
    if "gender" in payload:
        supplier.gender = clean_str(payload, "gender")
    if "permanentAddress" in payload:
        supplier.permanent_address = clean_str(payload, "permanentAddress")
    if "currentAddress" in payload:
        supplier.current_address = clean_str(payload, "currentAddress")
    if "city" in payload:
        supplier.city = clean_str(payload, "city")
    if "pinCode" in payload:
        supplier.pin_code = clean_str(payload, "pinCode")
    if "acceptedPaymentMethods" in payload:
        supplier.accepted_payment_methods = clean_payment_methods(payload)

    supplier.updated_at = now
    session.commit()
    session.refresh(supplier)
    return {"profile": _serialize_supplier_profile(supplier)}


@router.get("/stations")
def list_my_stations(
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    stations = session.scalars(
        select(SupplierStation)
        .where(SupplierStation.user_id == current_supplier.id)
        .order_by(SupplierStation.id.asc())
    ).all()
    return {"stations": [_serialize_station(s) for s in stations]}


@router.post("/stations", status_code=status.HTTP_201_CREATED)
def create_station(
    body: StationCreateRequest,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    now = time.time()
    station = SupplierStation(
        user_id=current_supplier.id,
        station_name=body.stationName.strip(),
        station_address=body.stationAddress.strip() if body.stationAddress else None,
        station_city=body.stationCity.strip() if body.stationCity else None,
        station_pin_code=body.stationPinCode.strip() if body.stationPinCode else None,
        station_type=body.stationType.strip() if body.stationType else None,
        charger_count=body.chargerCount,
        charger_type=body.chargerType.strip() if body.chargerType else None,
        charger_capacity_kw=body.chargerCapacityKw,
        operating_hours=body.operatingHours.strip() if body.operatingHours else None,
        contact_person=body.contactPerson.strip() if body.contactPerson else None,
        station_phone=body.stationPhone.strip() if body.stationPhone else None,
        station_latitude=body.stationLatitude,
        station_longitude=body.stationLongitude,
        approval_status="pending",
        created_at=now,
        updated_at=now,
    )
    session.add(station)
    ensure_migration_marker(session, SUPPLIER_STATION_MIGRATION_KEY, current_supplier.id, now)
    session.commit()
    session.refresh(station)
    return {"station": _serialize_station(station)}


@router.get("/stations/{station_id}")
def get_station(
    station_id: int,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    station = _get_owned_station(session, current_supplier.id, station_id)
    return {"station": _serialize_station(station)}


@router.patch("/stations/{station_id}")
def update_station(
    station_id: int,
    body: StationUpdateRequest,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    station = _get_owned_station(session, current_supplier.id, station_id)
    payload = body.model_dump(exclude_unset=True)
    field_map = {
        "stationName": "station_name",
        "stationAddress": "station_address",
        "stationCity": "station_city",
        "stationPinCode": "station_pin_code",
        "stationType": "station_type",
        "chargerCount": "charger_count",
        "chargerType": "charger_type",
        "chargerCapacityKw": "charger_capacity_kw",
        "operatingHours": "operating_hours",
        "contactPerson": "contact_person",
        "stationPhone": "station_phone",
        "stationLatitude": "station_latitude",
        "stationLongitude": "station_longitude",
    }
    for api_key, attr in field_map.items():
        if api_key not in payload:
            continue
        val = payload[api_key]
        if isinstance(val, str):
            val = val.strip() or None
        setattr(station, attr, val)

    now = time.time()
    station.updated_at = now
    ensure_migration_marker(session, SUPPLIER_STATION_MIGRATION_KEY, current_supplier.id, now)
    session.commit()
    session.refresh(station)
    return {"station": _serialize_station(station)}


@router.delete("/stations/{station_id}")
def delete_station(
    station_id: int,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    station = _get_owned_station(session, current_supplier.id, station_id)
    session.delete(station)
    ensure_migration_marker(session, SUPPLIER_STATION_MIGRATION_KEY, current_supplier.id)
    session.commit()
    return {"deleted": True, "id": station_id}


@router.get("/bank-details")
def list_my_bank_details(
    response: Response,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    response.headers["Cache-Control"] = "no-store"
    rows = session.scalars(
        select(SupplierBankDetail)
        .where(SupplierBankDetail.user_id == current_supplier.id)
        .order_by(SupplierBankDetail.is_primary.desc(), SupplierBankDetail.id.asc())
    ).all()
    return {"bankDetails": [_serialize_bank_detail(row) for row in rows]}


@router.post("/bank-details", status_code=status.HTTP_201_CREATED)
def create_bank_detail(
    body: BankDetailCreateRequest,
    response: Response,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    response.headers["Cache-Control"] = "no-store"
    now = time.time()
    existing_count = session.scalars(
        select(SupplierBankDetail.id).where(SupplierBankDetail.user_id == current_supplier.id)
    ).all()
    try:
        records = build_supplier_bank_details(
            current_supplier.id,
            bank_accounts=[body.model_dump(exclude_none=False)],
            timestamp=now,
            default_first_primary=(len(existing_count) == 0),
        )
    except EncryptionConfigError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))

    record = records[0]
    if record.is_primary:
        session.execute(
            update(SupplierBankDetail)
            .where(SupplierBankDetail.user_id == current_supplier.id)
            .values(is_primary=False, updated_at=now)
        )
    session.add(record)
    session.commit()
    session.refresh(record)
    return {"bankDetail": _serialize_bank_detail(record)}


@router.get("/bank-details/{bank_id}")
def get_bank_detail(
    bank_id: int,
    response: Response,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    response.headers["Cache-Control"] = "no-store"
    bank = _get_owned_bank_detail(session, current_supplier.id, bank_id)
    return {"bankDetail": _serialize_bank_detail(bank)}


@router.patch("/bank-details/{bank_id}")
def update_bank_detail(
    bank_id: int,
    body: BankDetailUpdateRequest,
    response: Response,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    response.headers["Cache-Control"] = "no-store"
    bank = _get_owned_bank_detail(session, current_supplier.id, bank_id)
    payload = body.model_dump(exclude_unset=True)
    now = time.time()

    try:
        if "accountHolderName" in payload:
            name = clean_str(payload, "accountHolderName")
            if not name:
                raise ValueError("Account holder name cannot be empty.")
            bank.account_holder_name = name

        if "bankName" in payload:
            bank_name = clean_str(payload, "bankName")
            if not bank_name:
                raise ValueError("Bank name cannot be empty.")
            bank.bank_name = bank_name

        if "branchName" in payload:
            bank.branch_name = clean_str(payload, "branchName")

        if "accountType" in payload:
            acct_type = (clean_str(payload, "accountType") or "savings").lower()
            if acct_type not in ALLOWED_BANK_ACCOUNT_TYPES:
                raise ValueError("Invalid bank account type.")
            bank.account_type = acct_type

        if "ifscCode" in payload:
            ifsc = (clean_str(payload, "ifscCode") or "").upper()
            if not IFSC_RE.fullmatch(ifsc):
                raise ValueError("Invalid IFSC code format.")
            bank.ifsc_code = ifsc

        if "accountNumber" in payload:
            account_number = re.sub(r"[\s-]+", "", clean_str(payload, "accountNumber") or "")
            if not ACCOUNT_NUMBER_RE.fullmatch(account_number):
                raise ValueError("Account number must be 9 to 18 digits.")
            if "confirmAccountNumber" in payload and payload["confirmAccountNumber"] is not None:
                confirm = re.sub(r"[\s-]+", "", str(payload["confirmAccountNumber"]))
                if confirm != account_number:
                    raise ValueError("Account number and confirmation do not match.")
            bank.account_number_hmac = hmac_bank_field(account_number, "account_number")
            bank.account_number_encrypted = encrypt_bank_field(
                account_number, current_supplier.id, "account_number"
            )
            bank.account_number_last4 = account_number[-4:]

        if "panNumber" in payload:
            raw_pan = clean_str(payload, "panNumber")
            if raw_pan is None:
                bank.pan_number_encrypted = None
                bank.pan_number_hmac = None
                bank.pan_masked = None
            else:
                pan_number = raw_pan.upper()
                if not PAN_RE.fullmatch(pan_number):
                    raise ValueError("Invalid PAN number format.")
                bank.pan_number_hmac = hmac_bank_field(pan_number, "pan_number")
                bank.pan_number_encrypted = encrypt_bank_field(
                    pan_number, current_supplier.id, "pan_number"
                )
                bank.pan_masked = mask_pan(pan_number)

        if "gstNumber" in payload:
            raw_gst = clean_str(payload, "gstNumber")
            if raw_gst is None:
                bank.gst_number = None
            else:
                gst_number = raw_gst.upper()
                if not GST_RE.fullmatch(gst_number):
                    raise ValueError("Invalid GST number format.")
                bank.gst_number = gst_number

        if "upiId" in payload:
            bank.upi_id = clean_str(payload, "upiId")

        if payload.get("isPrimary") is True:
            session.execute(
                update(SupplierBankDetail)
                .where(
                    SupplierBankDetail.user_id == current_supplier.id,
                    SupplierBankDetail.id != bank.id,
                )
                .values(is_primary=False, updated_at=now)
            )
            bank.is_primary = True
        elif payload.get("isPrimary") is False:
            bank.is_primary = False
    except EncryptionConfigError as exc:
        session.rollback()
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))
    except ValueError as exc:
        session.rollback()
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))

    bank.updated_at = now
    session.commit()
    session.refresh(bank)
    return {"bankDetail": _serialize_bank_detail(bank)}


@router.delete("/bank-details/{bank_id}")
def delete_bank_detail(
    bank_id: int,
    current_supplier: User = Depends(require_supplier),
    session: Session = Depends(get_session),
):
    bank = _get_owned_bank_detail(session, current_supplier.id, bank_id)
    session.delete(bank)
    session.commit()
    return {"deleted": True, "id": bank_id}
