"""Safe, non-destructive, repeatable database migration script for EVConnect.

1. Updates otp_codes non-destructively (preserving existing records).
2. Creates dedicated profile tables (ev_users, suppliers, drivers) if missing.
3. Backfills existing users.profile JSON records into the respective profile tables
   without fabricating missing data or copying sensitive bank/PAN/local URI fields.
4. Creates/updates SQL views (ev_users_view, suppliers_view, drivers_view)
   without exposing password_hash.
"""

from __future__ import annotations

import argparse
import math
from pathlib import Path
import sys
import time
from typing import Any

from sqlalchemy import create_engine, inspect, select, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import is_isolated_dev_database, settings  # noqa: E402
from app.db import (  # noqa: E402
    EV_VEHICLE_MIGRATION_KEY,
    SUPPLIER_LEGACY_STATION_COLUMNS,
    SUPPLIER_STATION_MIGRATION_KEY,
    Base,
    DataMigrationMarker,
    Driver,
    EVUser,
    EVUserSavedAddress,
    EVUserVehicle,
    Supplier,
    SupplierBankDetail,
    SupplierStation,
    User,
    UserSession,
)
from app.services.profile_mapper import (  # noqa: E402
    build_ev_user_vehicles,
    build_profile_record,
    build_supplier_stations,
    sanitize_profile_payload,
)

EXPECTED_USER_COLUMNS = {
    "id",
    "account_type",
    "name",
    "email",
    "mobile",
    "password_hash",
    "verified_contact_type",
    "profile",
    "created_at",
}

EXPECTED_OTP_COLUMNS = {
    "contact",
    "otp",
    "code_hash",
    "contact_type",
    "is_verified",
    "sent_at",
    "expires_at",
    "verified_at",
    "attempts",
}

EXPECTED_PROFILE_TABLES = {
    "ev_users": EVUser.__table__,
    "ev_user_vehicles": EVUserVehicle.__table__,
    "ev_user_saved_addresses": EVUserSavedAddress.__table__,
    "suppliers": Supplier.__table__,
    "supplier_stations": SupplierStation.__table__,
    "supplier_bank_details": SupplierBankDetail.__table__,
    "drivers": Driver.__table__,
    "data_migration_markers": DataMigrationMarker.__table__,
    "user_sessions": UserSession.__table__,
}

EXPECTED_VIEWS = {
    "ev_users_view": """
        SELECT
            u.id AS user_id,
            u.account_type,
            u.name,
            u.email,
            u.mobile,
            u.verified_contact_type,
            u.created_at AS user_created_at,
            p.id AS profile_id,
            p.date_of_birth,
            p.gender,
            p.vehicle_type,
            p.vehicle_model,
            p.connector_type,
            p.charging_preference,
            p.permanent_address,
            p.current_address,
            p.city,
            p.pin_code,
            p.accepted_terms,
            p.created_at,
            p.updated_at
        FROM users u
        INNER JOIN ev_users p ON p.user_id = u.id
    """,
    "suppliers_view": """
        SELECT
            u.id AS user_id,
            u.account_type,
            u.name,
            u.email,
            u.mobile,
            u.verified_contact_type,
            u.created_at AS user_created_at,
            p.id AS profile_id,
            p.date_of_birth,
            p.gender,
            p.permanent_address,
            p.current_address,
            p.city,
            p.pin_code,
            p.accepted_terms,
            st.station_name,
            st.station_address,
            st.station_city,
            st.station_pin_code,
            st.station_type,
            st.charger_count,
            st.charger_type,
            st.charger_capacity_kw,
            st.operating_hours,
            st.contact_person,
            st.station_phone,
            p.accepted_payment_methods,
            p.approval_status,
            p.created_at,
            p.updated_at
        FROM users u
        INNER JOIN suppliers p ON p.user_id = u.id
        LEFT JOIN supplier_stations st
            ON st.id = (
                SELECT MIN(st2.id)
                FROM supplier_stations st2
                WHERE st2.user_id = u.id
            )
    """,
    "drivers_view": """
        SELECT
            u.id AS user_id,
            u.account_type,
            u.name,
            u.email,
            u.mobile,
            u.verified_contact_type,
            u.created_at AS user_created_at,
            p.id AS profile_id,
            p.date_of_birth,
            p.gender,
            p.permanent_address,
            p.current_address,
            p.city,
            p.pin_code,
            p.driving_license_number,
            p.license_expiry_date,
            p.emergency_contact_name,
            p.emergency_contact_mobile,
            p.driver_code,
            p.accepted_terms,
            p.approval_status,
            p.created_at,
            p.updated_at
        FROM users u
        INNER JOIN drivers p ON p.user_id = u.id
    """,
}

ACCOUNT_MODEL_MAP = {
    "EV User": EVUser,
    "Supplier": Supplier,
    "Driver": Driver,
}


def redact_url(database_url: str) -> str:
    try:
        return make_url(database_url).render_as_string(hide_password=True)
    except Exception:
        return "<invalid-database-url>"


