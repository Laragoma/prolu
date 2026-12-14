from contextlib import nullcontext
import hmac
import logging
import re
import secrets
import threading
import time
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import or_, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_auth_session
from app.core import config
from app.core.security import (
    EncryptionConfigError,
    create_token,
    hash_otp,
    hash_password,
    read_token,
    verify_password,
)
from app.db import (
    EV_VEHICLE_MIGRATION_KEY,
    SUPPLIER_STATION_MIGRATION_KEY,
    OtpCode,
    User,
    UserSession,
    ensure_migration_marker,
    get_session,
    is_account_deleted,
)
from app.services.otp_sender import send_otp
from app.services.profile_mapper import (
    build_ev_user_vehicles,
    build_profile_record,
    build_supplier_bank_details,
    build_supplier_stations,
    sanitize_profile_payload,
)
from app.services.supplier_status import supplier_approval

router = APIRouter(prefix="/auth", tags=["Auth"])
logger = logging.getLogger("uvicorn.error")

ContactType = Literal["mobile", "email"]

OTP_TTL = 5 * 60
RESEND_COOLDOWN = 60
MAX_ATTEMPTS = 5
ACCESS_TOKEN_MINUTES = 60 * 24 * 7
_SQLITE_OTP_LOCK = threading.Lock()
_SQLITE_SESSION_LOCK = threading.Lock()


def normalize(contact: str, contact_type: ContactType) -> str:
    if contact_type == "email":
        email = contact.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            raise HTTPException(422, "Please enter a valid email address.")
        return email

    digits = re.sub(r"\D", "", contact)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if not re.fullmatch(r"[6-9]\d{9}", digits):
        raise HTTPException(422, "Please enter a valid 10-digit mobile number.")
    return "+91" + digits


class OtpRequest(BaseModel):
    contact: str
    contactType: ContactType


class OtpVerifyRequest(OtpRequest):
    otp: str = Field(pattern=r"^\d{6}$")


class RegisterRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    verificationToken: str
    accountType: Literal["EV User", "Supplier", "Driver"]
    name: str = Field(min_length=3, max_length=100)
    email: str
    mobile: str
    password: str = Field(min_length=8, max_length=128)
    profile: dict[str, Any] = Field(default_factory=dict)
    vehicles: list[dict[str, Any]] | None = None
    stations: list[dict[str, Any]] | None = None
    bankAccounts: list[dict[str, Any]] | None = None


class PasswordResetRequest(BaseModel):
    resetToken: str
    password: str = Field(min_length=8, max_length=128)


class LoginDeviceInfo(BaseModel):
    model_config = ConfigDict(extra="ignore")

    installationId: str | None = Field(default=None, max_length=64)
    deviceName: str | None = Field(default=None, max_length=120)
    platform: str | None = Field(default=None, max_length=32)
    osVersion: str | None = Field(default=None, max_length=64)
    appVersion: str | None = Field(default=None, max_length=32)


class LoginRequest(BaseModel):
    identifier: str
    password: str = Field(max_length=128)
    deviceInfo: LoginDeviceInfo | None = None


def public_user(user: User) -> dict:
    return {
        "id": user.id,
        "accountType": user.account_type,
        "name": user.name,
        "email": user.email,
        "mobile": user.mobile,
    }


@router.post("/otp/send")
def otp_send(body: OtpRequest, session: Session = Depends(get_session)):
    contact = normalize(body.contact, body.contactType)
    column = User.email if body.contactType == "email" else User.mobile
    if session.scalar(select(User).where(column == contact)):
        raise HTTPException(409, "An account already exists for this contact. Please log in.")

    return issue_otp(session, contact, contact, body.contactType)


def _otp_dialect_lock(session: Session):
    bind = session.get_bind()
    if bind is not None and bind.dialect.name == "sqlite":
        return _SQLITE_OTP_LOCK
    return nullcontext()


