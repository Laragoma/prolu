"""Shared mapping and sanitization helpers for dedicated profile tables."""

from __future__ import annotations

from datetime import date, datetime
import math
import re
import time
from typing import Any

from app.core.security import encrypt_bank_field, hmac_bank_field, mask_pan
from app.db import (
    Driver,
    EVUser,
    EVUserVehicle,
    Supplier,
    SupplierBankDetail,
    SupplierStation,
)

SENSITIVE_OR_LOCAL_DOC_KEYS = frozenset(
    {
        "bankaccounts",
        "bankname",
        "accountnumber",
        "confirmaccountnumber",
        "accountholdername",
        "branchname",
        "ifsccode",
        "pannumber",
        "gstnumber",
        "upiid",
        "pandocument",
        "aadhaardocument",
        "driverlicensedocument",
        "licenseimage",
        "licenseimagename",
        "stationlicenseuri",
        "stationlicensename",
        "stationlicensesize",
        "stationlicensemimetype",
        "profilephoto",
        "password",
        "confirmpassword",
    }
)

LOCAL_URI_PREFIXES = ("file://", "content://", "ph://", "assets-library://", "data:")


def _is_local_uri(value: Any) -> bool:
    if not isinstance(value, str):
        return False
    lowered = value.strip().lower()
    return lowered.startswith(LOCAL_URI_PREFIXES)


def sanitize_profile_payload(profile: dict[str, Any] | None) -> dict[str, Any]:
    """Remove plaintext bank details, PAN fields, credentials, and local document URIs."""
    if not isinstance(profile, dict):
        return {}
    sanitized: dict[str, Any] = {}
    for key, val in profile.items():
        if str(key).strip().lower() in SENSITIVE_OR_LOCAL_DOC_KEYS:
            continue
        if _is_local_uri(val):
            continue
        if isinstance(val, dict):
            nested = sanitize_profile_payload(val)
            if nested:
                sanitized[key] = nested
        elif isinstance(val, list):
            cleaned_items = [
                sanitize_profile_payload(item) if isinstance(item, dict) else item
                for item in val
                if not _is_local_uri(item)
            ]
            sanitized[key] = cleaned_items
        else:
            sanitized[key] = val
    return sanitized


def _first_present(profile: dict[str, Any], keys: tuple[str, ...]) -> Any:
    for key in keys:
        if key in profile and profile[key] is not None:
            return profile[key]
    return None


def clean_str(profile: dict[str, Any], *keys: str) -> str | None:
    value = _first_present(profile, keys)
    if value is None or isinstance(value, (dict, list, bool)):
        return None
    text = str(value).strip()
    return text if text else None


