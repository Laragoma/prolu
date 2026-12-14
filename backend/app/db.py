from datetime import date, datetime
import time
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    LargeBinary,
    String,
    Text,
    UniqueConstraint,
    create_engine,
    false,
    func,
    select,
    text,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship

from app.core.config import settings

is_sqlite = settings.database_url.startswith("sqlite")
engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False, "timeout": 30} if is_sqlite else {},
)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    account_type: Mapped[str]
    name: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)
    mobile: Mapped[str] = mapped_column(unique=True)
    password_hash: Mapped[str]
    verified_contact_type: Mapped[str]
    profile: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)
    created_at: Mapped[float] = mapped_column(default=time.time)

    ev_user_profile: Mapped["EVUser | None"] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    ev_user_vehicles: Mapped[list["EVUserVehicle"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    ev_user_saved_addresses: Mapped[list["EVUserSavedAddress"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    supplier_profile: Mapped["Supplier | None"] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    supplier_stations: Mapped[list["SupplierStation"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    supplier_bank_details: Mapped[list["SupplierBankDetail"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    sessions: Mapped[list["UserSession"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )


class EVUser(Base):
    """Dedicated registration profile table for EV User accounts."""

    __tablename__ = "ev_users"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True
    )
    date_of_birth: Mapped[date | None] = mapped_column(Date, nullable=True, default=None)
    gender: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    vehicle_type: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    vehicle_model: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    connector_type: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    charging_preference: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    permanent_address: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    current_address: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    pin_code: Mapped[str | None] = mapped_column(String(6), nullable=True, default=None)
    accepted_terms: Mapped[bool | None] = mapped_column(Boolean, nullable=True, default=None)
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    updated_at: Mapped[float] = mapped_column(Float, default=time.time, onupdate=time.time)

    user: Mapped["User"] = relationship(back_populates="ev_user_profile")


class EVUserVehicle(Base):
    """EV vehicle details owned by an EV User (supports multiple vehicles per user)."""

    __tablename__ = "ev_user_vehicles"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    vehicle_type: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    vehicle_brand: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    vehicle_model: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    registration_number: Mapped[str | None] = mapped_column(
        String(32), nullable=True, default=None, index=True
    )
    ev_type: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    battery_capacity_kwh: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    connector_type: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    charging_preference: Mapped[str | None] = mapped_column(
        String(32), nullable=True, default=None
    )
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false())
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    updated_at: Mapped[float] = mapped_column(Float, default=time.time, onupdate=time.time)

    user: Mapped["User"] = relationship(back_populates="ev_user_vehicles")


class EVUserSavedAddress(Base):
    """Saved delivery/shop addresses owned by an EV User (separate from registration addresses)."""

    __tablename__ = "ev_user_saved_addresses"
    __table_args__ = (
        Index(
            "ix_ev_user_saved_addresses_single_default",
            "user_id",
            unique=True,
            sqlite_where=text("is_default = 1"),
            postgresql_where=text("is_default IS TRUE"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(100))
    phone: Mapped[str] = mapped_column(String(16))
    address: Mapped[str] = mapped_column(Text)
    city: Mapped[str] = mapped_column(String(100))
    pincode: Mapped[str] = mapped_column(String(6))
    label: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false())
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    updated_at: Mapped[float] = mapped_column(Float, default=time.time, onupdate=time.time)

    user: Mapped["User"] = relationship(back_populates="ev_user_saved_addresses")


class Supplier(Base):
    """Dedicated registration profile table for Supplier accounts."""

    __tablename__ = "suppliers"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True
    )
    date_of_birth: Mapped[date | None] = mapped_column(Date, nullable=True, default=None)
    gender: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    permanent_address: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    current_address: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    pin_code: Mapped[str | None] = mapped_column(String(6), nullable=True, default=None)
    accepted_terms: Mapped[bool | None] = mapped_column(Boolean, nullable=True, default=None)
    accepted_payment_methods: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    approval_status: Mapped[str] = mapped_column(
        String(20), default="pending", server_default="pending"
    )
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    updated_at: Mapped[float] = mapped_column(Float, default=time.time, onupdate=time.time)

    user: Mapped["User"] = relationship(back_populates="supplier_profile")


class SupplierStation(Base):
    """Charging station details owned by a Supplier user (supports multiple stations per user)."""

    __tablename__ = "supplier_stations"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    station_name: Mapped[str | None] = mapped_column(String(150), nullable=True, default=None)
    station_address: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    station_city: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    station_pin_code: Mapped[str | None] = mapped_column(String(6), nullable=True, default=None)
    station_type: Mapped[str | None] = mapped_column(String(20), nullable=True, default=None)
    charger_count: Mapped[int | None] = mapped_column(Integer, nullable=True, default=None)
    charger_type: Mapped[str | None] = mapped_column(String(16), nullable=True, default=None)
    charger_capacity_kw: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    operating_hours: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    contact_person: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    station_phone: Mapped[str | None] = mapped_column(String(16), nullable=True, default=None)
    station_latitude: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    station_longitude: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    approval_status: Mapped[str] = mapped_column(
        String(20), default="pending", server_default="pending"
    )
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    updated_at: Mapped[float] = mapped_column(Float, default=time.time, onupdate=time.time)

    user: Mapped["User"] = relationship(back_populates="supplier_stations")


class SupplierBankDetail(Base):
    """Encrypted bank and KYC payout details owned by a Supplier user (supports multiple accounts)."""

    __tablename__ = "supplier_bank_details"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    account_holder_name: Mapped[str] = mapped_column(String(150))
    bank_name: Mapped[str] = mapped_column(String(150))
    branch_name: Mapped[str | None] = mapped_column(String(150), nullable=True, default=None)
    account_type: Mapped[str] = mapped_column(
        String(32), default="savings", server_default="savings"
    )
    ifsc_code: Mapped[str] = mapped_column(String(11))
    account_number_encrypted: Mapped[str] = mapped_column(Text)
    account_number_hmac: Mapped[str] = mapped_column(String(64), index=True)
    account_number_last4: Mapped[str] = mapped_column(String(4))
    pan_number_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    pan_number_hmac: Mapped[str | None] = mapped_column(
        String(64), nullable=True, default=None, index=True
    )
    pan_masked: Mapped[str | None] = mapped_column(String(10), nullable=True, default=None)
    gst_number: Mapped[str | None] = mapped_column(String(15), nullable=True, default=None)
    upi_id: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false())
    verification_status: Mapped[str] = mapped_column(
        String(20), default="pending", server_default="pending"
    )
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    updated_at: Mapped[float] = mapped_column(Float, default=time.time, onupdate=time.time)

    user: Mapped["User"] = relationship(back_populates="supplier_bank_details")


class Driver(Base):
    """Dedicated registration profile table for Driver accounts."""

    __tablename__ = "drivers"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True
    )
    date_of_birth: Mapped[date | None] = mapped_column(Date, nullable=True, default=None)
    gender: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    permanent_address: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    current_address: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True, default=None)
    pin_code: Mapped[str | None] = mapped_column(String(6), nullable=True, default=None)
    driving_license_number: Mapped[str | None] = mapped_column(
        String(32), unique=True, nullable=True, default=None
    )
    license_expiry_date: Mapped[date | None] = mapped_column(Date, nullable=True, default=None)
    emergency_contact_name: Mapped[str | None] = mapped_column(
        String(100), nullable=True, default=None
    )
    emergency_contact_mobile: Mapped[str | None] = mapped_column(
        String(16), nullable=True, default=None
    )
    driver_code: Mapped[str | None] = mapped_column(
        String(20), unique=True, nullable=True, default=None
    )
    accepted_terms: Mapped[bool | None] = mapped_column(Boolean, nullable=True, default=None)
    approval_status: Mapped[str] = mapped_column(
        String(20), default="pending", server_default="pending"
    )
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    updated_at: Mapped[float] = mapped_column(Float, default=time.time, onupdate=time.time)


class ChargingStation(Base):
    """A station a supplier manages in the app. Only approved suppliers can add them."""

    __tablename__ = "charging_stations"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(150))
    location: Mapped[str] = mapped_column(Text)
    contact: Mapped[str] = mapped_column(String(20))
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    charger_type: Mapped[str] = mapped_column(String(8))
    capacity_kw: Mapped[float] = mapped_column(Float)
    total_chargers: Mapped[int] = mapped_column(Integer)
    available_chargers: Mapped[int] = mapped_column(Integer, default=0)
    price_per_unit: Mapped[float] = mapped_column(Float, default=0)
    operating_hours: Mapped[str] = mapped_column(String(100), default="24/7")
    status: Mapped[str] = mapped_column(String(16), default="Active")
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    updated_at: Mapped[float] = mapped_column(Float, default=time.time)


class StationReview(Base):
    """A rating and comment an EV user left on a station. The station's supplier can reply once."""

    __tablename__ = "station_reviews"
    __table_args__ = (UniqueConstraint("station_id", "user_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    station_id: Mapped[int] = mapped_column(
        ForeignKey("charging_stations.id", ondelete="CASCADE"), index=True
    )
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    rating: Mapped[int] = mapped_column(Integer)
    comment: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    supplier_reply: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    replied_at: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


class UserDocument(Base):
    """Files uploaded at registration (one per kind per user)."""

    __tablename__ = "user_documents"
    __table_args__ = (UniqueConstraint("user_id", "kind"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    kind: Mapped[str] = mapped_column(String(32))
    filename: Mapped[str] = mapped_column(String(200))
    content_type: Mapped[str] = mapped_column(String(100))
    size_bytes: Mapped[int] = mapped_column(Integer)
    content: Mapped[bytes] = mapped_column(LargeBinary)
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


class DeletedAccount:
    """Columns recorded when the admin deletes an account. The users row is kept."""

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, unique=True, index=True)
    name: Mapped[str] = mapped_column(String)
    email: Mapped[str] = mapped_column(String)
    mobile: Mapped[str] = mapped_column(String)
    deleted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AdminDeletedSupplier(DeletedAccount, Base):
    __tablename__ = "admin_del_supp"


class AdminDeletedUser(DeletedAccount, Base):
    __tablename__ = "admin_del_user"


class OtpCode(Base):
    """One active code per contact (or reset:<contact>). Stores keyed hash and verification metadata."""

    __tablename__ = "otp_codes"

    contact: Mapped[str] = mapped_column(String, primary_key=True)
    otp: Mapped[str | None] = mapped_column(String(6), nullable=True, default=None)
    code_hash: Mapped[str] = mapped_column(String)
    contact_type: Mapped[str] = mapped_column(String)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false())
    sent_at: Mapped[float]
    expires_at: Mapped[float]
    verified_at: Mapped[float | None] = mapped_column(nullable=True, default=None)
    attempts: Mapped[int] = mapped_column(default=0, server_default="0")


class UserSession(Base):
    """Server-side active login sessions bound to JWT session IDs (never raw JWTs)."""

    __tablename__ = "user_sessions"
    __table_args__ = (
        Index(
            "ix_user_sessions_active_install",
            "user_id",
            "installation_id",
            unique=True,
            sqlite_where=text("revoked_at IS NULL"),
            postgresql_where=text("revoked_at IS NULL"),
        ),
        Index("ix_user_sessions_user_active", "user_id", "revoked_at", "expires_at"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    installation_id: Mapped[str] = mapped_column(String(64))
    device_name: Mapped[str] = mapped_column(String(120))
    device_platform: Mapped[str] = mapped_column(String(32))
    os_version: Mapped[str | None] = mapped_column(String(64), nullable=True, default=None)
    app_version: Mapped[str | None] = mapped_column(String(32), nullable=True, default=None)
    created_at: Mapped[float] = mapped_column(Float, default=time.time)
    last_active_at: Mapped[float] = mapped_column(Float, default=time.time)
    expires_at: Mapped[float] = mapped_column(Float)
    revoked_at: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)

    user: Mapped["User"] = relationship(back_populates="sessions")


SUPPLIER_STATION_MIGRATION_KEY = "supplier_stations_003"
EV_VEHICLE_MIGRATION_KEY = "ev_user_vehicles_004"
SUPPLIER_LEGACY_STATION_COLUMNS = (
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
)


class DataMigrationMarker(Base):
    """Persistent per-user completion markers for split-table backfills."""

    __tablename__ = "data_migration_markers"
    __table_args__ = (UniqueConstraint("migration_key", "user_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    migration_key: Mapped[str] = mapped_column(String(64), index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    status: Mapped[str] = mapped_column(
        String(32), default="completed", server_default="completed"
    )
    completed_at: Mapped[float] = mapped_column(Float, default=time.time)


def ensure_migration_marker(
    session: Session,
    migration_key: str,
    user_id: int,
    completed_at: float | None = None,
) -> None:
    """Record a completion marker idempotently for (migration_key, user_id)."""
    existing = session.scalar(
        select(DataMigrationMarker).where(
            DataMigrationMarker.migration_key == migration_key,
            DataMigrationMarker.user_id == user_id,
        )
    )
    ts = completed_at if completed_at is not None else time.time()
    if existing is None:
        session.add(
            DataMigrationMarker(
                migration_key=migration_key,
                user_id=user_id,
                status="completed",
                completed_at=ts,
            )
        )
    elif existing.status != "completed":
        existing.status = "completed"
        existing.completed_at = ts


def is_account_deleted(session: Session, user_id: int) -> bool:
    """Return True if the account has been soft-deleted by an administrator."""
    return (
        session.scalar(
            select(AdminDeletedSupplier.id).where(AdminDeletedSupplier.user_id == user_id)
        )
        is not None
        or session.scalar(
            select(AdminDeletedUser.id).where(AdminDeletedUser.user_id == user_id)
        )
        is not None
    )


def get_session():
    with Session(engine) as session:
        yield session