def issue_otp(session: Session, key: str, contact: str, contact_type: ContactType) -> dict:
    with _otp_dialect_lock(session):
        now = time.time()
        record = session.scalar(
            select(OtpCode).where(OtpCode.contact == key).with_for_update()
        )
        if record and now - record.sent_at < RESEND_COOLDOWN:
            wait = int(RESEND_COOLDOWN - (now - record.sent_at)) + 1
            raise HTTPException(429, f"Please wait {wait} seconds before requesting another OTP.")

        code = f"{secrets.randbelow(1_000_000):06d}"
        try:
            delivery = send_otp(contact, contact_type, code)
        except Exception:
            logger.exception("OTP delivery failed")
            raise HTTPException(502, "Could not send the OTP. Please try again.")

        if config.settings.store_raw_otp and not config.settings.can_store_raw_otp:
            logger.warning(
                "STORE_RAW_OTP is enabled, but raw OTP storage is blocked without explicit approval for an isolated or configured development database."
            )
        raw_otp = code if config.settings.can_store_raw_otp else None

        if record is None:
            record = OtpCode(contact=key)
        record.otp = raw_otp
        record.code_hash = hash_otp(key, code)
        record.contact_type = contact_type
        record.is_verified = False
        record.sent_at = now
        record.expires_at = now + OTP_TTL
        record.verified_at = None
        record.attempts = 0
        session.add(record)
        try:
            session.commit()
        except IntegrityError:
            session.rollback()
            raise HTTPException(429, f"Please wait {RESEND_COOLDOWN} seconds before requesting another OTP.")
        return {"delivery": delivery}


@router.post("/otp/verify")
def otp_verify(body: OtpVerifyRequest, session: Session = Depends(get_session)):
    contact = normalize(body.contact, body.contactType)
    check_otp(session, contact, body.otp)
    # Long enough to fill in the registration forms.
    return {"verificationToken": create_token(contact, "register", 60)}


def check_otp(session: Session, key: str, otp: str) -> None:
    with _otp_dialect_lock(session):
        now = time.time()
        record = session.scalar(
            select(OtpCode).where(OtpCode.contact == key).with_for_update()
        )
        if not record:
            raise HTTPException(400, "OTP expired. Please request a new one.")
        if record.is_verified:
            raise HTTPException(400, "OTP has already been used. Please request a new one.")
        if now > record.expires_at:
            raise HTTPException(400, "OTP expired. Please request a new one.")
        if record.attempts >= MAX_ATTEMPTS:
            raise HTTPException(429, "Too many wrong attempts. Please request a new OTP.")

        expected_hash = hash_otp(key, otp)
        if not hmac.compare_digest(record.code_hash, expected_hash):
            record.attempts += 1
            session.commit()
            raise HTTPException(400, "Invalid OTP. Please enter the correct OTP.")

        result = session.execute(
            update(OtpCode)
            .where(
                OtpCode.contact == key,
                OtpCode.is_verified.is_(False),
                OtpCode.code_hash == expected_hash,
                OtpCode.expires_at >= now,
                OtpCode.attempts < MAX_ATTEMPTS,
            )
            .values(is_verified=True, verified_at=now)
        )
        session.commit()
        if result.rowcount != 1:
            raise HTTPException(400, "OTP has already been used. Please request a new one.")