def parse_date(profile: dict[str, Any], *keys: str) -> date | None:
    value = _first_present(profile, keys)
    if value is None:
        return None
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    if not isinstance(value, str):
        return None
    text = value.strip()
    if not text:
        return None
    for fmt in ("%Y-%m-%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(text, fmt).date()
        except ValueError:
            continue
    return None


def parse_int(profile: dict[str, Any], *keys: str) -> int | None:
    value = _first_present(profile, keys)
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value
    if isinstance(value, str):
        text = value.strip()
        if not text:
            return None
        try:
            return int(text)
        except ValueError:
            return None
    return None


def parse_float(profile: dict[str, Any], *keys: str) -> float | None:
    value = _first_present(profile, keys)
    if value is None or isinstance(value, bool):
        return None
    try:
        parsed = float(value) if not isinstance(value, str) or value.strip() else None
    except ValueError:
        return None
    if parsed is None or not math.isfinite(parsed):
        return None
    return parsed


def parse_bool(profile: dict[str, Any], *keys: str) -> bool | None:
    value = _first_present(profile, keys)
    if value is None:
        return None
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        lowered = value.strip().lower()
        if lowered == "true":
            return True
        if lowered == "false":
            return False
    return None


def clean_payment_methods(profile: dict[str, Any]) -> str | None:
    value = _first_present(profile, ("paymentMethods", "acceptedPaymentMethods"))
    if value is None:
        return None
    if isinstance(value, list):
        items = [str(item).strip() for item in value if str(item).strip()]
        return ", ".join(items) if items else None
    if isinstance(value, str):
        text = value.strip()
        return text if text else None
    return None


def _build_ev_user(
    user_id: int,
    p: dict[str, Any],
    ts: float,
    *,
    include_legacy_vehicle: bool = False,
) -> EVUser:
    kwargs: dict[str, Any] = {
        "user_id": user_id,
        "date_of_birth": parse_date(p, "dateOfBirth", "dob"),
        "gender": clean_str(p, "gender"),
        "permanent_address": clean_str(p, "permanentAddress", "address"),
        "current_address": clean_str(p, "currentAddress"),
        "city": clean_str(p, "city"),
        "pin_code": clean_str(p, "pinCode"),
        "accepted_terms": parse_bool(p, "acceptedTerms", "termsAccepted"),
        "created_at": ts,
        "updated_at": ts,
    }
    if include_legacy_vehicle:
        kwargs.update(
            vehicle_type=clean_str(p, "vehicleType"),
            vehicle_model=clean_str(p, "vehicleModel"),
            connector_type=clean_str(p, "connectorType"),
            charging_preference=clean_str(p, "chargingPreference"),
        )
    return EVUser(**kwargs)


def _build_supplier(
    user_id: int,
    p: dict[str, Any],
    ts: float,
) -> Supplier:
    return Supplier(
        user_id=user_id,
        date_of_birth=parse_date(p, "dateOfBirth", "dob"),
        gender=clean_str(p, "gender"),
        permanent_address=clean_str(p, "permanentAddress", "address"),
        current_address=clean_str(p, "currentAddress"),
        city=clean_str(p, "city"),
        pin_code=clean_str(p, "pinCode"),
        accepted_terms=parse_bool(p, "acceptedTerms", "termsAccepted"),
        accepted_payment_methods=clean_payment_methods(p),
        approval_status="pending",
        created_at=ts,
        updated_at=ts,
    )


def _build_driver(user_id: int, p: dict[str, Any], ts: float) -> Driver:
    license_num = clean_str(p, "licenseNumber", "drivingLicenseNumber", "license")
    return Driver(
        user_id=user_id,
        date_of_birth=parse_date(p, "dateOfBirth", "dob"),
        gender=clean_str(p, "gender"),
        permanent_address=clean_str(p, "permanentAddress", "address"),
        current_address=clean_str(p, "currentAddress"),
        city=clean_str(p, "city"),
        pin_code=clean_str(p, "pinCode"),
        driving_license_number=license_num.upper() if license_num else None,
        license_expiry_date=parse_date(p, "licenseExpiry", "licenseExpiryDate"),
        emergency_contact_name=clean_str(p, "emergencyName", "emergencyContactName"),
        emergency_contact_mobile=clean_str(p, "emergencyMobile", "emergencyContactMobile"),
        driver_code=clean_str(p, "driverId", "driverCode"),
        accepted_terms=parse_bool(p, "acceptedTerms", "termsAccepted"),
        approval_status="pending",
        created_at=ts,
        updated_at=ts,
    )


PROFILE_BUILDERS = {
    "EV User": _build_ev_user,
    "Supplier": _build_supplier,
    "Driver": _build_driver,
}


def build_profile_record(
    user_id: int,
    account_type: str,
    profile: dict[str, Any] | None,
    timestamp: float | None = None,
    *,
    include_legacy_vehicle: bool = False,
) -> EVUser | Supplier | Driver:
    """Build the dedicated profile model for the given accountType without fabricating missing fields."""
    ts = timestamp if timestamp is not None else time.time()
    p = profile if isinstance(profile, dict) else {}
    if account_type == "EV User":
        return _build_ev_user(user_id, p, ts, include_legacy_vehicle=include_legacy_vehicle)
    if account_type == "Supplier":
        return _build_supplier(user_id, p, ts)
    builder = PROFILE_BUILDERS.get(account_type)
    if builder is None:
        raise ValueError(f"Unsupported accountType: {account_type}")
    return builder(user_id, p, ts)


STATION_FIELDS = (
    "stationName",
    "station_name",
    "stationAddress",
    "station_address",
    "stationCity",
    "station_city",
    "stationPinCode",
    "station_pin_code",
    "stationType",
    "station_type",
    "chargerCount",
    "charger_count",
    "chargerType",
    "charger_type",
    "chargerCapacity",
    "chargerCapacityKw",
    "charger_capacity_kw",
    "operatingHours",
    "operating_hours",
    "contactPerson",
    "contact_person",
    "stationPhone",
    "station_phone",
    "stationLatitude",
    "station_latitude",
    "latitude",
    "stationLongitude",
    "station_longitude",
    "longitude",
)

IFSC_RE = re.compile(r"^[A-Z]{4}0[A-Z0-9]{6}$")
ACCOUNT_NUMBER_RE = re.compile(r"^[0-9]{9,18}$")
PAN_RE = re.compile(r"^[A-Z]{5}[0-9]{4}[A-Z]$")
GST_RE = re.compile(r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$")
ALLOWED_BANK_ACCOUNT_TYPES = frozenset({"savings", "current", "od", "overdraft", "cash_credit"})


def parse_coordinate(
    item: dict[str, Any],
    *keys: str,
    min_value: float,
    max_value: float,
    label: str,
) -> float | None:
    value = _first_present(item, keys)
    if value is None or isinstance(value, bool):
        if isinstance(value, bool):
            raise ValueError(f"{label} must be a valid number.")
        return None
    if isinstance(value, str) and not value.strip():
        return None
    try:
        parsed = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"{label} must be a valid number.")
    if not math.isfinite(parsed) or parsed < min_value or parsed > max_value:
        raise ValueError(f"{label} must be between {min_value:g} and {max_value:g}.")
    return parsed


def _station_item_to_model(user_id: int, item: dict[str, Any], ts: float) -> SupplierStation | None:
    station = SupplierStation(
        user_id=user_id,
        station_name=clean_str(item, "stationName", "station_name"),
        station_address=clean_str(item, "stationAddress", "station_address"),
        station_city=clean_str(item, "stationCity", "station_city"),
        station_pin_code=clean_str(item, "stationPinCode", "station_pin_code"),
        station_type=clean_str(item, "stationType", "station_type"),
        charger_count=parse_int(item, "chargerCount", "charger_count"),
        charger_type=clean_str(item, "chargerType", "charger_type"),
        charger_capacity_kw=parse_float(
            item, "chargerCapacity", "chargerCapacityKw", "charger_capacity_kw"
        ),
        operating_hours=clean_str(item, "operatingHours", "operating_hours"),
        contact_person=clean_str(item, "contactPerson", "contact_person"),
        station_phone=clean_str(item, "stationPhone", "station_phone"),
        station_latitude=parse_coordinate(
            item,
            "stationLatitude",
            "station_latitude",
            "latitude",
            min_value=-90.0,
            max_value=90.0,
            label="Station latitude",
        ),
        station_longitude=parse_coordinate(
            item,
            "stationLongitude",
            "station_longitude",
            "longitude",
            min_value=-180.0,
            max_value=180.0,
            label="Station longitude",
        ),
        approval_status="pending",
        created_at=ts,
        updated_at=ts,
    )
    has_any_data = any(
        getattr(station, attr) is not None
        for attr in (
            "station_name",
            "station_address",
            "station_city",
            "station_pin_code",
            "station_type",
            "charger_count",
            "charger_type",
            "charger_capacity_kw",
            "operating_hours",
            "contact_person",
            "station_phone",
            "station_latitude",
            "station_longitude",
        )
    )
    return station if has_any_data else None


def build_supplier_stations(
    user_id: int,
    profile: dict[str, Any] | None = None,
    stations_payload: list[dict[str, Any]] | None = None,
    timestamp: float | None = None,
) -> list[SupplierStation]:
    """Build one or more SupplierStation rows from structured stations list or flat profile fields."""
    ts = timestamp if timestamp is not None else time.time()
    p = profile if isinstance(profile, dict) else {}

    raw_items: list[dict[str, Any]] = []
    if stations_payload:
        raw_items = [item for item in stations_payload if isinstance(item, dict)]
    elif isinstance(p.get("stations"), list) and p.get("stations"):
        raw_items = [item for item in p["stations"] if isinstance(item, dict)]
    elif any(clean_str(p, key) is not None or p.get(key) is not None for key in STATION_FIELDS):
        raw_items = [p]

    stations: list[SupplierStation] = []
    for item in raw_items:
        model = _station_item_to_model(user_id, item, ts)
        if model is not None:
            stations.append(model)
    return stations


def build_supplier_bank_details(
    user_id: int,
    bank_accounts: list[dict[str, Any]] | None = None,
    profile: dict[str, Any] | None = None,
    timestamp: float | None = None,
    default_first_primary: bool = True,
) -> list[SupplierBankDetail]:
    """Validate and encrypt one or more bank account entries for a Supplier."""
    ts = timestamp if timestamp is not None else time.time()
    p = profile if isinstance(profile, dict) else {}

    raw_items: list[dict[str, Any]] = []
    if bank_accounts is not None:
        raw_items = [item for item in bank_accounts if isinstance(item, dict)]
    elif isinstance(p.get("bankAccounts"), list) and p.get("bankAccounts"):
        raw_items = [item for item in p["bankAccounts"] if isinstance(item, dict)]
    elif any(
        clean_str(p, key) is not None
        for key in (
            "accountNumber",
            "account_number",
            "ifscCode",
            "ifsc_code",
            "bankName",
            "bank_name",
            "accountHolderName",
            "account_holder_name",
            "panNumber",
            "pan_number",
        )
    ):
        raw_items = [p]

    if not raw_items:
        return []

    records: list[SupplierBankDetail] = []
    for idx, item in enumerate(raw_items):
        account_holder_name = clean_str(item, "accountHolderName", "account_holder_name")
        if not account_holder_name:
            raise ValueError("Account holder name is required.")

        bank_name = clean_str(item, "bankName", "bank_name")
        if not bank_name:
            raise ValueError("Bank name is required.")

        branch_name = clean_str(item, "branchName", "branch_name")
        account_type_raw = clean_str(item, "accountType", "account_type")
        account_type = account_type_raw.lower() if account_type_raw else "savings"
        if account_type not in ALLOWED_BANK_ACCOUNT_TYPES:
            raise ValueError("Invalid bank account type.")

        raw_ifsc = clean_str(item, "ifscCode", "ifsc_code")
        ifsc_code = raw_ifsc.upper() if raw_ifsc else ""
        if not IFSC_RE.fullmatch(ifsc_code):
            raise ValueError("Invalid IFSC code format.")

        raw_account = clean_str(item, "accountNumber", "account_number")
        account_number = re.sub(r"[\s-]+", "", raw_account or "")
        if not ACCOUNT_NUMBER_RE.fullmatch(account_number):
            raise ValueError("Account number must be 9 to 18 digits.")

        confirm_account = clean_str(item, "confirmAccountNumber", "confirm_account_number")
        if confirm_account is not None:
            normalized_confirm = re.sub(r"[\s-]+", "", confirm_account)
            if normalized_confirm != account_number:
                raise ValueError("Account number and confirmation do not match.")

        raw_pan = clean_str(item, "panNumber", "pan_number")
        pan_encrypted: str | None = None
        pan_hmac: str | None = None
        pan_masked_val: str | None = None
        if raw_pan is not None:
            pan_number = raw_pan.upper()
            if not PAN_RE.fullmatch(pan_number):
                raise ValueError("Invalid PAN number format.")
            pan_hmac = hmac_bank_field(pan_number, "pan_number")
            pan_encrypted = encrypt_bank_field(pan_number, user_id, "pan_number")
            pan_masked_val = mask_pan(pan_number)

        raw_gst = clean_str(item, "gstNumber", "gst_number")
        gst_number: str | None = None
        if raw_gst is not None:
            gst_number = raw_gst.upper()
            if not GST_RE.fullmatch(gst_number):
                raise ValueError("Invalid GST number format.")

        upi_id = clean_str(item, "upiId", "upi_id")
        is_primary_val = parse_bool(item, "isPrimary", "is_primary")
        if is_primary_val is None:
            is_primary = default_first_primary and idx == 0
        else:
            is_primary = is_primary_val

        account_hmac = hmac_bank_field(account_number, "account_number")
        account_encrypted = encrypt_bank_field(account_number, user_id, "account_number")

        records.append(
            SupplierBankDetail(
                user_id=user_id,
                account_holder_name=account_holder_name,
                bank_name=bank_name,
                branch_name=branch_name,
                account_type=account_type,
                ifsc_code=ifsc_code,
                account_number_encrypted=account_encrypted,
                account_number_hmac=account_hmac,
                account_number_last4=account_number[-4:],
                pan_number_encrypted=pan_encrypted,
                pan_number_hmac=pan_hmac,
                pan_masked=pan_masked_val,
                gst_number=gst_number,
                upi_id=upi_id,
                is_primary=is_primary,
                verification_status="pending",
                created_at=ts,
                updated_at=ts,
            )
        )

    return records


VEHICLE_FIELDS = (
    "vehicleType",
    "vehicle_type",
    "vehicleBrand",
    "vehicle_brand",
    "brand",
    "vehicleModel",
    "vehicle_model",
    "model",
    "registrationNumber",
    "registration_number",
    "registration",
    "evType",
    "ev_type",
    "powertrainType",
    "batteryCapacity",
    "batteryCapacityKwh",
    "battery_capacity_kwh",
    "connectorType",
    "connector_type",
    "chargingPreference",
    "charging_preference",
)


def _parse_battery_capacity(item: dict[str, Any]) -> float | None:
    raw = _first_present(item, ("batteryCapacityKwh", "batteryCapacity", "battery_capacity_kwh"))
    if raw is None or isinstance(raw, bool):
        return None
    if isinstance(raw, str) and not raw.strip():
        return None
    try:
        parsed = float(raw)
    except (TypeError, ValueError):
        raise ValueError("Battery capacity must be a positive number.")
    if not math.isfinite(parsed) or parsed <= 0:
        raise ValueError("Battery capacity must be a positive number.")
    return parsed


def _vehicle_item_to_model(
    user_id: int,
    item: dict[str, Any],
    ts: float,
    is_primary: bool,
) -> EVUserVehicle | None:
    reg_num = clean_str(item, "registrationNumber", "registration_number", "registration")
    vehicle = EVUserVehicle(
        user_id=user_id,
        vehicle_type=clean_str(item, "vehicleType", "vehicle_type"),
        vehicle_brand=clean_str(item, "vehicleBrand", "vehicle_brand", "brand"),
        vehicle_model=clean_str(item, "vehicleModel", "vehicle_model", "model"),
        registration_number=reg_num.upper() if reg_num else None,
        ev_type=clean_str(item, "evType", "ev_type", "powertrainType"),
        battery_capacity_kwh=_parse_battery_capacity(item),
        connector_type=clean_str(item, "connectorType", "connector_type"),
        charging_preference=clean_str(item, "chargingPreference", "charging_preference"),
        is_primary=is_primary,
        created_at=ts,
        updated_at=ts,
    )
    has_any_data = any(
        getattr(vehicle, attr) is not None
        for attr in (
            "vehicle_type",
            "vehicle_brand",
            "vehicle_model",
            "registration_number",
            "ev_type",
            "battery_capacity_kwh",
            "connector_type",
            "charging_preference",
        )
    )
    return vehicle if has_any_data else None


def build_ev_user_vehicles(
    user_id: int,
    profile: dict[str, Any] | None = None,
    vehicles_payload: list[dict[str, Any]] | None = None,
    timestamp: float | None = None,
    default_first_primary: bool = True,
) -> list[EVUserVehicle]:
    """Build one or more EVUserVehicle rows from structured vehicles list or flat profile fields."""
    ts = timestamp if timestamp is not None else time.time()
    p = profile if isinstance(profile, dict) else {}

    raw_items: list[dict[str, Any]] = []
    if vehicles_payload:
        raw_items = [item for item in vehicles_payload if isinstance(item, dict)]
    elif isinstance(p.get("vehicles"), list) and p.get("vehicles"):
        raw_items = [item for item in p["vehicles"] if isinstance(item, dict)]
    elif any(clean_str(p, key) is not None or p.get(key) is not None for key in VEHICLE_FIELDS):
        raw_items = [p]

    vehicles: list[EVUserVehicle] = []
    explicit_primary_indices: list[int] = []
    for item in raw_items:
        explicit_primary = parse_bool(item, "isPrimary", "is_primary")
        model = _vehicle_item_to_model(user_id, item, ts, bool(explicit_primary))
        if model is not None:
            if explicit_primary is True:
                explicit_primary_indices.append(len(vehicles))
            vehicles.append(model)

    if vehicles:
        if explicit_primary_indices:
            chosen = explicit_primary_indices[-1]
            for idx, v in enumerate(vehicles):
                v.is_primary = idx == chosen
        elif default_first_primary:
            vehicles[0].is_primary = True

    return vehicles