def _migrate_otp_codes(engine, inspector, dry_run: bool) -> None:
    otp_cols = {col["name"] for col in inspector.get_columns("otp_codes")}
    missing_otp_cols = EXPECTED_OTP_COLUMNS - otp_cols

    if not missing_otp_cols:
        print("otp_codes already has all required columns. No schema changes needed.")
        return

    print(f"Missing columns in otp_codes: {sorted(missing_otp_cols)}")
    dialect = engine.dialect.name
    if dialect == "postgresql":
        statements = [
            "ALTER TABLE otp_codes "
            "ADD COLUMN IF NOT EXISTS otp VARCHAR(6) NULL, "
            "ADD COLUMN IF NOT EXISTS contact_type VARCHAR NULL, "
            "ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE, "
            "ADD COLUMN IF NOT EXISTS verified_at DOUBLE PRECISION NULL",
            "UPDATE otp_codes SET contact_type = CASE WHEN contact LIKE '%@%' THEN 'email' ELSE 'mobile' END WHERE contact_type IS NULL",
            "UPDATE otp_codes SET is_verified = FALSE WHERE is_verified IS NULL",
            "ALTER TABLE otp_codes ALTER COLUMN contact_type SET NOT NULL, ALTER COLUMN is_verified SET DEFAULT FALSE, ALTER COLUMN is_verified SET NOT NULL",
        ]
    elif dialect == "sqlite":
        statements = []
        if "otp" in missing_otp_cols:
            statements.append("ALTER TABLE otp_codes ADD COLUMN otp VARCHAR(6)")
        if "contact_type" in missing_otp_cols:
            statements.append("ALTER TABLE otp_codes ADD COLUMN contact_type VARCHAR NOT NULL DEFAULT 'mobile'")
            statements.append("UPDATE otp_codes SET contact_type = 'email' WHERE contact LIKE '%@%'")
        if "is_verified" in missing_otp_cols:
            statements.append("ALTER TABLE otp_codes ADD COLUMN is_verified BOOLEAN NOT NULL DEFAULT 0")
        if "verified_at" in missing_otp_cols:
            statements.append("ALTER TABLE otp_codes ADD COLUMN verified_at FLOAT")
    else:
        raise RuntimeError(f"Unsupported database dialect for migration: {dialect}")

    if dry_run:
        for stmt in statements:
            print(f"[DRY-RUN] {stmt};")
        return

    with engine.begin() as conn:
        for stmt in statements:
            conn.execute(text(stmt))
    print("Successfully migrated otp_codes non-destructively.")


def _create_profile_tables(engine, existing_tables: set[str], dry_run: bool) -> None:
    missing_tables = [
        table for name, table in EXPECTED_PROFILE_TABLES.items() if name not in existing_tables
    ]
    if not missing_tables:
        print("Profile tables (ev_users, suppliers, drivers) already exist.")
    else:
        missing_names = [table.name for table in missing_tables]
        if dry_run:
            print(f"[DRY-RUN] Would create missing profile tables: {missing_names}")
        else:
            Base.metadata.create_all(engine, tables=missing_tables)
            print(f"Created profile tables: {missing_names}")

    if "ev_user_saved_addresses" in existing_tables or not dry_run:
        inspector = inspect(engine)
        if "ev_user_saved_addresses" in set(inspector.get_table_names()):
            existing_indexes = {
                idx["name"] for idx in inspector.get_indexes("ev_user_saved_addresses")
            }
            if "ix_ev_user_saved_addresses_single_default" not in existing_indexes:
                if dry_run:
                    print(
                        "[DRY-RUN] Would create missing index ix_ev_user_saved_addresses_single_default on ev_user_saved_addresses."
                    )
                else:
                    EVUserSavedAddress.__table__.indexes  # ensure index metadata loaded
                    for idx in EVUserSavedAddress.__table__.indexes:
                        if idx.name == "ix_ev_user_saved_addresses_single_default":
                            idx.create(engine, checkfirst=True)
                    print(
                        "Created missing index ix_ev_user_saved_addresses_single_default on ev_user_saved_addresses."
                    )

    if "user_sessions" in existing_tables or not dry_run:
        inspector = inspect(engine)
        if "user_sessions" in set(inspector.get_table_names()):
            existing_session_indexes = {
                idx["name"] for idx in inspector.get_indexes("user_sessions")
            }
            for req_idx in ("ix_user_sessions_active_install", "ix_user_sessions_user_active"):
                if req_idx not in existing_session_indexes:
                    if dry_run:
                        print(
                            f"[DRY-RUN] Would create missing index {req_idx} on user_sessions."
                        )
                    else:
                        UserSession.__table__.indexes  # ensure index metadata loaded
                        for idx in UserSession.__table__.indexes:
                            if idx.name == req_idx:
                                idx.create(engine, checkfirst=True)
                        print(f"Created missing index {req_idx} on user_sessions.")

    if "supplier_stations" in existing_tables:
        station_cols = {
            col["name"] for col in inspect(engine).get_columns("supplier_stations")
        }
        missing_coord_cols = [
            c for c in ("station_latitude", "station_longitude") if c not in station_cols
        ]
        if missing_coord_cols:
            col_type = "DOUBLE PRECISION" if engine.dialect.name == "postgresql" else "FLOAT"
            statements = [
                f"ALTER TABLE supplier_stations ADD COLUMN {col_name} {col_type} NULL"
                for col_name in missing_coord_cols
            ]
            if dry_run:
                for stmt in statements:
                    print(f"[DRY-RUN] {stmt};")
            else:
                with engine.begin() as conn:
                    for stmt in statements:
                        conn.execute(text(stmt))
                print(
                    f"Added coordinate columns to supplier_stations: {missing_coord_cols}"
                )


def _backfill_profiles(engine, existing_tables: set[str], dry_run: bool) -> None:
    if "users" not in existing_tables:
        return

    with Session(engine) as session:
        existing_ids: dict[str, set[int]] = {}
        for account_type, model in ACCOUNT_MODEL_MAP.items():
            table_name = model.__tablename__
            if table_name in existing_tables:
                existing_ids[account_type] = set(session.scalars(select(model.user_id)).all())
            else:
                existing_ids[account_type] = set()

        users = session.scalars(select(User).order_by(User.id)).all()
        to_insert = []
        for user in users:
            if user.account_type not in ACCOUNT_MODEL_MAP:
                continue
            if user.id in existing_ids[user.account_type]:
                continue
            sanitized = sanitize_profile_payload(user.profile)
            to_insert.append(
                build_profile_record(
                    user.id,
                    user.account_type,
                    sanitized,
                    timestamp=user.created_at,
                    include_legacy_vehicle=True,
                )
            )

        if dry_run:
            print(f"[DRY-RUN] Would backfill {len(to_insert)} user profile record(s).")
            return

        if to_insert:
            session.add_all(to_insert)
            session.commit()
        print(f"Backfilled {len(to_insert)} user profile record(s) into dedicated tables.")