@router.post("/register", status_code=201)
def register(body: RegisterRequest, session: Session = Depends(get_session)):
    verified = read_token(body.verificationToken, "register")
    if not verified:
        raise HTTPException(401, "Verification expired. Please verify your OTP again.")

    email = normalize(body.email, "email")
    mobile = normalize(body.mobile, "mobile")
    if verified not in (email, mobile):
        raise HTTPException(401, "The verified contact does not match your details.")
    if session.scalar(select(User).where(or_(User.email == email, User.mobile == mobile))):
        raise HTTPException(409, "An account with this email or mobile already exists.")

    sanitized_profile = sanitize_profile_payload(body.profile)
    now = time.time()
    user = User(
        account_type=body.accountType,
        name=body.name.strip(),
        email=email,
        mobile=mobile,
        password_hash=hash_password(body.password),
        verified_contact_type="email" if verified == email else "mobile",
        profile={},
        created_at=now,
    )
    session.add(user)
    try:
        session.flush()
        profile_record = build_profile_record(
            user.id, body.accountType, sanitized_profile, timestamp=now
        )
        session.add(profile_record)
        if body.accountType == "EV User":
            vehicle_records = build_ev_user_vehicles(
                user.id,
                profile=sanitized_profile,
                vehicles_payload=body.vehicles,
                timestamp=now,
            )
            if vehicle_records:
                session.add_all(vehicle_records)
            ensure_migration_marker(session, EV_VEHICLE_MIGRATION_KEY, user.id, now)
        elif body.accountType == "Supplier":
            station_records = build_supplier_stations(
                user.id,
                profile=sanitized_profile,
                stations_payload=body.stations,
                timestamp=now,
            )
            if station_records:
                session.add_all(station_records)

            bank_records = build_supplier_bank_details(
                user.id,
                bank_accounts=body.bankAccounts,
                profile=body.profile,
                timestamp=now,
            )
            if not bank_records:
                raise ValueError(
                    "At least one valid bank account is required for Supplier registration."
                )
            session.add_all(bank_records)
            ensure_migration_marker(session, SUPPLIER_STATION_MIGRATION_KEY, user.id, now)
        session.commit()
    except EncryptionConfigError as exc:
        session.rollback()
        raise HTTPException(503, str(exc))
    except ValueError as exc:
        session.rollback()
        raise HTTPException(422, str(exc))
    except IntegrityError:
        session.rollback()
        raise HTTPException(409, "An account with this email or mobile already exists.")
    result = {"user": public_user(user)}
    if user.account_type == "Supplier":
        # Lets the app send this supplier's documents right after registering.
        result["uploadToken"] = create_token(str(user.id), "upload", 60)
    return result


def _clean_device_text(value: str | None, max_len: int) -> str | None:
    if not value:
        return None
    cleaned = " ".join(value.strip().split())
    return cleaned[:max_len] if cleaned else None


def _normalize_device_info(device_info: LoginDeviceInfo | None) -> tuple[str, str, str, str | None, str | None]:
    raw_platform = _clean_device_text(device_info.platform if device_info else None, 32)
    platform_map = {"android": "Android", "ios": "iOS", "web": "Web"}
    platform = (
        platform_map.get(raw_platform.lower(), raw_platform) if raw_platform else "Unknown"
    )

    device_name = _clean_device_text(device_info.deviceName if device_info else None, 120)
    if not device_name:
        fallback_names = {
            "Android": "Android Device",
            "iOS": "iOS Device",
            "Web": "Web Browser",
        }
        device_name = fallback_names.get(platform, "Unknown Device")

    raw_install = (device_info.installationId or "").strip() if device_info else ""
    safe_install = re.sub(r"[^A-Za-z0-9_.:-]", "", raw_install)[:64]
    installation_id = safe_install if len(safe_install) >= 8 else f"sess-{secrets.token_hex(16)}"

    os_version = _clean_device_text(device_info.osVersion if device_info else None, 64)
    app_version = _clean_device_text(device_info.appVersion if device_info else None, 32)
    return installation_id, device_name, platform, os_version, app_version


def _create_login_session(
    session: Session, user_id: int, device_info: LoginDeviceInfo | None
) -> str:
    """Create one active session for (user_id, installation_id), revoking any prior active session."""
    installation_id, device_name, platform, os_version, app_version = _normalize_device_info(
        device_info
    )
    dialect = session.bind.dialect.name if session.bind is not None else ""
    lock = _SQLITE_SESSION_LOCK if dialect == "sqlite" else nullcontext()
    with lock:
        if dialect == "postgresql":
            session.scalar(select(User.id).where(User.id == user_id).with_for_update())

        now = time.time()
        expires_at = now + ACCESS_TOKEN_MINUTES * 60
        session_id = secrets.token_urlsafe(32)

        session.execute(
            update(UserSession)
            .where(
                UserSession.user_id == user_id,
                UserSession.installation_id == installation_id,
                UserSession.revoked_at.is_(None),
            )
            .values(revoked_at=now)
        )
        session.flush()

        session.add(
            UserSession(
                session_id=session_id,
                user_id=user_id,
                installation_id=installation_id,
                device_name=device_name,
                device_platform=platform,
                os_version=os_version,
                app_version=app_version,
                created_at=now,
                last_active_at=now,
                expires_at=expires_at,
                revoked_at=None,
            )
        )
        session.commit()
    return session_id


@router.post("/login")
def login(body: LoginRequest, session: Session = Depends(get_session)):
    invalid = HTTPException(401, "Incorrect email/mobile number or password.")
    contact_type: ContactType = "email" if "@" in body.identifier else "mobile"
    try:
        contact = normalize(body.identifier, contact_type)
    except HTTPException:
        raise invalid

    column = User.email if contact_type == "email" else User.mobile
    user = session.scalar(select(User).where(column == contact))
    if not user or not verify_password(body.password, user.password_hash):
        raise invalid
    if is_account_deleted(session, user.id):
        raise HTTPException(403, "This account has been deleted by an administrator.")

    session_id = _create_login_session(session, user.id, body.deviceInfo)
    token = create_token(
        str(user.id),
        "access",
        ACCESS_TOKEN_MINUTES,
        extra_claims={"sid": session_id},
    )
    result = public_user(user)
    if user.account_type == "Supplier":
        # Decides whether the app opens the dashboard or the status page.
        result["approvalStatus"] = supplier_approval(session, user)
    return {"accessToken": token, "user": result}


@router.post("/logout")
def logout(
    response: Response,
    auth_ctx: tuple[User, UserSession] = Depends(get_current_auth_session),
    session: Session = Depends(get_session),
):
    response.headers["Cache-Control"] = "no-store"
    _, user_session = auth_ctx
    session.execute(
        update(UserSession)
        .where(UserSession.id == user_session.id, UserSession.revoked_at.is_(None))
        .values(revoked_at=time.time())
    )
    session.commit()
    return {"ok": True}


NO_ACCOUNT = "No account found. Please create a new account."


def find_user(session: Session, contact: str, contact_type: ContactType) -> User:
    column = User.email if contact_type == "email" else User.mobile
    user = session.scalar(select(User).where(column == contact))
    if not user:
        raise HTTPException(404, NO_ACCOUNT)
    if is_account_deleted(session, user.id):
        raise HTTPException(403, "This account has been deleted by an administrator.")
    return user


def reset_subject(user: User) -> str:
    # Changes with the password, so a reset token works only once.
    return f"{user.id}:{user.password_hash[-16:]}"


@router.post("/password/otp/send")
def password_otp_send(body: OtpRequest, session: Session = Depends(get_session)):
    contact = normalize(body.contact, body.contactType)
    find_user(session, contact, body.contactType)
    return issue_otp(session, f"reset:{contact}", contact, body.contactType)


@router.post("/password/otp/verify")
def password_otp_verify(body: OtpVerifyRequest, session: Session = Depends(get_session)):
    contact = normalize(body.contact, body.contactType)
    user = find_user(session, contact, body.contactType)
    check_otp(session, f"reset:{contact}", body.otp)
    return {"resetToken": create_token(reset_subject(user), "reset", 10)}


@router.post("/password/reset")
def password_reset(body: PasswordResetRequest, session: Session = Depends(get_session)):
    expired = HTTPException(401, "Reset session expired. Please verify your OTP again.")
    subject = read_token(body.resetToken, "reset")
    if not subject:
        raise expired
    user = session.get(User, int(subject.split(":")[0]))
    if not user or reset_subject(user) != subject:
        raise expired
    if is_account_deleted(session, user.id):
        raise HTTPException(403, "This account has been deleted by an administrator.")
    user.password_hash = hash_password(body.password)
    session.execute(
        update(UserSession)
        .where(UserSession.user_id == user.id, UserSession.revoked_at.is_(None))
        .values(revoked_at=time.time())
    )
    session.commit()
    return {"ok": True}