def _clean_legacy_value(attr: str, value: Any) -> Any:
    if value is None:
        return None
    if attr == "charger_count":
        try:
            return int(value)
        except (TypeError, ValueError):
            return None
    if attr == "charger_capacity_kw":
        try:
            parsed = float(value)
            return parsed if math.isfinite(parsed) else None
        except (TypeError, ValueError):
            return None
    if isinstance(value, str):
        stripped = value.strip()
        return stripped or None
    return str(value)


def _valid_coord(value: Any, min_val: float, max_val: float) -> float | None:
    if value is None or isinstance(value, bool):
        return None
    try:
        parsed = float(value)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(parsed) or parsed < min_val or parsed > max_val:
        return None
    return parsed


def _station_preserves_coords(
    station: dict[str, Any],
    lat_val: float | None,
    lon_val: float | None,
    *,
    exact: bool = False,
) -> bool:
    """Return True if a split station row preserves all valid legacy coordinates."""
    st_lat = _valid_coord(station.get("station_latitude"), -90.0, 90.0)
    st_lon = _valid_coord(station.get("station_longitude"), -180.0, 180.0)
    if lat_val is not None:
        if st_lat is None or (exact and not math.isclose(lat_val, st_lat, abs_tol=1e-6)):
            return False
    if lon_val is not None:
        if st_lon is None or (exact and not math.isclose(lon_val, st_lon, abs_tol=1e-6)):
            return False
    return True


def _legacy_row_matches_station(
    legacy_row: dict[str, Any],
    station: dict[str, Any],
    present_cols: list[str],
) -> tuple[bool, list[str]]:
    conflicts: list[str] = []
    for attr in present_cols:
        legacy_val = _clean_legacy_value(attr, legacy_row.get(attr))
        if legacy_val is None:
            continue
        station_val = _clean_legacy_value(attr, station.get(attr))
        if attr == "charger_capacity_kw":
            if station_val is None or not math.isclose(
                float(legacy_val), float(station_val), abs_tol=1e-6
            ):
                conflicts.append(attr)
        elif station_val != legacy_val:
            conflicts.append(attr)
    return len(conflicts) == 0, conflicts


def _read_existing_supplier_station_rows(
    session: Session,
    dest_cols: set[str],
) -> dict[int, list[dict[str, Any]]]:
    candidate_cols = [
        "id",
        "user_id",
        *SUPPLIER_LEGACY_STATION_COLUMNS,
        "station_latitude",
        "station_longitude",
        "approval_status",
        "created_at",
        "updated_at",
    ]
    present = [c for c in candidate_cols if c in dest_cols]
    stations_by_user: dict[int, list[dict[str, Any]]] = {}
    if not present:
        return stations_by_user
    col_sql = ", ".join(present)
    rows = (
        session.execute(text(f"SELECT {col_sql} FROM supplier_stations ORDER BY id ASC"))
        .mappings()
        .all()
    )
    for row in rows:
        item = dict(row)
        stations_by_user.setdefault(int(item["user_id"]), []).append(item)
    return stations_by_user


def _read_legacy_supplier_rows(
    session: Session,
    supplier_cols: set[str],
) -> tuple[list[str], bool, bool, list[dict[str, Any]]]:
    present_legacy_cols = [c for c in SUPPLIER_LEGACY_STATION_COLUMNS if c in supplier_cols]
    has_lat = "station_latitude" in supplier_cols
    has_lon = "station_longitude" in supplier_cols

    select_cols = ["user_id", "approval_status", "created_at", "updated_at", *present_legacy_cols]
    if has_lat:
        select_cols.append("station_latitude")
    if has_lon:
        select_cols.append("station_longitude")

    col_sql = ", ".join(select_cols)
    rows = session.execute(text(f"SELECT {col_sql} FROM suppliers ORDER BY id")).mappings().all()
    return present_legacy_cols, has_lat, has_lon, [dict(r) for r in rows]


def _backfill_supplier_stations(engine, existing_tables: set[str], dry_run: bool) -> None:
    """Safely backfill legacy Supplier station fields into supplier_stations once per user."""
    if "suppliers" not in existing_tables:
        return
    has_dest_table = "supplier_stations" in existing_tables
    if not has_dest_table and not dry_run:
        return
    has_marker_table = "data_migration_markers" in existing_tables

    inspector = inspect(engine)
    supplier_cols = {col["name"] for col in inspector.get_columns("suppliers")}
    dest_cols = (
        {col["name"] for col in inspector.get_columns("supplier_stations")}
        if has_dest_table
        else set()
    )
    dest_has_coords = (
        "station_latitude" in dest_cols and "station_longitude" in dest_cols
    )

    with Session(engine) as session:
        stations_by_user = (
            _read_existing_supplier_station_rows(session, dest_cols)
            if has_dest_table
            else {}
        )
        existing_station_user_ids = set(stations_by_user.keys())
        marked_markers = (
            session.scalars(
                select(DataMigrationMarker).where(
                    DataMigrationMarker.migration_key == SUPPLIER_STATION_MIGRATION_KEY
                )
            ).all()
            if has_marker_table
            else []
        )
        marked_statuses = {m.user_id: m.status for m in marked_markers}
        marked_user_ids = set(marked_statuses.keys())
        prior_untracked = bool(existing_station_user_ids) and (len(marked_user_ids) == 0)

        now = time.time()
        markers_to_insert: list[DataMigrationMarker] = []
        queued_marker_ids = set(marked_user_ids)

        def _queue_marker(uid: int, status_val: str = "completed") -> None:
            if uid not in queued_marker_ids:
                queued_marker_ids.add(uid)
                markers_to_insert.append(
                    DataMigrationMarker(
                        migration_key=SUPPLIER_STATION_MIGRATION_KEY,
                        user_id=uid,
                        status=status_val,
                        completed_at=now,
                    )
                )

        # Account for existing records already present in supplier_stations
        for uid in sorted(existing_station_user_ids):
            _queue_marker(uid)

        present_legacy_cols, has_lat, has_lon, legacy_rows = _read_legacy_supplier_rows(
            session, supplier_cols
        )
        user_profiles: dict[int, dict] = {}
        if "users" in existing_tables:
            for u in session.scalars(select(User).where(User.account_type == "Supplier")).all():
                user_profiles[u.id] = u.profile if isinstance(u.profile, dict) else {}

        to_insert: list[SupplierStation] = []
        coord_updates: list[tuple[int, float | None, float | None]] = []
        ambiguous_user_ids: list[int] = []
        inconsistent_marked_users: list[int] = []
        invalid_coord_users: list[int] = []

        for row in legacy_rows:
            uid = int(row["user_id"])
            raw_lat = row.get("station_latitude") if has_lat else None
            raw_lon = row.get("station_longitude") if has_lon else None
            lat_val = _valid_coord(raw_lat, -90.0, 90.0)
            lon_val = _valid_coord(raw_lon, -180.0, 180.0)
            if (raw_lat is not None and lat_val is None) or (raw_lon is not None and lon_val is None):
                invalid_coord_users.append(uid)

            has_supplier_station = any(
                _clean_legacy_value(attr, row.get(attr)) is not None for attr in present_legacy_cols
            )
            has_any_legacy_data = has_supplier_station or (lat_val is not None) or (lon_val is not None)

            # Safely preserve legacy coordinates onto a strictly matching existing station
            if (
                uid in existing_station_user_ids
                and has_supplier_station
                and dest_has_coords
                and (lat_val is not None or lon_val is not None)
            ):
                matching_stations = [
                    st
                    for st in stations_by_user.get(uid, [])
                    if _legacy_row_matches_station(row, st, present_legacy_cols)[0]
                ]
                if len(matching_stations) == 1:
                    target_st = matching_stations[0]
                    new_lat = (
                        lat_val
                        if lat_val is not None and target_st.get("station_latitude") is None
                        else None
                    )
                    new_lon = (
                        lon_val
                        if lon_val is not None and target_st.get("station_longitude") is None
                        else None
                    )
                    if new_lat is not None or new_lon is not None:
                        coord_updates.append((int(target_st["id"]), new_lat, new_lon))

            if uid in marked_user_ids or uid in existing_station_user_ids:
                if (
                    uid in marked_user_ids
                    and uid not in existing_station_user_ids
                    and has_any_legacy_data
                    and marked_statuses.get(uid) != "verified_deleted"
                ):
                    inconsistent_marked_users.append(uid)
                _queue_marker(uid)
                continue

            if has_any_legacy_data:
                if prior_untracked:
                    ambiguous_user_ids.append(uid)
                    _queue_marker(uid, "ambiguous")
                    continue
                station_kwargs: dict[str, Any] = {
                    "user_id": uid,
                    "station_name": _clean_legacy_value("station_name", row.get("station_name")),
                    "station_address": _clean_legacy_value("station_address", row.get("station_address")),
                    "station_city": _clean_legacy_value("station_city", row.get("station_city")),
                    "station_pin_code": _clean_legacy_value("station_pin_code", row.get("station_pin_code")),
                    "station_type": _clean_legacy_value("station_type", row.get("station_type")),
                    "charger_count": _clean_legacy_value("charger_count", row.get("charger_count")),
                    "charger_type": _clean_legacy_value("charger_type", row.get("charger_type")),
                    "charger_capacity_kw": _clean_legacy_value(
                        "charger_capacity_kw", row.get("charger_capacity_kw")
                    ),
                    "operating_hours": _clean_legacy_value("operating_hours", row.get("operating_hours")),
                    "contact_person": _clean_legacy_value("contact_person", row.get("contact_person")),
                    "station_phone": _clean_legacy_value("station_phone", row.get("station_phone")),
                    "approval_status": row.get("approval_status") or "pending",
                    "created_at": row["created_at"],
                    "updated_at": row["updated_at"],
                }
                if dest_has_coords or not has_dest_table:
                    station_kwargs["station_latitude"] = lat_val
                    station_kwargs["station_longitude"] = lon_val
                to_insert.append(SupplierStation(**station_kwargs))
                existing_station_user_ids.add(uid)
                _queue_marker(uid)
                continue

            legacy_profile = sanitize_profile_payload(user_profiles.get(uid))
            legacy_stations = build_supplier_stations(
                uid, profile=legacy_profile, timestamp=row["created_at"]
            )
            if legacy_stations:
                if prior_untracked:
                    ambiguous_user_ids.append(uid)
                    _queue_marker(uid, "ambiguous")
                    continue
                to_insert.extend(legacy_stations)
                existing_station_user_ids.add(uid)
            _queue_marker(uid)

        if dry_run:
            print(f"[DRY-RUN] Would backfill {len(to_insert)} supplier station record(s).")
            if coord_updates:
                print(
                    f"[DRY-RUN] Would preserve legacy coordinates on {len(coord_updates)} matching supplier_stations row(s)."
                )
            if markers_to_insert:
                print(
                    f"[DRY-RUN] Would record {len(markers_to_insert)} {SUPPLIER_STATION_MIGRATION_KEY} completion marker(s)."
                )
            if invalid_coord_users:
                print(
                    f"[DRY-RUN][WARNING] Skipped out-of-range legacy coordinates for user_id(s) {invalid_coord_users}."
                )
            if ambiguous_user_ids:
                print(
                    f"[DRY-RUN][WARNING] Ambiguous migration history for supplier_stations: user_id(s) {ambiguous_user_ids} "
                    "have legacy station columns with 0 rows in supplier_stations and no prior completion marker; "
                    "skipping automatic backfill to avoid restoring deleted records."
                )
            if inconsistent_marked_users:
                print(
                    f"[DRY-RUN][WARNING] Inconsistent supplier_stations_003 marker(s) for user_id(s) {inconsistent_marked_users}: "
                    "marker exists with 0 rows in supplier_stations while legacy station details/coordinates remain in suppliers; "
                    "automatic backfill skipped (manual repair/verification required)."
                )
            return

        if coord_updates:
            for target_st_id, new_lat, new_lon in coord_updates:
                updates: dict[str, Any] = {"id": target_st_id, "updated_at": now}
                set_clauses = ["updated_at = :updated_at"]
                if new_lat is not None:
                    updates["station_latitude"] = new_lat
                    set_clauses.append("station_latitude = :station_latitude")
                if new_lon is not None:
                    updates["station_longitude"] = new_lon
                    set_clauses.append("station_longitude = :station_longitude")
                session.execute(
                    text(f"UPDATE supplier_stations SET {', '.join(set_clauses)} WHERE id = :id"),
                    updates,
                )
        if to_insert or markers_to_insert or coord_updates:
            session.add_all(to_insert)
            session.add_all(markers_to_insert)
            session.commit()
        print(f"Backfilled {len(to_insert)} supplier station record(s) into supplier_stations.")
        if coord_updates:
            print(
                f"Preserved legacy coordinates on {len(coord_updates)} matching supplier_stations row(s)."
            )
        if markers_to_insert:
            print(
                f"Recorded {len(markers_to_insert)} {SUPPLIER_STATION_MIGRATION_KEY} completion marker(s)."
            )
        if invalid_coord_users:
            print(
                f"[WARNING] Skipped out-of-range legacy coordinates for user_id(s) {invalid_coord_users}."
            )
        if ambiguous_user_ids:
            print(
                f"[WARNING] Ambiguous migration history for supplier_stations: user_id(s) {ambiguous_user_ids} "
                "have legacy station columns with 0 rows in supplier_stations and no prior completion marker; "
                "skipped automatic backfill to avoid restoring deleted records."
            )
        if inconsistent_marked_users:
            print(
                f"[WARNING] Inconsistent supplier_stations_003 marker(s) for user_id(s) {inconsistent_marked_users}: "
                "marker exists with 0 rows in supplier_stations while legacy station details/coordinates remain in suppliers; "
                "automatic backfill skipped (manual repair/verification required)."
            )


def _backfill_ev_user_vehicles(engine, existing_tables: set[str], dry_run: bool) -> None:
    """Safely backfill complete and partial EV User vehicle records into ev_user_vehicles once per user."""
    if "ev_users" not in existing_tables:
        return
    has_dest_table = "ev_user_vehicles" in existing_tables
    if not has_dest_table and not dry_run:
        return
    has_marker_table = "data_migration_markers" in existing_tables

    def _clean(value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        return stripped or None

    with Session(engine) as session:
        existing_vehicle_user_ids = (
            set(session.scalars(select(EVUserVehicle.user_id)).all())
            if has_dest_table
            else set()
        )
        marked_user_ids = (
            set(
                session.scalars(
                    select(DataMigrationMarker.user_id).where(
                        DataMigrationMarker.migration_key == EV_VEHICLE_MIGRATION_KEY
                    )
                ).all()
            )
            if has_marker_table
            else set()
        )
        prior_untracked = bool(existing_vehicle_user_ids) and (len(marked_user_ids) == 0)

        now = time.time()
        markers_to_insert: list[DataMigrationMarker] = []
        queued_marker_ids = set(marked_user_ids)

        def _queue_marker(uid: int, status_val: str = "completed") -> None:
            if uid not in queued_marker_ids:
                queued_marker_ids.add(uid)
                markers_to_insert.append(
                    DataMigrationMarker(
                        migration_key=EV_VEHICLE_MIGRATION_KEY,
                        user_id=uid,
                        status=status_val,
                        completed_at=now,
                    )
                )

        # Account for existing records already present in ev_user_vehicles
        for uid in sorted(existing_vehicle_user_ids):
            _queue_marker(uid)

        ev_users = session.scalars(select(EVUser).order_by(EVUser.id)).all()
        user_profiles: dict[int, dict] = {}
        if "users" in existing_tables:
            for u in session.scalars(select(User).where(User.account_type == "EV User")).all():
                user_profiles[u.id] = u.profile if isinstance(u.profile, dict) else {}

        to_insert: list[EVUserVehicle] = []
        ambiguous_user_ids: list[int] = []
        for ev in ev_users:
            if ev.user_id in marked_user_ids or ev.user_id in existing_vehicle_user_ids:
                _queue_marker(ev.user_id)
                continue

            v_type = _clean(ev.vehicle_type)
            v_model = _clean(ev.vehicle_model)
            c_type = _clean(ev.connector_type)
            c_pref = _clean(ev.charging_preference)

            if any(val is not None for val in (v_type, v_model, c_type, c_pref)):
                if prior_untracked:
                    ambiguous_user_ids.append(ev.user_id)
                    _queue_marker(ev.user_id, "ambiguous")
                    continue
                to_insert.append(
                    EVUserVehicle(
                        user_id=ev.user_id,
                        vehicle_type=v_type,
                        vehicle_brand=None,
                        vehicle_model=v_model,
                        registration_number=None,
                        ev_type=None,
                        battery_capacity_kwh=None,
                        connector_type=c_type,
                        charging_preference=c_pref,
                        is_primary=True,
                        created_at=ev.created_at,
                        updated_at=ev.updated_at or ev.created_at,
                    )
                )
                existing_vehicle_user_ids.add(ev.user_id)
                _queue_marker(ev.user_id)
                continue

            legacy_profile = sanitize_profile_payload(user_profiles.get(ev.user_id))
            legacy_vehicles = build_ev_user_vehicles(
                ev.user_id, profile=legacy_profile, timestamp=ev.created_at
            )
            if legacy_vehicles:
                if prior_untracked:
                    ambiguous_user_ids.append(ev.user_id)
                    _queue_marker(ev.user_id, "ambiguous")
                    continue
                to_insert.extend(legacy_vehicles)
                existing_vehicle_user_ids.add(ev.user_id)
            _queue_marker(ev.user_id)

        if dry_run:
            print(f"[DRY-RUN] Would backfill {len(to_insert)} EV user vehicle record(s).")
            if markers_to_insert:
                print(
                    f"[DRY-RUN] Would record {len(markers_to_insert)} {EV_VEHICLE_MIGRATION_KEY} completion marker(s)."
                )
            if ambiguous_user_ids:
                print(
                    f"[DRY-RUN][WARNING] Ambiguous migration history for ev_user_vehicles: user_id(s) {ambiguous_user_ids} "
                    "have legacy vehicle columns with 0 rows in ev_user_vehicles and no prior completion marker; "
                    "skipping automatic backfill to avoid restoring deleted records."
                )
            return

        if to_insert or markers_to_insert:
            session.add_all(to_insert)
            session.add_all(markers_to_insert)
            session.commit()
        print(f"Backfilled {len(to_insert)} EV user vehicle record(s) into ev_user_vehicles.")
        if markers_to_insert:
            print(
                f"Recorded {len(markers_to_insert)} {EV_VEHICLE_MIGRATION_KEY} completion marker(s)."
            )
        if ambiguous_user_ids:
            print(
                f"[WARNING] Ambiguous migration history for ev_user_vehicles: user_id(s) {ambiguous_user_ids} "
                "have legacy vehicle columns with 0 rows in ev_user_vehicles and no prior completion marker; "
                "skipped automatic backfill to avoid restoring deleted records."
            )


def _create_or_replace_views(engine, dry_run: bool) -> None:
    dialect = engine.dialect.name
    if dry_run:
        print(f"[DRY-RUN] Would create/replace views: {list(EXPECTED_VIEWS.keys())}")
        return

    with engine.begin() as conn:
        for view_name, select_sql in EXPECTED_VIEWS.items():
            if dialect == "postgresql":
                conn.execute(text(f"CREATE OR REPLACE VIEW {view_name} AS {select_sql}"))
            elif dialect == "sqlite":
                conn.execute(text(f"DROP VIEW IF EXISTS {view_name}"))
                conn.execute(text(f"CREATE VIEW {view_name} AS {select_sql}"))
            else:
                raise RuntimeError(f"Unsupported database dialect for views: {dialect}")
    print(f"Created/updated SQL views: {list(EXPECTED_VIEWS.keys())}")


def _verify_schema(engine) -> None:
    post_inspector = inspect(engine)
    final_user_cols = {col["name"] for col in post_inspector.get_columns("users")}
    final_otp_cols = {col["name"] for col in post_inspector.get_columns("otp_codes")}
    missing_u = EXPECTED_USER_COLUMNS - final_user_cols
    missing_o = EXPECTED_OTP_COLUMNS - final_otp_cols
    if missing_u or missing_o:
        raise RuntimeError(
            f"Post-migration verification failed. Missing users cols={missing_u}, otp_codes cols={missing_o}"
        )

    existing_tables = set(post_inspector.get_table_names())
    for table_name, table in EXPECTED_PROFILE_TABLES.items():
        if table_name not in existing_tables:
            raise RuntimeError(f"Post-migration verification failed. Missing table: {table_name}")
        actual_cols = {col["name"] for col in post_inspector.get_columns(table_name)}
        expected_cols = {col.name for col in table.columns}
        missing_cols = expected_cols - actual_cols
        if missing_cols:
            raise RuntimeError(
                f"Post-migration verification failed. Missing columns in {table_name}: {missing_cols}"
            )

    saved_addr_indexes = {
        idx["name"] for idx in post_inspector.get_indexes("ev_user_saved_addresses")
    }
    if "ix_ev_user_saved_addresses_single_default" not in saved_addr_indexes:
        raise RuntimeError(
            "Post-migration verification failed. Missing index: ix_ev_user_saved_addresses_single_default"
        )

    session_indexes = {idx["name"] for idx in post_inspector.get_indexes("user_sessions")}
    if "ix_user_sessions_active_install" not in session_indexes:
        raise RuntimeError(
            "Post-migration verification failed. Missing index: ix_user_sessions_active_install"
        )

    existing_views = set(post_inspector.get_view_names())
    missing_views = set(EXPECTED_VIEWS.keys()) - existing_views
    if missing_views:
        raise RuntimeError(f"Post-migration verification failed. Missing views: {missing_views}")

    print("Verified schema columns and SQL views for all tables.")


def _find_legacy_supplier_view_dependencies(
    engine, present_legacy_cols: list[str], *, exclude_suppliers_view: bool = False
) -> list[str]:
    if not present_legacy_cols:
        return []
    dialect = engine.dialect.name
    deps: list[str] = []
    with engine.connect() as conn:
        if dialect == "postgresql":
            rows = conn.execute(
                text(
                    """
                    SELECT DISTINCT view_name, column_name
                    FROM information_schema.view_column_usage
                    WHERE table_schema = current_schema()
                      AND table_name = 'suppliers'
                      AND column_name = ANY(:cols)
                    """
                ),
                {"cols": present_legacy_cols},
            ).fetchall()
            for view_name, col_name in rows:
                if exclude_suppliers_view and view_name == "suppliers_view":
                    continue
                if view_name and col_name:
                    deps.append(f"{view_name}.{col_name}")
        elif dialect == "sqlite":
            view_rows = conn.execute(
                text("SELECT name, sql FROM sqlite_master WHERE type = 'view' AND sql IS NOT NULL")
            ).fetchall()
            for view_name, view_sql in view_rows:
                if exclude_suppliers_view and view_name == "suppliers_view":
                    continue
                lowered = view_sql.lower()
                for col in present_legacy_cols:
                    if f"p.{col}" in lowered or f"suppliers.{col}" in lowered:
                        deps.append(f"{view_name}.{col}")
    return sorted(set(deps))


def audit_supplier_normalization(
    engine, *, exclude_suppliers_view_dep: bool = False
) -> dict[str, Any]:
    """Audit legacy suppliers columns vs supplier_stations before destructive column drop."""
    inspector = inspect(engine)
    existing_tables = set(inspector.get_table_names())
    if "suppliers" not in existing_tables:
        return {
            "schema_state": "normalized",
            "is_normalized": True,
            "drop_needed": False,
            "present_legacy_cols": [],
            "expected_null_users": [],
            "matched_users": [],
            "newer_split_users": [],
            "unresolved_missing_station": [],
            "ambiguous_users": [],
            "data_conflicts": [],
            "unpreserved_coordinates": [],
            "view_dependencies": [],
            "safe_to_drop": True,
        }

    supplier_cols = {col["name"] for col in inspector.get_columns("suppliers")}
    present_legacy_cols = [c for c in SUPPLIER_LEGACY_STATION_COLUMNS if c in supplier_cols]
    is_normalized = len(present_legacy_cols) == 0
    drop_needed = not is_normalized
    if is_normalized:
        schema_state = "normalized"
    elif len(present_legacy_cols) == len(SUPPLIER_LEGACY_STATION_COLUMNS):
        schema_state = "legacy_columns_present"
    else:
        schema_state = "partially_normalized"
    has_stations = "supplier_stations" in existing_tables
    has_markers = "data_migration_markers" in existing_tables

    expected_null_users: list[int] = []
    matched_users: list[int] = []
    newer_split_users: list[int] = []
    unresolved_missing_station: list[int] = []
    ambiguous_users: list[int] = []
    data_conflicts: list[dict[str, Any]] = []
    unpreserved_coordinates: list[int] = []

    with Session(engine) as session:
        dest_cols = (
            {col["name"] for col in inspector.get_columns("supplier_stations")}
            if has_stations
            else set()
        )
        stations_by_user = (
            _read_existing_supplier_station_rows(session, dest_cols)
            if has_stations
            else {}
        )

        markers_by_user: dict[int, DataMigrationMarker] = {}
        if has_markers:
            for m in session.scalars(
                select(DataMigrationMarker).where(
                    DataMigrationMarker.migration_key == SUPPLIER_STATION_MIGRATION_KEY
                )
            ).all():
                markers_by_user[m.user_id] = m

        _, has_lat, has_lon, legacy_rows = _read_legacy_supplier_rows(session, supplier_cols)
        for row in legacy_rows:
            uid = int(row["user_id"])
            has_legacy_station = any(
                _clean_legacy_value(attr, row.get(attr)) is not None for attr in present_legacy_cols
            )
            lat_val = _valid_coord(row.get("station_latitude"), -90.0, 90.0) if has_lat else None
            lon_val = _valid_coord(row.get("station_longitude"), -180.0, 180.0) if has_lon else None
            has_legacy_coords = lat_val is not None or lon_val is not None

            if not has_legacy_station and not has_legacy_coords:
                expected_null_users.append(uid)
                continue

            marker = markers_by_user.get(uid)
            marker_status = marker.status if marker else None
            if marker_status == "ambiguous":
                ambiguous_users.append(uid)

            user_stations = stations_by_user.get(uid, [])
            if not user_stations:
                if marker_status == "verified_deleted":
                    continue
                unresolved_missing_station.append(uid)
                if has_legacy_coords:
                    unpreserved_coordinates.append(uid)
                continue

            max_station_updated = max(float(st.get("updated_at") or 0.0) for st in user_stations)
            sup_updated = float(row.get("updated_at") or 0.0)

            if not has_legacy_station:
                # Coordinates-only check (e.g. partial null rows or already-normalized schema
                # where the 11 station columns have been removed but legacy lat/lon remain).
                if any(
                    _station_preserves_coords(st, lat_val, lon_val, exact=True)
                    for st in user_stations
                ):
                    matched_users.append(uid)
                elif (
                    marker_status == "completed"
                    and max_station_updated > sup_updated
                    and any(
                        _station_preserves_coords(st, lat_val, lon_val, exact=False)
                        for st in user_stations
                    )
                ):
                    newer_split_users.append(uid)
                else:
                    unpreserved_coordinates.append(uid)
                continue

            matches = [
                st
                for st in user_stations
                if _legacy_row_matches_station(row, st, present_legacy_cols)[0]
            ]
            if len(matches) == 1:
                matched_st = matches[0]
                if has_legacy_coords and not _station_preserves_coords(
                    matched_st, lat_val, lon_val, exact=False
                ):
                    unpreserved_coordinates.append(uid)
                matched_users.append(uid)
                continue

            if len(matches) > 1:
                if has_legacy_coords and not any(
                    _station_preserves_coords(st, lat_val, lon_val, exact=False)
                    for st in matches
                ):
                    unpreserved_coordinates.append(uid)
                matched_users.append(uid)
                continue

            if marker_status == "completed" and max_station_updated > sup_updated:
                newer_split_users.append(uid)
            else:
                sample_conflicts = _legacy_row_matches_station(
                    row, user_stations[0], present_legacy_cols
                )[1]
                if sample_conflicts:
                    data_conflicts.append({"user_id": uid, "fields": sample_conflicts})

    view_dependencies = _find_legacy_supplier_view_dependencies(
        engine,
        present_legacy_cols,
        exclude_suppliers_view=exclude_suppliers_view_dep,
    )
    safe_to_drop = not (
        not has_stations
        or unresolved_missing_station
        or ambiguous_users
        or data_conflicts
        or unpreserved_coordinates
        or view_dependencies
    )
    return {
        "schema_state": schema_state,
        "is_normalized": is_normalized,
        "drop_needed": drop_needed,
        "present_legacy_cols": present_legacy_cols,
        "expected_null_users": expected_null_users,
        "matched_users": matched_users,
        "newer_split_users": newer_split_users,
        "unresolved_missing_station": unresolved_missing_station,
        "ambiguous_users": ambiguous_users,
        "data_conflicts": data_conflicts,
        "unpreserved_coordinates": unpreserved_coordinates,
        "view_dependencies": view_dependencies,
        "safe_to_drop": safe_to_drop,
    }


def _drop_legacy_supplier_columns(engine, dry_run: bool = False) -> None:
    """Explicit opt-in contract phase: drop redundant station columns from suppliers safely."""
    audit = audit_supplier_normalization(engine, exclude_suppliers_view_dep=dry_run)
    present_cols = audit["present_legacy_cols"]
    if not present_cols:
        print("suppliers already has no legacy station columns to drop.")
        return

    blocking_reasons: list[str] = []
    if audit["unresolved_missing_station"]:
        blocking_reasons.append(
            f"unresolved legacy station records with 0 supplier_stations rows for user_id(s) {audit['unresolved_missing_station']}"
        )
    if audit["ambiguous_users"]:
        blocking_reasons.append(
            f"ambiguous migration markers for user_id(s) {audit['ambiguous_users']}"
        )
    if audit["data_conflicts"]:
        blocking_reasons.append(f"field-by-field data conflicts: {audit['data_conflicts']}")
    if audit["unpreserved_coordinates"]:
        blocking_reasons.append(
            f"unpreserved legacy coordinates for user_id(s) {audit['unpreserved_coordinates']}"
        )
    if audit["view_dependencies"]:
        blocking_reasons.append(
            f"unhandled view dependencies on legacy columns: {audit['view_dependencies']}"
        )

    if blocking_reasons:
        raise RuntimeError(
            "Aborting destructive supplier column drop: " + "; ".join(blocking_reasons)
        )

    dialect = engine.dialect.name
    if dialect == "postgresql":
        drops = ", ".join(f"DROP COLUMN IF EXISTS {col}" for col in present_cols)
        statements = [f"ALTER TABLE suppliers {drops}"]
    elif dialect == "sqlite":
        statements = [f"ALTER TABLE suppliers DROP COLUMN {col}" for col in present_cols]
    else:
        raise RuntimeError(f"Unsupported dialect for column drop: {dialect}")

    if dry_run:
        print(
            f"[DRY-RUN] Safety audit passed (expected_null={len(audit['expected_null_users'])}, "
            f"matched={len(audit['matched_users'])}, newer_split={len(audit['newer_split_users'])})."
        )
        for stmt in statements:
            print(f"[DRY-RUN] {stmt};")
        return

    with engine.begin() as conn:
        for stmt in statements:
            conn.execute(text(stmt))
    print(f"Dropped legacy station columns from suppliers: {present_cols}")


def run_migration(
    database_url: str,
    dry_run: bool = False,
    confirm_rds: bool = False,
    drop_legacy_supplier_columns: bool = False,
) -> None:
    parsed = make_url(database_url)
    host = (parsed.host or "").lower()
    if (
        ("rds.amazonaws.com" in host or not is_isolated_dev_database(database_url))
        and not dry_run
        and not confirm_rds
    ):
        raise RuntimeError(
            "Refusing to run migration against a non-local / AWS RDS database without --confirm-rds."
        )

    print(f"Target database: {redact_url(database_url)} (dialect={parsed.get_dialect().name})")
    engine = create_engine(database_url)
    try:
        inspector = inspect(engine)
        existing_tables = set(inspector.get_table_names())

        if "otp_codes" not in existing_tables or "users" not in existing_tables:
            if dry_run:
                print("[DRY-RUN] Would create missing base tables (users, otp_codes).")
            else:
                Base.metadata.create_all(
                    engine,
                    tables=[User.__table__, Base.metadata.tables["otp_codes"]],
                )
                print("Created missing base tables.")
                inspector = inspect(engine)
                existing_tables = set(inspector.get_table_names())

        if "otp_codes" in existing_tables:
            _migrate_otp_codes(engine, inspector, dry_run=dry_run)

        _create_profile_tables(engine, existing_tables, dry_run=dry_run)
        if not dry_run:
            existing_tables = set(inspect(engine).get_table_names())
        _backfill_profiles(engine, existing_tables, dry_run=dry_run)
        _backfill_supplier_stations(engine, existing_tables, dry_run=dry_run)
        _backfill_ev_user_vehicles(engine, existing_tables, dry_run=dry_run)
        _create_or_replace_views(engine, dry_run=dry_run)

        if drop_legacy_supplier_columns:
            _drop_legacy_supplier_columns(engine, dry_run=dry_run)

        if not dry_run:
            _verify_schema(engine)
    finally:
        engine.dispose()


def run_read_only_normalization_audit(database_url: str) -> dict[str, Any]:
    """Run a strictly read-only supplier normalization audit and print results."""
    import json

    print(f"Target database (read-only audit): {redact_url(database_url)}")
    engine = create_engine(database_url)
    try:
        audit = audit_supplier_normalization(engine)
        print(json.dumps(audit, indent=2))
        return audit
    finally:
        engine.dispose()


def main() -> None:
    parser = argparse.ArgumentParser(description="Non-destructive database migration for EVConnect.")
    parser.add_argument(
        "--database-url",
        default=settings.database_url,
        help="SQLAlchemy database URL (defaults to DATABASE_URL from backend/.env).",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print migration statements without executing them.",
    )
    parser.add_argument(
        "--confirm-rds",
        action="store_true",
        help="Explicitly allow executing migration against a remote / AWS RDS database.",
    )
    parser.add_argument(
        "--drop-legacy-supplier-columns",
        action="store_true",
        help="Explicitly opt in to Phase 2 destructive drop of legacy station columns from suppliers after verification.",
    )
    parser.add_argument(
        "--audit-supplier-normalization",
        action="store_true",
        help="Run a strictly read-only normalization audit of suppliers vs supplier_stations and exit.",
    )
    args = parser.parse_args()
    if args.audit_supplier_normalization:
        run_read_only_normalization_audit(args.database_url)
        return
    run_migration(
        args.database_url,
        dry_run=args.dry_run,
        confirm_rds=args.confirm_rds,
        drop_legacy_supplier_columns=args.drop_legacy_supplier_columns,
    )


if __name__ == "__main__":
    main()
