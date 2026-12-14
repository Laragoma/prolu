"""Isolated local database tests for OTP storage, user registration, and migration."""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from contextlib import redirect_stdout
from datetime import date
import io
import json
import os
from pathlib import Path
import socket
import sqlite3
import sys
import tempfile
import threading
import time
import unittest
from unittest.mock import patch
import urllib.error
import urllib.request

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

_TEMP_DIR = tempfile.TemporaryDirectory()
_TEST_DB_PATH = Path(_TEMP_DIR.name) / "isolated_test.db"

# Configure isolated local DB BEFORE importing app modules so RDS/.env is never touched.
os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB_PATH.as_posix()}"
os.environ["ENVIRONMENT"] = "development"
os.environ["SECRET_KEY"] = "isolated-test-secret-key-at-least-32-chars"
os.environ["STORE_RAW_OTP"] = "false"
os.environ["RAW_OTP_DEV_DB_APPROVED"] = "false"
os.environ["BANK_ENCRYPTION_KEY"] = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
os.environ["BANK_HMAC_KEY"] = "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210"

from fastapi import HTTPException  # noqa: E402
from sqlalchemy import inspect, select  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402
import uvicorn  # noqa: E402

from app.api.routes import auth  # noqa: E402
from app.core import config  # noqa: E402
from app.core.config import Settings, is_isolated_dev_database  # noqa: E402
from app.core.security import create_token, decrypt_bank_field, hmac_bank_field, verify_password  # noqa: E402
from app.db import (  # noqa: E402
    EV_VEHICLE_MIGRATION_KEY,
    SUPPLIER_LEGACY_STATION_COLUMNS,
    SUPPLIER_STATION_MIGRATION_KEY,
    AdminDeletedSupplier,
    AdminDeletedUser,
    Base,
    ChargingStation,
    DataMigrationMarker,
    Driver,
    EVUser,
    EVUserSavedAddress,
    EVUserVehicle,
    OtpCode,
    StationReview,
    Supplier,
    SupplierBankDetail,
    SupplierStation,
    User,
    UserDocument,
    UserSession,
    engine,
)
from app.main import app  # noqa: E402
from scripts.migrate import (  # noqa: E402
    audit_supplier_normalization,
    run_migration,
    run_read_only_normalization_audit,
)


class AuthAndMigrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        Base.metadata.create_all(engine)

    @classmethod
    def tearDownClass(cls) -> None:
        engine.dispose()
        _TEMP_DIR.cleanup()

    def setUp(self) -> None:
        with Session(engine) as session:
            session.query(AdminDeletedSupplier).delete()
            session.query(AdminDeletedUser).delete()
            session.query(DataMigrationMarker).delete()
            session.query(UserDocument).delete()
            session.query(UserSession).delete()
            session.query(StationReview).delete()
            session.query(ChargingStation).delete()
            session.query(SupplierBankDetail).delete()
            session.query(SupplierStation).delete()
            session.query(EVUserSavedAddress).delete()
            session.query(EVUserVehicle).delete()
            session.query(EVUser).delete()
            session.query(Supplier).delete()
            session.query(Driver).delete()
            session.query(OtpCode).delete()
            session.query(User).delete()
            session.commit()
        auth.config.settings.store_raw_otp = False
        auth.config.settings.raw_otp_dev_db_approved = False
        auth.config.settings.allow_raw_otp_aws_dev_db = False
        auth.config.settings.raw_otp_approved_db_host = ""
        auth.config.settings.environment = "development"

    def test_raw_otp_storage_guardrails(self) -> None:
        self.assertFalse(auth.config.settings.can_store_raw_otp)

        # Disabled unless both flags are true, environment=development, and isolated DB
        s1 = Settings(
            environment="development",
            database_url="sqlite:///./local.db",
            store_raw_otp=True,
            raw_otp_dev_db_approved=False,
        )
        self.assertFalse(s1.can_store_raw_otp)

        s2 = Settings(
            environment="production",
            database_url="sqlite:///./local.db",
            secret_key="prod-secret",
            store_raw_otp=True,
            raw_otp_dev_db_approved=True,
        )
        self.assertFalse(s2.can_store_raw_otp)

        rds_host = "evcharging-dev.example123.us-east-1.rds.amazonaws.com"
        rds_url = f"postgresql+psycopg2://user:pass@{rds_host}:5432/postgres"
        self.assertFalse(is_isolated_dev_database(rds_url))

        # Blocked on AWS RDS when allow_raw_otp_aws_dev_db is False
        s3 = Settings(
            environment="development",
            database_url=rds_url,
            store_raw_otp=True,
            raw_otp_dev_db_approved=True,
            allow_raw_otp_aws_dev_db=False,
            raw_otp_approved_db_host=rds_host,
        )
        self.assertFalse(s3.can_store_raw_otp)

        # Blocked when approved hostname is missing or mismatched
        s3_missing_host = Settings(
            environment="development",
            database_url=rds_url,
            store_raw_otp=True,
            raw_otp_dev_db_approved=True,
            allow_raw_otp_aws_dev_db=True,
            raw_otp_approved_db_host="",
        )
        self.assertFalse(s3_missing_host.can_store_raw_otp)

        s3_wildcard_host = Settings(
            environment="development",
            database_url=rds_url,
            store_raw_otp=True,
            raw_otp_dev_db_approved=True,
            allow_raw_otp_aws_dev_db=True,
            raw_otp_approved_db_host="*",
        )
        self.assertFalse(s3_wildcard_host.can_store_raw_otp)

        s3_wrong_host = Settings(
            environment="development",
            database_url="postgresql+psycopg2://user:pass@evcharging-prod.example123.us-east-1.rds.amazonaws.com:5432/postgres",
            store_raw_otp=True,
            raw_otp_dev_db_approved=True,
            allow_raw_otp_aws_dev_db=True,
            raw_otp_approved_db_host=rds_host,
        )
        self.assertFalse(s3_wrong_host.can_store_raw_otp)

        # Blocked in production even when all flags and hostname match
        s3_prod = Settings(
            environment="production",
            database_url=rds_url,
            secret_key="prod-secret",
            store_raw_otp=True,
            raw_otp_dev_db_approved=True,
            allow_raw_otp_aws_dev_db=True,
            raw_otp_approved_db_host=rds_host,
        )
        self.assertFalse(s3_prod.can_store_raw_otp)

        # Allowed ONLY in development with explicit flags and exact hostname match
        s3_approved = Settings(
            environment="development",
            database_url=rds_url,
            store_raw_otp=True,
            raw_otp_dev_db_approved=True,
            allow_raw_otp_aws_dev_db=True,
            raw_otp_approved_db_host=rds_host,
        )
        self.assertTrue(s3_approved.can_store_raw_otp)

        local_pg = "postgresql+psycopg2://user:pass@localhost:5432/evconnect_dev"
        self.assertTrue(is_isolated_dev_database(local_pg))
        s4 = Settings(
            environment="development",
            database_url=local_pg,
            store_raw_otp=True,
            raw_otp_dev_db_approved=True,
        )
        self.assertTrue(s4.can_store_raw_otp)

    def test_otp_lifecycle_mobile_and_email_with_and_without_raw_otp(self) -> None:
        captured: list[tuple[str, str, str]] = []

        def fake_send(contact: str, contact_type: str, code: str) -> str:
            captured.append((contact, contact_type, code))
            return "console"

        with patch("app.api.routes.auth.send_otp", side_effect=fake_send):
            with Session(engine) as session:
                # 1. Default: raw OTP disabled
                res = auth.otp_send(auth.OtpRequest(contact="9876543210", contactType="mobile"), session)
                self.assertEqual(res["delivery"], "console")
                mobile_code = captured[-1][2]

                rec = session.get(OtpCode, "+919876543210")
                self.assertIsNotNone(rec)
                self.assertIsNone(rec.otp)
                self.assertEqual(rec.contact_type, "mobile")
                self.assertFalse(rec.is_verified)
                self.assertIsNone(rec.verified_at)
                self.assertEqual(rec.attempts, 0)
                self.assertAlmostEqual(rec.expires_at - rec.sent_at, auth.OTP_TTL, delta=2.0)

                # Resend cooldown enforced
                with self.assertRaises(HTTPException) as ctx:
                    auth.otp_send(auth.OtpRequest(contact="9876543210", contactType="mobile"), session)
                self.assertEqual(ctx.exception.status_code, 429)

                # Wrong attempt increments attempts
                with self.assertRaises(HTTPException) as ctx:
                    auth.otp_verify(
                        auth.OtpVerifyRequest(contact="9876543210", contactType="mobile", otp="000000" if mobile_code != "000000" else "111111"),
                        session,
                    )
                self.assertEqual(ctx.exception.status_code, 400)
                session.refresh(rec)
                self.assertEqual(rec.attempts, 1)
                self.assertFalse(rec.is_verified)

                # Correct verify marks is_verified=True & verified_at instead of deleting
                verify_res = auth.otp_verify(
                    auth.OtpVerifyRequest(contact="9876543210", contactType="mobile", otp=mobile_code),
                    session,
                )
                self.assertIn("verificationToken", verify_res)
                session.refresh(rec)
                self.assertTrue(rec.is_verified)
                self.assertIsNotNone(rec.verified_at)
                self.assertGreaterEqual(rec.verified_at, rec.sent_at)

                # Reuse of verified OTP is rejected
                with self.assertRaises(HTTPException) as ctx:
                    auth.otp_verify(
                        auth.OtpVerifyRequest(contact="9876543210", contactType="mobile", otp=mobile_code),
                        session,
                    )
                self.assertEqual(ctx.exception.status_code, 400)

                # 2. Generating new OTP resets is_verified, verified_at, attempts; raw OTP enabled in approved isolated DB
                rec.sent_at -= auth.RESEND_COOLDOWN + 5
                session.commit()
                auth.config.settings.store_raw_otp = True
                auth.config.settings.raw_otp_dev_db_approved = True

                auth.otp_send(auth.OtpRequest(contact="9876543210", contactType="mobile"), session)
                new_code = captured[-1][2]
                session.refresh(rec)
                self.assertEqual(rec.otp, new_code)
                self.assertFalse(rec.is_verified)
                self.assertIsNone(rec.verified_at)
                self.assertEqual(rec.attempts, 0)

                # 3. Email OTP verification
                auth.otp_send(auth.OtpRequest(contact="TestUser@Example.com", contactType="email"), session)
                email_code = captured[-1][2]
                email_rec = session.get(OtpCode, "testuser@example.com")
                self.assertIsNotNone(email_rec)
                self.assertEqual(email_rec.contact_type, "email")
                self.assertEqual(email_rec.otp, email_code)

                email_verify = auth.otp_verify(
                    auth.OtpVerifyRequest(contact="testuser@example.com", contactType="email", otp=email_code),
                    session,
                )
                self.assertIn("verificationToken", email_verify)
                self.assertNotIn("otp", email_verify)
                session.refresh(email_rec)
                self.assertTrue(email_rec.is_verified)
                self.assertIsNotNone(email_rec.verified_at)
                # Raw OTP is retained after successful verification while remaining unusable
                self.assertEqual(email_rec.otp, email_code)
                with self.assertRaises(HTTPException) as ctx:
                    auth.otp_verify(
                        auth.OtpVerifyRequest(contact="testuser@example.com", contactType="email", otp=email_code),
                        session,
                    )
                self.assertEqual(ctx.exception.status_code, 400)

                # Raw OTP remains retained after account creation
                auth.register(
                    auth.RegisterRequest(
                        verificationToken=email_verify["verificationToken"],
                        accountType="EV User",
                        name="Email Dev User",
                        email="testuser@example.com",
                        mobile="9876599999",
                        password="Password123",
                        profile={"city": "Pune"},
                    ),
                    session,
                )
                session.refresh(email_rec)
                self.assertEqual(email_rec.otp, email_code)
                self.assertTrue(email_rec.is_verified)

    def test_concurrent_otp_verification_allows_only_one_success(self) -> None:
        captured: list[str] = []

        def fake_send(contact: str, contact_type: str, code: str) -> str:
            captured.append(code)
            return "console"

        with patch("app.api.routes.auth.send_otp", side_effect=fake_send):
            with Session(engine) as session:
                auth.otp_send(auth.OtpRequest(contact="9876543211", contactType="mobile"), session)
            code = captured[-1]

        def attempt_verify(_: int) -> int:
            with Session(engine) as s:
                try:
                    auth.otp_verify(
                        auth.OtpVerifyRequest(contact="9876543211", contactType="mobile", otp=code),
                        s,
                    )
                    return 200
                except HTTPException as exc:
                    return exc.status_code

        with ThreadPoolExecutor(max_workers=8) as pool:
            statuses = list(pool.map(attempt_verify, range(8)))

        self.assertEqual(statuses.count(200), 1)
        self.assertEqual(statuses.count(400), 7)

        with Session(engine) as session:
            rec = session.get(OtpCode, "+919876543211")
            self.assertIsNotNone(rec)
            self.assertTrue(rec.is_verified)
            self.assertIsNotNone(rec.verified_at)

    def test_expiry_and_max_attempts_preserved(self) -> None:
        captured: list[str] = []

        with patch("app.api.routes.auth.send_otp", side_effect=lambda c, t, code: captured.append(code) or "console"):
            with Session(engine) as session:
                auth.otp_send(auth.OtpRequest(contact="9876543212", contactType="mobile"), session)
                code = captured[-1]
                wrong = "000000" if code != "000000" else "111111"

                for _ in range(auth.MAX_ATTEMPTS):
                    with self.assertRaises(HTTPException) as ctx:
                        auth.otp_verify(
                            auth.OtpVerifyRequest(contact="9876543212", contactType="mobile", otp=wrong),
                            session,
                        )
                    self.assertEqual(ctx.exception.status_code, 400)

                # Even with correct code, 6th attempt returns 429
                with self.assertRaises(HTTPException) as ctx:
                    auth.otp_verify(
                        auth.OtpVerifyRequest(contact="9876543212", contactType="mobile", otp=code),
                        session,
                    )
                self.assertEqual(ctx.exception.status_code, 429)

                # Expired OTP check (raw OTP is permanently retained in dev DB while remaining unusable)
                auth.config.settings.store_raw_otp = True
                auth.config.settings.raw_otp_dev_db_approved = True
                auth.otp_send(auth.OtpRequest(contact="9876543213", contactType="mobile"), session)
                exp_code = captured[-1]
                rec = session.get(OtpCode, "+919876543213")
                self.assertEqual(rec.otp, exp_code)
                rec.expires_at = time.time() - 1
                session.commit()
                with self.assertRaises(HTTPException) as ctx:
                    auth.otp_verify(
                        auth.OtpVerifyRequest(contact="9876543213", contactType="mobile", otp=exp_code),
                        session,
                    )
                self.assertEqual(ctx.exception.status_code, 400)
                session.refresh(rec)
                self.assertEqual(rec.otp, exp_code)
                self.assertFalse(rec.is_verified)

                # Abandoned expired raw OTP is also retained (no automatic cleanup) and remains unusable
                auth.otp_send(auth.OtpRequest(contact="9876543214", contactType="mobile"), session)
                abandoned_code = captured[-1]
                abandoned_rec = session.get(OtpCode, "+919876543214")
                self.assertEqual(abandoned_rec.otp, abandoned_code)
                abandoned_rec.expires_at = time.time() - 1
                session.commit()
                auth.otp_send(auth.OtpRequest(contact="9876543215", contactType="mobile"), session)
                session.refresh(abandoned_rec)
                self.assertEqual(abandoned_rec.otp, abandoned_code)
                with self.assertRaises(HTTPException) as ctx:
                    auth.otp_verify(
                        auth.OtpVerifyRequest(contact="9876543214", contactType="mobile", otp=abandoned_code),
                        session,
                    )
                self.assertEqual(ctx.exception.status_code, 400)

    def test_registration_all_account_types_and_password_reset_separation(self) -> None:
        captured: list[tuple[str, str, str]] = []

        with patch(
            "app.api.routes.auth.send_otp",
            side_effect=lambda c, t, code: captured.append((c, t, code)) or "console",
        ):
            with Session(engine) as session:
                # EV User (mobile verified) with full frontend profile fields
                auth.otp_send(auth.OtpRequest(contact="9876500001", contactType="mobile"), session)
                ev_token = auth.otp_verify(
                    auth.OtpVerifyRequest(contact="9876500001", contactType="mobile", otp=captured[-1][2]),
                    session,
                )["verificationToken"]

                ev_profile = {
                    "dateOfBirth": "15/05/1998",
                    "gender": "Female",
                    "vehicleType": "4 Wheeler",
                    "vehicleModel": "Tata Nexon EV",
                    "connectorType": "CCS2",
                    "chargingPreference": "Fast Charging",
                    "address": "12 Green Park, Delhi",
                    "currentAddress": "45 Koramangala, Bengaluru",
                    "city": "Bengaluru",
                    "pinCode": "560034",
                    "profilePhoto": "file:///tmp/photo.jpg",
                }
                ev_res = auth.register(
                    auth.RegisterRequest(
                        verificationToken=ev_token,
                        accountType="EV User",
                        name="Asha Rao",
                        email="asha@example.com",
                        mobile="9876500001",
                        password="Password123",
                        profile=ev_profile,
                    ),
                    session,
                )
                self.assertEqual(ev_res["user"]["accountType"], "EV User")

                # Supplier (email verified) with station + payment methods + encrypted bank + stripped local URI
                auth.otp_send(auth.OtpRequest(contact="supplier@example.com", contactType="email"), session)
                sup_token = auth.otp_verify(
                    auth.OtpVerifyRequest(contact="supplier@example.com", contactType="email", otp=captured[-1][2]),
                    session,
                )["verificationToken"]
                auth.register(
                    auth.RegisterRequest(
                        verificationToken=sup_token,
                        accountType="Supplier",
                        name="Grid Power Co",
                        email="supplier@example.com",
                        mobile="9876500002",
                        password="Password123",
                        profile={
                            "city": "Pune",
                            "pinCode": "411001",
                            "stationName": "Grid Hub",
                            "stationType": "Public",
                            "chargerCount": "4",
                            "chargerType": "DC",
                            "chargerCapacity": "60.5",
                            "paymentMethods": ["UPI", "Bank Transfer"],
                            "accountHolderName": "Grid Power Co",
                            "bankName": "State Bank of India",
                            "ifscCode": "SBIN0001234",
                            "accountNumber": "123456789012",
                            "panNumber": "ABCDE1234F",
                            "aadhaarDocument": "file:///aadhaar.png",
                        },
                    ),
                    session,
                )

                # Driver (mobile verified) with partial fields (missing fields stay NULL)
                auth.otp_send(auth.OtpRequest(contact="9876500003", contactType="mobile"), session)
                drv_token = auth.otp_verify(
                    auth.OtpVerifyRequest(contact="9876500003", contactType="mobile", otp=captured[-1][2]),
                    session,
                )["verificationToken"]
                auth.register(
                    auth.RegisterRequest(
                        verificationToken=drv_token,
                        accountType="Driver",
                        name="Ravi Kumar",
                        email="driver@example.com",
                        mobile="9876500003",
                        password="Password123",
                        profile={
                            "licenseNumber": "ka0120200012345",
                            "city": "Mysuru",
                            "pinCode": "570001",
                            "driverLicenseDocument": "content://media/license.jpg",
                        },
                    ),
                    session,
                )

                # Transactional rollback check: duplicate driving license must not leave an orphan User row
                auth.otp_send(auth.OtpRequest(contact="9876500099", contactType="mobile"), session)
                dup_drv_token = auth.otp_verify(
                    auth.OtpVerifyRequest(contact="9876500099", contactType="mobile", otp=captured[-1][2]),
                    session,
                )["verificationToken"]
                with self.assertRaises(HTTPException) as ctx:
                    auth.register(
                        auth.RegisterRequest(
                            verificationToken=dup_drv_token,
                            accountType="Driver",
                            name="Duplicate License Driver",
                            email="duplicatelic@example.com",
                            mobile="9876500099",
                            password="Password123",
                            profile={"licenseNumber": "KA0120200012345"},
                        ),
                        session,
                    )
                self.assertEqual(ctx.exception.status_code, 409)
                self.assertIsNone(
                    session.scalar(select(User).where(User.email == "duplicatelic@example.com"))
                )

                users = session.scalars(select(User).order_by(User.id)).all()
                self.assertEqual(len(users), 3)
                self.assertEqual([u.account_type for u in users], ["EV User", "Supplier", "Driver"])
                self.assertEqual(users[0].verified_contact_type, "mobile")
                self.assertEqual(users[0].profile, {})
                self.assertEqual(users[1].profile, {})
                self.assertEqual(users[2].profile, {})
                self.assertTrue(verify_password("Password123", users[0].password_hash))
                self.assertGreater(users[0].created_at, 0)
                self.assertEqual(users[1].verified_contact_type, "email")
                self.assertEqual(users[2].verified_contact_type, "mobile")

                # Verify dedicated profile table rows
                ev_row = session.scalar(select(EVUser).where(EVUser.user_id == users[0].id))
                self.assertIsNotNone(ev_row)
                self.assertEqual(ev_row.date_of_birth, date(1998, 5, 15))
                self.assertEqual(ev_row.gender, "Female")
                self.assertIsNone(ev_row.vehicle_type)
                self.assertIsNone(ev_row.vehicle_model)
                self.assertIsNone(ev_row.connector_type)
                self.assertIsNone(ev_row.charging_preference)
                self.assertEqual(ev_row.permanent_address, "12 Green Park, Delhi")
                self.assertEqual(ev_row.current_address, "45 Koramangala, Bengaluru")
                self.assertEqual(ev_row.city, "Bengaluru")
                self.assertEqual(ev_row.pin_code, "560034")
                self.assertIsNone(ev_row.accepted_terms)

                ev_vehicle_row = session.scalar(
                    select(EVUserVehicle).where(EVUserVehicle.user_id == users[0].id)
                )
                self.assertIsNotNone(ev_vehicle_row)
                self.assertEqual(ev_vehicle_row.vehicle_type, "4 Wheeler")
                self.assertEqual(ev_vehicle_row.vehicle_model, "Tata Nexon EV")
                self.assertEqual(ev_vehicle_row.connector_type, "CCS2")
                self.assertEqual(ev_vehicle_row.charging_preference, "Fast Charging")
                self.assertTrue(ev_vehicle_row.is_primary)

                sup_row = session.scalar(select(Supplier).where(Supplier.user_id == users[1].id))
                self.assertIsNotNone(sup_row)
                self.assertEqual(sup_row.city, "Pune")
                for col_name in SUPPLIER_LEGACY_STATION_COLUMNS:
                    self.assertFalse(hasattr(sup_row, col_name))
                self.assertEqual(sup_row.accepted_payment_methods, "UPI, Bank Transfer")
                self.assertEqual(sup_row.approval_status, "pending")
                self.assertIsNone(sup_row.date_of_birth)

                station_row = session.scalar(
                    select(SupplierStation).where(SupplierStation.user_id == users[1].id)
                )
                self.assertIsNotNone(station_row)
                self.assertEqual(station_row.station_name, "Grid Hub")
                self.assertEqual(station_row.station_type, "Public")
                self.assertEqual(station_row.charger_count, 4)
                self.assertAlmostEqual(station_row.charger_capacity_kw, 60.5)
                self.assertEqual(station_row.approval_status, "pending")
                self.assertIsNone(station_row.operating_hours)

                bank_row = session.scalar(
                    select(SupplierBankDetail).where(SupplierBankDetail.user_id == users[1].id)
                )
                self.assertIsNotNone(bank_row)
                self.assertEqual(bank_row.bank_name, "State Bank of India")
                self.assertEqual(bank_row.ifsc_code, "SBIN0001234")
                self.assertEqual(bank_row.account_number_last4, "9012")
                self.assertEqual(bank_row.pan_masked, "XXXXXX234F")
                self.assertNotEqual(bank_row.account_number_encrypted, "123456789012")

                drv_row = session.scalar(select(Driver).where(Driver.user_id == users[2].id))
                self.assertIsNotNone(drv_row)
                self.assertEqual(drv_row.driving_license_number, "KA0120200012345")
                self.assertEqual(drv_row.city, "Mysuru")
                self.assertEqual(drv_row.pin_code, "570001")
                self.assertEqual(drv_row.approval_status, "pending")
                self.assertIsNone(drv_row.license_expiry_date)
                self.assertIsNone(drv_row.emergency_contact_name)
                self.assertIsNone(drv_row.driver_code)

                # Login works for all 3
                login_res = auth.login(auth.LoginRequest(identifier="asha@example.com", password="Password123"), session)
                self.assertIn("accessToken", login_res)

                # Password reset OTP is separated from registration OTP
                auth.password_otp_send(auth.OtpRequest(contact="9876500001", contactType="mobile"), session)
                reset_code = captured[-1][2]
                reset_rec = session.get(OtpCode, "reset:+919876543210")  # ensure not confused
                self.assertIsNone(reset_rec)
                ev_reset_rec = session.get(OtpCode, "reset:+919876500001")
                ev_reg_rec = session.get(OtpCode, "+919876500001")
                self.assertIsNotNone(ev_reset_rec)
                self.assertIsNotNone(ev_reg_rec)
                self.assertTrue(ev_reg_rec.is_verified)  # registration record untouched
                self.assertFalse(ev_reset_rec.is_verified)
                self.assertEqual(ev_reset_rec.contact_type, "mobile")

                # Reset OTP cannot be used for registration verification
                with self.assertRaises(HTTPException):
                    auth.otp_verify(
                        auth.OtpVerifyRequest(contact="9876500001", contactType="mobile", otp=reset_code),
                        session,
                    )

                reset_token = auth.password_otp_verify(
                    auth.OtpVerifyRequest(contact="9876500001", contactType="mobile", otp=reset_code),
                    session,
                )["resetToken"]
                session.refresh(ev_reset_rec)
                self.assertTrue(ev_reset_rec.is_verified)
                self.assertIsNotNone(ev_reset_rec.verified_at)

                # Reuse of reset OTP is blocked
                with self.assertRaises(HTTPException):
                    auth.password_otp_verify(
                        auth.OtpVerifyRequest(contact="9876500001", contactType="mobile", otp=reset_code),
                        session,
                    )

                auth.password_reset(auth.PasswordResetRequest(resetToken=reset_token, password="NewPassword123"), session)
                with self.assertRaises(HTTPException):
                    auth.login(auth.LoginRequest(identifier="9876500001", password="Password123"), session)
                new_login = auth.login(auth.LoginRequest(identifier="9876500001", password="NewPassword123"), session)
                self.assertEqual(new_login["user"]["id"], users[0].id)

    def test_non_destructive_migration_preserves_existing_records(self) -> None:
        with tempfile.TemporaryDirectory() as mig_dir:
            mig_db = Path(mig_dir) / "legacy.db"
            conn = sqlite3.connect(mig_db)
            conn.executescript(
                """
                CREATE TABLE users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    account_type VARCHAR NOT NULL,
                    name VARCHAR NOT NULL,
                    email VARCHAR NOT NULL UNIQUE,
                    mobile VARCHAR NOT NULL UNIQUE,
                    password_hash VARCHAR NOT NULL,
                    verified_contact_type VARCHAR NOT NULL,
                    profile JSON NOT NULL,
                    created_at DOUBLE NOT NULL
                );
                CREATE TABLE otp_codes (
                    contact VARCHAR NOT NULL PRIMARY KEY,
                    code_hash VARCHAR NOT NULL,
                    expires_at DOUBLE NOT NULL,
                    sent_at DOUBLE NOT NULL,
                    attempts INTEGER NOT NULL
                );
                CREATE TABLE supplier_registrations (
                    id INTEGER NOT NULL PRIMARY KEY,
                    station_name VARCHAR
                );
                CREATE TABLE supplier_documents (
                    id INTEGER NOT NULL PRIMARY KEY,
                    doc_type VARCHAR
                );
                INSERT INTO supplier_registrations (id, station_name) VALUES (1, 'Legacy Reg Row');
                INSERT INTO supplier_documents (id, doc_type) VALUES (1, 'PAN');
                INSERT INTO users (id, account_type, name, email, mobile, password_hash, verified_contact_type, profile, created_at)
                VALUES
                    (1, 'EV User', 'Existing User', 'existing@example.com', '+919876543210', 'salt$hash', 'mobile', '{"city":"Delhi","dateOfBirth":"19/08/1995","vehicleType":"4 Wheeler"}', 1700000000.0),
                    (2, 'Supplier', 'Existing Supplier', 'sup@example.com', '+919876543211', 'salt$hash2', 'email', '{"stationName":"Solar Hub","chargerCount":"2","paymentMethods":["UPI","Bank Transfer"],"accountNumber":"999999999","panNumber":"ABCDE1234F","aadhaarDocument":"file:///doc.jpg"}', 1700000050.0),
                    (3, 'Driver', 'Existing Driver', 'drv@example.com', '+919876543212', 'salt$hash3', 'mobile', '{"licenseNumber":"MH1220200001111","licenseExpiry":"2030-12-31","licenseImage":"content://drv.jpg"}', 1700000100.0);
                INSERT INTO otp_codes (contact, code_hash, expires_at, sent_at, attempts)
                VALUES
                    ('+919999988888', 'hash_mobile', 1700000300.0, 1700000000.0, 1),
                    ('reset:existing@example.com', 'hash_email', 1700000400.0, 1700000100.0, 0);
                """
            )
            conn.commit()
            conn.close()

            mig_url = f"sqlite:///{mig_db.as_posix()}"
            # Dry-run makes no changes
            run_migration(mig_url, dry_run=True)
            conn = sqlite3.connect(mig_db)
            cols_before = {r[1] for r in conn.execute("PRAGMA table_info(otp_codes)").fetchall()}
            conn.close()
            self.assertEqual(cols_before, {"contact", "code_hash", "expires_at", "sent_at", "attempts"})

            # Execute migration and verify idempotency
            run_migration(mig_url, dry_run=False)
            run_migration(mig_url, dry_run=False)

            conn = sqlite3.connect(mig_db)
            users_rows = conn.execute("SELECT id, name, email FROM users").fetchall()
            otp_rows = conn.execute(
                "SELECT contact, otp, code_hash, contact_type, is_verified, verified_at, attempts FROM otp_codes ORDER BY contact"
            ).fetchall()
            conn.close()

            self.assertEqual(
                users_rows,
                [
                    (1, "Existing User", "existing@example.com"),
                    (2, "Existing Supplier", "sup@example.com"),
                    (3, "Existing Driver", "drv@example.com"),
                ],
            )
            self.assertEqual(
                otp_rows,
                [
                    ("+919999988888", None, "hash_mobile", "mobile", 0, None, 1),
                    ("reset:existing@example.com", None, "hash_email", "email", 0, None, 0),
                ],
            )

            # Verify backfilled profile tables & views
            conn = sqlite3.connect(mig_db)
            ev_rows = conn.execute(
                "SELECT user_id, date_of_birth, vehicle_type, city, pin_code FROM ev_users"
            ).fetchall()
            ev_vehicle_rows = conn.execute(
                "SELECT user_id, vehicle_type, vehicle_model, connector_type, is_primary FROM ev_user_vehicles"
            ).fetchall()
            sup_rows = conn.execute(
                "SELECT user_id, accepted_payment_methods, approval_status FROM suppliers"
            ).fetchall()
            station_rows = conn.execute(
                "SELECT user_id, station_name, charger_count, approval_status FROM supplier_stations"
            ).fetchall()
            legacy_reg_rows = conn.execute(
                "SELECT id, station_name FROM supplier_registrations"
            ).fetchall()
            legacy_doc_rows = conn.execute(
                "SELECT id, doc_type FROM supplier_documents"
            ).fetchall()
            drv_rows = conn.execute(
                "SELECT user_id, driving_license_number, license_expiry_date, emergency_contact_name FROM drivers"
            ).fetchall()
            ev_view_cols = [d[0] for d in conn.execute("SELECT * FROM ev_users_view").description]
            sup_view_cols = [d[0] for d in conn.execute("SELECT * FROM suppliers_view").description]
            drv_view_cols = [d[0] for d in conn.execute("SELECT * FROM drivers_view").description]
            ev_view_rows = conn.execute(
                "SELECT user_id, name, email, mobile, city FROM ev_users_view"
            ).fetchall()
            sup_view_rows = conn.execute(
                "SELECT user_id, name, email, station_name FROM suppliers_view"
            ).fetchall()
            drv_view_rows = conn.execute(
                "SELECT user_id, name, email, driving_license_number FROM drivers_view"
            ).fetchall()
            conn.close()

            self.assertEqual(ev_rows, [(1, "1995-08-19", "4 Wheeler", "Delhi", None)])
            self.assertEqual(ev_vehicle_rows, [(1, "4 Wheeler", None, None, 1)])
            self.assertEqual(sup_rows, [(2, "UPI, Bank Transfer", "pending")])
            self.assertEqual(station_rows, [(2, "Solar Hub", 2, "pending")])
            self.assertEqual(legacy_reg_rows, [(1, "Legacy Reg Row")])
            self.assertEqual(legacy_doc_rows, [(1, "PAN")])
            self.assertEqual(drv_rows, [(3, "MH1220200001111", "2030-12-31", None)])
            for view_cols in (ev_view_cols, sup_view_cols, drv_view_cols):
                self.assertNotIn("password_hash", view_cols)
            self.assertEqual(ev_view_rows, [(1, "Existing User", "existing@example.com", "+919876543210", "Delhi")])
            self.assertEqual(sup_view_rows, [(2, "Existing Supplier", "sup@example.com", "Solar Hub")])
            self.assertEqual(drv_view_rows, [(3, "Existing Driver", "drv@example.com", "MH1220200001111")])

            # Verify PostgreSQL SQL migration files
            sql_002 = (BACKEND_DIR / "migrations" / "002_create_profile_tables_and_views.sql").read_text(
                encoding="utf-8"
            )
            sql_002_no_comments = "\n".join(
                line for line in sql_002.splitlines() if not line.lstrip().startswith("--")
            ).upper()
            self.assertNotIn("DROP ", sql_002_no_comments)
            self.assertNotIn("TRUNCATE ", sql_002_no_comments)
            self.assertNotIn("PASSWORD_HASH", sql_002_no_comments)
            for name in ("ev_users", "suppliers", "drivers", "ev_users_view", "suppliers_view", "drivers_view"):
                self.assertIn(name, sql_002)

            sql_003 = (BACKEND_DIR / "migrations" / "003_split_supplier_tables.sql").read_text(
                encoding="utf-8"
            )
            sql_003_no_comments = "\n".join(
                line for line in sql_003.splitlines() if not line.lstrip().startswith("--")
            ).upper()
            self.assertNotIn("DROP ", sql_003_no_comments)
            self.assertNotIn("TRUNCATE ", sql_003_no_comments)
            for name in (
                "supplier_stations",
                "supplier_bank_details",
                "REFERENCES users(id) ON DELETE CASCADE",
                "account_number_encrypted",
                "account_number_hmac",
            ):
                self.assertIn(name, sql_003)

            sql_004 = (BACKEND_DIR / "migrations" / "004_split_ev_user_vehicles.sql").read_text(
                encoding="utf-8"
            )
            sql_004_no_comments = "\n".join(
                line for line in sql_004.splitlines() if not line.lstrip().startswith("--")
            ).upper()
            self.assertNotIn("DROP ", sql_004_no_comments)
            self.assertNotIn("TRUNCATE ", sql_004_no_comments)
            for name in (
                "ev_user_vehicles",
                "REFERENCES users(id) ON DELETE CASCADE",
                "vehicle_brand",
                "registration_number",
                "battery_capacity_kwh",
                "is_primary",
            ):
                self.assertIn(name, sql_004)

            # RDS safety check
            with self.assertRaises(RuntimeError):
                run_migration(
                    "postgresql+psycopg2://u:p@evcharging-db.ci1wmy2u65bv.us-east-1.rds.amazonaws.com:5432/postgres",
                    dry_run=False,
                    confirm_rds=False,
                )

            # Verify PostgreSQL SQL migration file & psycopg2 availability
            import psycopg2  # noqa: F401

            sql_file = BACKEND_DIR / "migrations" / "001_update_otp_codes.sql"
            sql_text = sql_file.read_text(encoding="utf-8")
            sql_upper = sql_text.upper()
            self.assertNotIn("DROP ", sql_upper)
            self.assertNotIn("TRUNCATE ", sql_upper)
            self.assertNotIn("ALTER TABLE USERS", sql_upper)
            for col in ("otp", "contact_type", "is_verified", "verified_at"):
                self.assertIn(col, sql_text)

    def test_http_end_to_end_concurrent_and_registration(self) -> None:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"

            def post_json(path: str, payload: dict) -> tuple[int, dict]:
                req = urllib.request.Request(
                    f"{base_url}{path}",
                    data=json.dumps(payload).encode(),
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            captured: list[str] = []
            with patch("app.api.routes.auth.send_otp", side_effect=lambda c, t, code: captured.append(code) or "console"):
                status, data = post_json("/auth/otp/send", {"contact": "9876540001", "contactType": "mobile"})
                self.assertEqual(status, 200)
                self.assertEqual(data["delivery"], "console")
                otp_code = captured[-1]

                # Concurrent HTTP verification requests
                with ThreadPoolExecutor(max_workers=6) as pool:
                    results = list(
                        pool.map(
                            lambda _: post_json(
                                "/auth/otp/verify",
                                {"contact": "9876540001", "contactType": "mobile", "otp": otp_code},
                            ),
                            range(6),
                        )
                    )
                successes = [r for r in results if r[0] == 200]
                failures = [r for r in results if r[0] == 400]
                self.assertEqual(len(successes), 1)
                self.assertEqual(len(failures), 5)
                token = successes[0][1]["verificationToken"]

                status, reg_data = post_json(
                    "/auth/register",
                    {
                        "verificationToken": token,
                        "accountType": "EV User",
                        "name": "Http Test User",
                        "email": "httptest@example.com",
                        "mobile": "+919876540001",
                        "password": "Password123",
                        "profile": {
                            "dateOfBirth": "01/01/1995",
                            "gender": "Male",
                            "vehicleType": "4 Wheeler",
                            "vehicleModel": "MG ZS EV",
                            "connectorType": "CCS2",
                            "chargingPreference": "Both",
                            "address": "10 Main Rd",
                            "currentAddress": "20 Park Ave",
                            "city": "Chennai",
                            "pinCode": "600001",
                        },
                    },
                )
                self.assertEqual(status, 201)
                self.assertEqual(reg_data["user"]["accountType"], "EV User")

                status, login_data = post_json(
                    "/auth/login",
                    {"identifier": "httptest@example.com", "password": "Password123"},
                )
                self.assertEqual(status, 200)
                self.assertIn("accessToken", login_data)
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_supplier_split_registration_encryption_and_rollback(self) -> None:
        captured: list[str] = []
        with Session(engine) as session:
            with patch(
                "app.api.routes.auth.send_otp",
                side_effect=lambda c, t, code: captured.append(code) or "console",
            ):
                auth.otp_send(auth.OtpRequest(contact="split@example.com", contactType="email"), session)
                sup_token = auth.otp_verify(
                    auth.OtpVerifyRequest(
                        contact="split@example.com", contactType="email", otp=captured[-1]
                    ),
                    session,
                )["verificationToken"]

                # Missing encryption keys must reject sensitive bank submission cleanly and roll back
                with patch.object(config.settings, "bank_encryption_key", ""):
                    with self.assertRaises(HTTPException) as ctx:
                        auth.register(
                            auth.RegisterRequest(
                                verificationToken=sup_token,
                                accountType="Supplier",
                                name="Blocked Supplier",
                                email="split@example.com",
                                mobile="9876511111",
                                password="Password123",
                                profile={"city": "Hyderabad", "stationName": "Temp Hub"},
                                bankAccounts=[
                                    {
                                        "accountHolderName": "Blocked Supplier",
                                        "bankName": "HDFC Bank",
                                        "ifscCode": "HDFC0001234",
                                        "accountNumber": "123456789012",
                                        "panNumber": "ABCDE1234F",
                                    }
                                ],
                            ),
                            session,
                        )
                    self.assertEqual(ctx.exception.status_code, 503)

                # Atomic rollback: no User, Supplier, SupplierStation, or SupplierBankDetail left behind
                self.assertIsNone(
                    session.scalar(select(User).where(User.email == "split@example.com"))
                )
                self.assertEqual(session.scalars(select(Supplier)).all(), [])
                self.assertEqual(session.scalars(select(SupplierStation)).all(), [])
                self.assertEqual(session.scalars(select(SupplierBankDetail)).all(), [])

                # Same encryption and HMAC key must also be rejected
                with patch.object(
                    config.settings, "bank_hmac_key", config.settings.bank_encryption_key
                ):
                    with self.assertRaises(HTTPException) as ctx_same:
                        auth.register(
                            auth.RegisterRequest(
                                verificationToken=sup_token,
                                accountType="Supplier",
                                name="Same Key Supplier",
                                email="split@example.com",
                                mobile="9876511111",
                                password="Password123",
                                bankAccounts=[
                                    {
                                        "accountHolderName": "Same Key Supplier",
                                        "bankName": "HDFC Bank",
                                        "ifscCode": "HDFC0001234",
                                        "accountNumber": "123456789012",
                                    }
                                ],
                            ),
                            session,
                        )
                    self.assertEqual(ctx_same.exception.status_code, 503)

                # Valid multi-station, multi-bank single-transaction registration
                res = auth.register(
                    auth.RegisterRequest(
                        verificationToken=sup_token,
                        accountType="Supplier",
                        name="Multi Supplier",
                        email="split@example.com",
                        mobile="9876511111",
                        password="Password123",
                        profile={
                            "city": "Hyderabad",
                            "pinCode": "500081",
                            "paymentMethods": ["UPI", "Card"],
                        },
                        stations=[
                            {
                                "stationName": "Hitech Hub",
                                "stationCity": "Hyderabad",
                                "chargerCount": 6,
                                "chargerCapacityKw": 120.0,
                            },
                            {
                                "stationName": "Gachibowli Hub",
                                "stationCity": "Hyderabad",
                                "chargerCount": 4,
                                "chargerCapacityKw": 60.0,
                            },
                        ],
                        bankAccounts=[
                            {
                                "accountHolderName": "Multi Supplier",
                                "bankName": "HDFC Bank",
                                "ifscCode": "HDFC0001234",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "panNumber": "ABCDE1234F",
                            },
                            {
                                "accountHolderName": "Multi Supplier Corp",
                                "bankName": "ICICI Bank",
                                "accountType": "current",
                                "ifscCode": "ICIC0004321",
                                "accountNumber": "987654321098",
                                "panNumber": "FGHIJ5678K",
                            },
                        ],
                    ),
                    session,
                )
                user_id = res["user"]["id"]
                user = session.get(User, user_id)
                self.assertIsNotNone(user)
                self.assertIsNotNone(user.supplier_profile)
                self.assertEqual(len(user.supplier_stations), 2)
                self.assertEqual(len(user.supplier_bank_details), 2)
                self.assertTrue(all(st.user_id == user_id for st in user.supplier_stations))
                self.assertTrue(all(bk.user_id == user_id for bk in user.supplier_bank_details))
                for col_name in SUPPLIER_LEGACY_STATION_COLUMNS:
                    self.assertFalse(hasattr(user.supplier_profile, col_name))
                self.assertEqual(user.supplier_profile.accepted_payment_methods, "UPI, Card")

                bank1, bank2 = sorted(user.supplier_bank_details, key=lambda b: b.id)
                self.assertTrue(bank1.is_primary)
                self.assertFalse(bank2.is_primary)
                self.assertEqual(bank1.account_number_last4, "9012")
                self.assertEqual(bank1.pan_masked, "XXXXXX234F")
                self.assertEqual(
                    decrypt_bank_field(bank1.account_number_encrypted, user_id, "account_number"),
                    "123456789012",
                )
                self.assertEqual(
                    decrypt_bank_field(bank1.pan_number_encrypted, user_id, "pan_number"),
                    "ABCDE1234F",
                )
                self.assertEqual(
                    bank1.account_number_hmac,
                    hmac_bank_field("123456789012", "account_number"),
                )

                # Verify zero plaintext leaks anywhere in SQLite database file rows
                conn = sqlite3.connect(_TEST_DB_PATH)
                raw_dump = json.dumps(
                    {
                        "users": conn.execute("SELECT * FROM users").fetchall(),
                        "suppliers": conn.execute("SELECT * FROM suppliers").fetchall(),
                        "banks": conn.execute("SELECT * FROM supplier_bank_details").fetchall(),
                    }
                )
                conn.close()
                self.assertNotIn("123456789012", raw_dump)
                self.assertNotIn("987654321098", raw_dump)
                self.assertNotIn("ABCDE1234F", raw_dump)
                self.assertNotIn("FGHIJ5678K", raw_dump)

    def test_supplier_jwt_auth_ownership_and_cross_account_isolation(self) -> None:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            captured: list[str] = []
            with patch(
                "app.api.routes.auth.send_otp",
                side_effect=lambda c, t, code: captured.append(code) or "console",
            ):
                def register_and_login(
                    account_type: str, name: str, email: str, mobile: str
                ) -> tuple[int, str]:
                    st, _ = request_json(
                        "POST", "/auth/otp/send", {"contact": email, "contactType": "email"}
                    )
                    self.assertEqual(st, 200)
                    st, v = request_json(
                        "POST",
                        "/auth/otp/verify",
                        {"contact": email, "contactType": "email", "otp": captured[-1]},
                    )
                    self.assertEqual(st, 200)
                    reg_payload: dict = {
                        "verificationToken": v["verificationToken"],
                        "accountType": account_type,
                        "name": name,
                        "email": email,
                        "mobile": mobile,
                        "password": "Password123",
                    }
                    if account_type == "Supplier":
                        reg_payload["bankAccounts"] = [
                            {
                                "accountHolderName": name,
                                "bankName": "HDFC Bank",
                                "ifscCode": "HDFC0001234",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "panNumber": "ABCDE1234F",
                                "isPrimary": True,
                            }
                        ]
                    st, reg = request_json("POST", "/auth/register", reg_payload)
                    self.assertEqual(st, 201)
                    st, log = request_json(
                        "POST",
                        "/auth/login",
                        {"identifier": email, "password": "Password123"},
                    )
                    self.assertEqual(st, 200)
                    return reg["user"]["id"], log["accessToken"]

                sup_a_id, sup_a_token = register_and_login(
                    "Supplier", "Supplier A", "supa@example.com", "9876520001"
                )
                sup_b_id, sup_b_token = register_and_login(
                    "Supplier", "Supplier B", "supb@example.com", "9876520002"
                )
                _, ev_token = register_and_login(
                    "EV User", "Regular EV", "regev@example.com", "9876520003"
                )

            # Unauthenticated & non-Supplier access rejected
            st, _ = request_json("GET", "/suppliers/me")
            self.assertEqual(st, 401)
            st, _ = request_json("GET", "/suppliers/me", token=ev_token)
            self.assertEqual(st, 403)

            # Client cannot spoof userId
            st, _ = request_json(
                "POST",
                "/suppliers/stations",
                {"stationName": "Spoof Station", "userId": sup_b_id},
                token=sup_a_token,
            )
            self.assertEqual(st, 422)

            # Supplier A creates station & bank detail
            st, st_res = request_json(
                "POST",
                "/suppliers/stations",
                {"stationName": "Alpha Station", "stationCity": "Bengaluru", "chargerCount": 3},
                token=sup_a_token,
            )
            self.assertEqual(st, 201)
            station_id = st_res["station"]["id"]
            self.assertEqual(st_res["station"]["userId"], sup_a_id)

            st, bk_res = request_json(
                "POST",
                "/suppliers/bank-details",
                {
                    "accountHolderName": "Supplier A",
                    "bankName": "Axis Bank",
                    "ifscCode": "UTIB0001234",
                    "accountNumber": "111122223333",
                    "confirmAccountNumber": "111122223333",
                    "panNumber": "PQRST6789L",
                },
                token=sup_a_token,
            )
            self.assertEqual(st, 201)
            bank_id = bk_res["bankDetail"]["id"]
            self.assertEqual(bk_res["bankDetail"]["userId"], sup_a_id)
            self.assertEqual(bk_res["bankDetail"]["accountNumberLast4"], "3333")
            self.assertEqual(bk_res["bankDetail"]["accountNumberMasked"], "****3333")
            self.assertEqual(bk_res["bankDetail"]["panMasked"], "XXXXXX789L")
            self.assertNotIn("111122223333", json.dumps(bk_res))
            self.assertNotIn("PQRST6789L", json.dumps(bk_res))

            # Cross-account access from Supplier B is blocked
            self.assertEqual(
                request_json("GET", f"/suppliers/stations/{station_id}", token=sup_b_token)[0], 404
            )
            self.assertEqual(
                request_json(
                    "PATCH",
                    f"/suppliers/stations/{station_id}",
                    {"stationName": "Hacked"},
                    token=sup_b_token,
                )[0],
                404,
            )
            self.assertEqual(
                request_json("DELETE", f"/suppliers/stations/{station_id}", token=sup_b_token)[0],
                404,
            )
            self.assertEqual(
                request_json("GET", f"/suppliers/bank-details/{bank_id}", token=sup_b_token)[0], 404
            )
            self.assertEqual(
                request_json("DELETE", f"/suppliers/bank-details/{bank_id}", token=sup_b_token)[0],
                404,
            )

            # Supplier A still sees unmodified data via /me
            st, me_res = request_json("GET", "/suppliers/me", token=sup_a_token)
            self.assertEqual(st, 200)
            self.assertEqual(me_res["user"]["id"], sup_a_id)
            self.assertEqual([s["stationName"] for s in me_res["stations"]], ["Alpha Station"])
            self.assertEqual(
                [b["accountNumberLast4"] for b in me_res["bankDetails"]], ["9012", "3333"]
            )
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_ev_user_vehicle_migration_partial_records_and_idempotency(self) -> None:
        with tempfile.TemporaryDirectory() as mig_dir:
            mig_db = Path(mig_dir) / "ev_vehicles_mig.db"
            conn = sqlite3.connect(mig_db)
            conn.executescript(
                """
                CREATE TABLE users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    account_type VARCHAR NOT NULL,
                    name VARCHAR NOT NULL,
                    email VARCHAR NOT NULL UNIQUE,
                    mobile VARCHAR NOT NULL UNIQUE,
                    password_hash VARCHAR NOT NULL,
                    verified_contact_type VARCHAR NOT NULL,
                    profile JSON NOT NULL,
                    created_at DOUBLE NOT NULL
                );
                CREATE TABLE otp_codes (
                    contact VARCHAR NOT NULL PRIMARY KEY,
                    otp VARCHAR(6),
                    code_hash VARCHAR NOT NULL,
                    contact_type VARCHAR NOT NULL,
                    is_verified BOOLEAN NOT NULL DEFAULT 0,
                    expires_at DOUBLE NOT NULL,
                    sent_at DOUBLE NOT NULL,
                    verified_at DOUBLE,
                    attempts INTEGER NOT NULL DEFAULT 0
                );
                CREATE TABLE ev_users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE,
                    gender VARCHAR(32),
                    vehicle_type VARCHAR(32),
                    vehicle_model VARCHAR(100),
                    connector_type VARCHAR(32),
                    charging_preference VARCHAR(32),
                    permanent_address TEXT,
                    current_address TEXT,
                    city VARCHAR(100),
                    pin_code VARCHAR(6),
                    accepted_terms BOOLEAN,
                    created_at FLOAT NOT NULL,
                    updated_at FLOAT NOT NULL
                );
                INSERT INTO users (id, account_type, name, email, mobile, password_hash, verified_contact_type, profile, created_at)
                VALUES
                    (10, 'EV User', 'Complete EV', 'complete@example.com', '+919800000010', 'h', 'mobile', '{}', 1700000010.0),
                    (11, 'EV User', 'Partial Model EV', 'partial1@example.com', '+919800000011', 'h', 'mobile', '{}', 1700000011.0),
                    (12, 'EV User', 'Partial Connector EV', 'partial2@example.com', '+919800000012', 'h', 'email', '{}', 1700000012.0),
                    (13, 'EV User', 'No Vehicle EV', 'noneev@example.com', '+919800000013', 'h', 'mobile', '{}', 1700000013.0);
                INSERT INTO ev_users (id, user_id, vehicle_type, vehicle_model, connector_type, charging_preference, city, created_at, updated_at)
                VALUES
                    (1, 10, '4 Wheeler', 'Tata Nexon EV', 'CCS2', 'Fast Charging', 'Pune', 1700000010.0, 1700000010.0),
                    (2, 11, NULL, 'Ather 450X', NULL, NULL, 'Bengaluru', 1700000011.0, 1700000011.0),
                    (3, 12, '  ', NULL, 'Type 2', NULL, 'Chennai', 1700000012.0, 1700000012.0),
                    (4, 13, '   ', NULL, NULL, NULL, 'Delhi', 1700000013.0, 1700000013.0);
                """
            )
            conn.commit()
            conn.close()

            mig_url = f"sqlite:///{mig_db.as_posix()}"
            dry_buf = io.StringIO()
            with redirect_stdout(dry_buf):
                run_migration(mig_url, dry_run=True)
            self.assertIn("[DRY-RUN] Would backfill 3 EV user vehicle record(s).", dry_buf.getvalue())

            # Dry-run performed zero DB writes (destination table still absent)
            conn = sqlite3.connect(mig_db)
            tables_after_dry = {
                r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
            }
            conn.close()
            self.assertNotIn("ev_user_vehicles", tables_after_dry)

            run_migration(mig_url, dry_run=False)
            run_migration(mig_url, dry_run=False)

            conn = sqlite3.connect(mig_db)
            migrated = conn.execute(
                """
                SELECT user_id, vehicle_type, vehicle_model, connector_type, charging_preference, is_primary
                FROM ev_user_vehicles
                ORDER BY user_id
                """
            ).fetchall()
            legacy_cols = conn.execute(
                "SELECT user_id, vehicle_type, vehicle_model FROM ev_users ORDER BY user_id"
            ).fetchall()
            view_rows = conn.execute(
                "SELECT user_id, name, vehicle_model FROM ev_users_view ORDER BY user_id"
            ).fetchall()
            conn.close()

            self.assertEqual(
                migrated,
                [
                    (10, "4 Wheeler", "Tata Nexon EV", "CCS2", "Fast Charging", 1),
                    (11, None, "Ather 450X", None, None, 1),
                    (12, None, None, "Type 2", None, 1),
                ],
            )
            # Legacy vehicle columns on ev_users and ev_users_view are preserved untouched
            self.assertEqual(
                legacy_cols,
                [
                    (10, "4 Wheeler", "Tata Nexon EV"),
                    (11, None, "Ather 450X"),
                    (12, "  ", None),
                    (13, "   ", None),
                ],
            )
            self.assertEqual(
                view_rows,
                [
                    (10, "Complete EV", "Tata Nexon EV"),
                    (11, "Partial Model EV", "Ather 450X"),
                    (12, "Partial Connector EV", None),
                    (13, "No Vehicle EV", None),
                ],
            )

    def test_ev_user_vehicle_registration_transaction_and_jwt_apis(self) -> None:
        captured: list[str] = []
        with Session(engine) as session:
            with patch(
                "app.api.routes.auth.send_otp",
                side_effect=lambda c, t, code: captured.append(code) or "console",
            ):
                # Atomic rollback when invalid battery capacity is provided on registration
                auth.otp_send(auth.OtpRequest(contact="evmulti@example.com", contactType="email"), session)
                ev_token = auth.otp_verify(
                    auth.OtpVerifyRequest(
                        contact="evmulti@example.com", contactType="email", otp=captured[-1]
                    ),
                    session,
                )["verificationToken"]

                with self.assertRaises(HTTPException) as bad_ctx:
                    auth.register(
                        auth.RegisterRequest(
                            verificationToken=ev_token,
                            accountType="EV User",
                            name="Rollback EV User",
                            email="evmulti@example.com",
                            mobile="9876530001",
                            password="Password123",
                            profile={"city": "Hyderabad"},
                            vehicles=[
                                {
                                    "vehicleBrand": "Tata",
                                    "vehicleModel": "Tiago EV",
                                    "batteryCapacityKwh": -10,
                                }
                            ],
                        ),
                        session,
                    )
                self.assertEqual(bad_ctx.exception.status_code, 422)
                self.assertIsNone(
                    session.scalar(select(User).where(User.email == "evmulti@example.com"))
                )
                self.assertEqual(session.scalars(select(EVUser)).all(), [])
                self.assertEqual(session.scalars(select(EVUserVehicle)).all(), [])

                # Register EV User with multiple vehicles in a single transaction
                reg_res = auth.register(
                    auth.RegisterRequest(
                        verificationToken=ev_token,
                        accountType="EV User",
                        name="Multi Vehicle Owner",
                        email="evmulti@example.com",
                        mobile="9876530001",
                        password="Password123",
                        profile={"city": "Hyderabad", "pinCode": "500081"},
                        vehicles=[
                            {
                                "vehicleType": "Car",
                                "brand": "Tata",
                                "model": "Nexon EV",
                                "registration": "ts09ab1234",
                                "evType": "Electric",
                                "batteryCapacity": "40.5",
                                "connectorType": "CCS2",
                                "chargingPreference": "Fast Charging",
                            },
                            {
                                "vehicleType": "Bike",
                                "vehicleBrand": "Ather",
                                "vehicleModel": "450X",
                                "registrationNumber": "TS09CD5678",
                                "evType": "Electric",
                                "batteryCapacityKwh": 3.7,
                                "connectorType": "Type 2",
                            },
                        ],
                    ),
                    session,
                )
                owner_id = reg_res["user"]["id"]
                owner = session.get(User, owner_id)
                self.assertIsNotNone(owner)
                self.assertIsNotNone(owner.ev_user_profile)
                self.assertEqual(len(owner.ev_user_vehicles), 2)
                self.assertTrue(all(v.user_id == owner_id for v in owner.ev_user_vehicles))
                self.assertIsNone(owner.ev_user_profile.vehicle_model)
                v1, v2 = sorted(owner.ev_user_vehicles, key=lambda v: v.id)
                self.assertEqual(v1.vehicle_brand, "Tata")
                self.assertEqual(v1.registration_number, "TS09AB1234")
                self.assertAlmostEqual(v1.battery_capacity_kwh, 40.5)
                self.assertTrue(v1.is_primary)
                self.assertFalse(v2.is_primary)

        # Now test HTTP JWT-authenticated /api/v1/ev-users/vehicles endpoints
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            # Login existing EV User A
            st, login_a = request_json(
                "POST",
                "/auth/login",
                {"identifier": "evmulti@example.com", "password": "Password123"},
            )
            self.assertEqual(st, 200)
            ev_a_token = login_a["accessToken"]

            with patch(
                "app.api.routes.auth.send_otp",
                side_effect=lambda c, t, code: captured.append(code) or "console",
            ):
                def register_and_login(
                    account_type: str, name: str, email: str, mobile: str
                ) -> tuple[int, str]:
                    st_s, _ = request_json(
                        "POST", "/auth/otp/send", {"contact": email, "contactType": "email"}
                    )
                    self.assertEqual(st_s, 200)
                    st_v, v = request_json(
                        "POST",
                        "/auth/otp/verify",
                        {"contact": email, "contactType": "email", "otp": captured[-1]},
                    )
                    self.assertEqual(st_v, 200)
                    reg_payload: dict = {
                        "verificationToken": v["verificationToken"],
                        "accountType": account_type,
                        "name": name,
                        "email": email,
                        "mobile": mobile,
                        "password": "Password123",
                    }
                    if account_type == "Supplier":
                        reg_payload["bankAccounts"] = [
                            {
                                "accountHolderName": name,
                                "bankName": "HDFC Bank",
                                "ifscCode": "HDFC0001234",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "panNumber": "ABCDE1234F",
                                "isPrimary": True,
                            }
                        ]
                    st_r, reg = request_json("POST", "/auth/register", reg_payload)
                    self.assertEqual(st_r, 201)
                    st_l, log = request_json(
                        "POST",
                        "/auth/login",
                        {"identifier": email, "password": "Password123"},
                    )
                    self.assertEqual(st_l, 200)
                    return reg["user"]["id"], log["accessToken"]

                ev_b_id, ev_b_token = register_and_login(
                    "EV User", "Second EV User", "evb@example.com", "9876530002"
                )
                _, sup_token = register_and_login(
                    "Supplier", "Supplier Blocked", "supblock@example.com", "9876530003"
                )
                _, drv_token = register_and_login(
                    "Driver", "Driver Blocked", "drvblock@example.com", "9876530004"
                )

            # Unauthenticated and non-EV User accounts rejected
            self.assertEqual(request_json("GET", "/ev-users/vehicles")[0], 401)
            self.assertEqual(request_json("GET", "/ev-users/vehicles", token=sup_token)[0], 403)
            self.assertEqual(request_json("GET", "/ev-users/vehicles", token=drv_token)[0], 403)

            # Client cannot spoof userId
            self.assertEqual(
                request_json(
                    "POST",
                    "/ev-users/vehicles",
                    {"vehicleModel": "BYD Atto 3", "userId": ev_b_id},
                    token=ev_a_token,
                )[0],
                422,
            )

            # Empty payload rejected
            self.assertEqual(
                request_json("POST", "/ev-users/vehicles", {}, token=ev_a_token)[0], 422
            )

            # List existing 2 vehicles for EV User A
            st, list_res = request_json("GET", "/ev-users/vehicles", token=ev_a_token)
            self.assertEqual(st, 200)
            self.assertEqual(len(list_res["vehicles"]), 2)
            primary_id = list_res["vehicles"][0]["id"]

            # Create a 3rd vehicle (using AddVehiclescreen field aliases) and make it primary
            st, created = request_json(
                "POST",
                "/ev-users/vehicles",
                {
                    "vehicleType": "Car",
                    "brand": "MG",
                    "model": "ZS EV",
                    "registration": "mh12xy9999",
                    "powertrainType": "Electric",
                    "batteryCapacity": 50.3,
                    "connectorType": "CCS2",
                    "chargingPreference": "Both",
                    "isPrimary": True,
                },
                token=ev_a_token,
            )
            self.assertEqual(st, 201)
            v3 = created["vehicle"]
            v3_id = v3["id"]
            self.assertEqual(v3["userId"], owner_id)
            self.assertEqual(v3["vehicleBrand"], "MG")
            self.assertEqual(v3["registrationNumber"], "MH12XY9999")
            self.assertTrue(v3["isPrimary"])

            # Previous primary is now false
            st, old_primary = request_json(
                "GET", f"/ev-users/vehicles/{primary_id}", token=ev_a_token
            )
            self.assertEqual(st, 200)
            self.assertFalse(old_primary["vehicle"]["isPrimary"])

            # Cross-account access from EV User B blocked (404)
            self.assertEqual(
                request_json("GET", f"/ev-users/vehicles/{v3_id}", token=ev_b_token)[0], 404
            )
            self.assertEqual(
                request_json(
                    "PATCH",
                    f"/ev-users/vehicles/{v3_id}",
                    {"vehicleModel": "Hijacked"},
                    token=ev_b_token,
                )[0],
                404,
            )
            self.assertEqual(
                request_json("DELETE", f"/ev-users/vehicles/{v3_id}", token=ev_b_token)[0], 404
            )

            # Owner PATCH works
            st, patched = request_json(
                "PATCH",
                f"/ev-users/vehicles/{v3_id}",
                {"chargingPreference": "Fast Charging", "batteryCapacityKwh": 52.0},
                token=ev_a_token,
            )
            self.assertEqual(st, 200)
            self.assertEqual(patched["vehicle"]["chargingPreference"], "Fast Charging")
            self.assertAlmostEqual(patched["vehicle"]["batteryCapacityKwh"], 52.0)

            # Deleting primary promotes next remaining vehicle for EV User A
            st, del_res = request_json(
                "DELETE", f"/ev-users/vehicles/{v3_id}", token=ev_a_token
            )
            self.assertEqual(st, 200)
            self.assertTrue(del_res["deleted"])
            st, after_list = request_json("GET", "/ev-users/vehicles", token=ev_a_token)
            self.assertEqual(st, 200)
            self.assertEqual(len(after_list["vehicles"]), 2)
            self.assertTrue(any(v["isPrimary"] for v in after_list["vehicles"]))
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_dry_run_reports_ev_vehicle_count_when_destination_table_missing(self) -> None:
        with tempfile.TemporaryDirectory() as mig_dir:
            mig_db = Path(mig_dir) / "dry_run_9_vehicles.db"
            conn = sqlite3.connect(mig_db)
            conn.executescript(
                """
                CREATE TABLE users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    account_type VARCHAR NOT NULL,
                    name VARCHAR NOT NULL,
                    email VARCHAR NOT NULL UNIQUE,
                    mobile VARCHAR NOT NULL UNIQUE,
                    password_hash VARCHAR NOT NULL,
                    verified_contact_type VARCHAR NOT NULL,
                    profile JSON NOT NULL,
                    created_at DOUBLE NOT NULL
                );
                CREATE TABLE otp_codes (
                    contact VARCHAR NOT NULL PRIMARY KEY,
                    otp VARCHAR(6),
                    code_hash VARCHAR NOT NULL,
                    contact_type VARCHAR NOT NULL,
                    is_verified BOOLEAN NOT NULL DEFAULT 0,
                    expires_at DOUBLE NOT NULL,
                    sent_at DOUBLE NOT NULL,
                    verified_at DOUBLE,
                    attempts INTEGER NOT NULL DEFAULT 0
                );
                CREATE TABLE ev_users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE,
                    gender VARCHAR(32),
                    vehicle_type VARCHAR(32),
                    vehicle_model VARCHAR(100),
                    connector_type VARCHAR(32),
                    charging_preference VARCHAR(32),
                    permanent_address TEXT,
                    current_address TEXT,
                    city VARCHAR(100),
                    pin_code VARCHAR(6),
                    accepted_terms BOOLEAN,
                    created_at FLOAT NOT NULL,
                    updated_at FLOAT NOT NULL
                );
                """
            )
            # Insert 8 complete EV vehicle records + 1 partial record + 1 blank record (no vehicle)
            for idx in range(1, 10):
                conn.execute(
                    "INSERT INTO users (id, account_type, name, email, mobile, password_hash, verified_contact_type, profile, created_at) VALUES (?, 'EV User', ?, ?, ?, 'h', 'mobile', '{}', ?)",
                    (idx, f"EV User {idx}", f"ev{idx}@example.com", f"+91980000010{idx}", 1700000000.0 + idx),
                )
                if idx < 9:
                    conn.execute(
                        "INSERT INTO ev_users (id, user_id, vehicle_type, vehicle_model, connector_type, charging_preference, created_at, updated_at) VALUES (?, ?, '4 Wheeler', ?, 'CCS2', 'Fast Charging', ?, ?)",
                        (idx, idx, f"Model {idx}", 1700000000.0 + idx, 1700000000.0 + idx),
                    )
                else:
                    # 9th eligible record is partially completed (connector_type only)
                    conn.execute(
                        "INSERT INTO ev_users (id, user_id, vehicle_type, vehicle_model, connector_type, charging_preference, created_at, updated_at) VALUES (?, ?, NULL, NULL, 'Type 2', NULL, ?, ?)",
                        (idx, idx, 1700000000.0 + idx, 1700000000.0 + idx),
                    )
            conn.execute(
                "INSERT INTO users (id, account_type, name, email, mobile, password_hash, verified_contact_type, profile, created_at) VALUES (10, 'EV User', 'No Vehicle', 'ev10@example.com', '+919800000110', 'h', 'mobile', '{}', 1700000010.0)"
            )
            conn.execute(
                "INSERT INTO ev_users (id, user_id, vehicle_type, vehicle_model, connector_type, charging_preference, created_at, updated_at) VALUES (10, 10, NULL, NULL, NULL, NULL, 1700000010.0, 1700000010.0)"
            )
            conn.commit()
            conn.close()

            mig_url = f"sqlite:///{mig_db.as_posix()}"

            # Dry-run with ev_user_vehicles missing must report exact count (9) without modifying DB
            out1 = io.StringIO()
            with redirect_stdout(out1):
                run_migration(mig_url, dry_run=True)
            dry_text = out1.getvalue()
            self.assertIn("[DRY-RUN] Would create missing profile tables:", dry_text)
            self.assertIn("'ev_user_vehicles'", dry_text)
            self.assertIn("[DRY-RUN] Would backfill 9 EV user vehicle record(s).", dry_text)

            conn = sqlite3.connect(mig_db)
            tables = {
                r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
            }
            ev_count_before = conn.execute("SELECT COUNT(*) FROM ev_users").fetchone()[0]
            conn.close()
            self.assertNotIn("ev_user_vehicles", tables)
            self.assertEqual(ev_count_before, 10)

            # Actual migration creates table and inserts 9 rows; repeat run inserts 0
            run_migration(mig_url, dry_run=False)
            run_migration(mig_url, dry_run=False)

            conn = sqlite3.connect(mig_db)
            vehicle_count = conn.execute("SELECT COUNT(*) FROM ev_user_vehicles").fetchone()[0]
            conn.close()
            self.assertEqual(vehicle_count, 9)

            # Dry-run after migration reports 0 eligible remaining records
            out2 = io.StringIO()
            with redirect_stdout(out2):
                run_migration(mig_url, dry_run=True)
            self.assertIn("[DRY-RUN] Would backfill 0 EV user vehicle record(s).", out2.getvalue())

    def test_merged_admin_and_supplier_document_routes_compatibility(self) -> None:
        openapi_paths = app.openapi()["paths"]
        expected_paths = {
            "/api/v1/health": {"get"},
            "/api/v1/auth/register": {"post"},
            "/api/v1/suppliers/me": {"get", "patch"},
            "/api/v1/suppliers/me/documents": {"post"},
            "/api/v1/suppliers/stations": {"get", "post"},
            "/api/v1/suppliers/bank-details": {"get", "post"},
            "/api/v1/ev-users/vehicles": {"get", "post"},
            "/api/v1/admin/login": {"post"},
            "/api/v1/admin/suppliers": {"get"},
            "/api/v1/admin/users": {"get"},
        }
        for expected_path, expected_methods in expected_paths.items():
            self.assertIn(expected_path, openapi_paths)
            self.assertTrue(expected_methods.issubset(set(openapi_paths[expected_path].keys())))

        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict | list]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                # Register Supplier with split station + bank details -> receives uploadToken
                request_json("POST", "/auth/otp/send", {"contact": "mergedsup@example.com", "contactType": "email"})
                _, sup_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "mergedsup@example.com", "contactType": "email", "otp": captured[-1]},
                )
                st, sup_reg = request_json(
                    "POST",
                    "/auth/register",
                    {
                        "verificationToken": sup_v["verificationToken"],
                        "accountType": "Supplier",
                        "name": "Merged Supplier",
                        "email": "mergedsup@example.com",
                        "mobile": "9876541001",
                        "password": "Password123",
                        "profile": {"city": "Hyderabad", "pinCode": "500081", "paymentMethods": ["UPI"]},
                        "stations": [
                            {
                                "stationName": "Merged Grid Station",
                                "stationAddress": "Plot 42",
                                "stationCity": "Hyderabad",
                                "stationPinCode": "500081",
                                "stationType": "Public",
                                "chargerCount": 5,
                                "chargerType": "DC",
                                "chargerCapacityKw": 120.0,
                            }
                        ],
                        "bankAccounts": [
                            {
                                "accountHolderName": "Merged Supplier",
                                "bankName": "HDFC Bank",
                                "ifscCode": "HDFC0001234",
                                "accountNumber": "123456789012",
                            }
                        ],
                    },
                )
                self.assertEqual(st, 201)
                self.assertIn("uploadToken", sup_reg)
                sup_id = sup_reg["user"]["id"]

                # Upload supplier PNG document with uploadToken
                boundary = "----EVTestBoundary"
                png_bytes = b"\x89PNG\r\n\x1a\nfake-png-content"
                multipart_body = (
                    f"--{boundary}\r\n"
                    f'Content-Disposition: form-data; name="kind"\r\n\r\n'
                    f"aadhaar\r\n"
                    f"--{boundary}\r\n"
                    f'Content-Disposition: form-data; name="file"; filename="aadhaar.png"\r\n'
                    f"Content-Type: image/png\r\n\r\n"
                ).encode() + png_bytes + f"\r\n--{boundary}--\r\n".encode()
                upload_req = urllib.request.Request(
                    f"{base_url}/suppliers/me/documents",
                    data=multipart_body,
                    headers={
                        "Authorization": f"Bearer {sup_reg['uploadToken']}",
                        "Content-Type": f"multipart/form-data; boundary={boundary}",
                    },
                    method="POST",
                )
                with opener.open(upload_req, timeout=5) as resp:
                    self.assertEqual(resp.status, 201)
                    doc_res = json.loads(resp.read().decode())
                doc_id = doc_res["id"]

                # Register EV User with split vehicle
                request_json("POST", "/auth/otp/send", {"contact": "mergedev@example.com", "contactType": "email"})
                _, ev_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "mergedev@example.com", "contactType": "email", "otp": captured[-1]},
                )
                st, ev_reg = request_json(
                    "POST",
                    "/auth/register",
                    {
                        "verificationToken": ev_v["verificationToken"],
                        "accountType": "EV User",
                        "name": "Merged EV",
                        "email": "mergedev@example.com",
                        "mobile": "9876541002",
                        "password": "Password123",
                        "profile": {"city": "Bengaluru", "pinCode": "560001"},
                        "vehicles": [
                            {
                                "vehicleType": "Car",
                                "vehicleBrand": "Tata",
                                "vehicleModel": "Nexon EV",
                                "connectorType": "CCS2",
                            }
                        ],
                    },
                )
                self.assertEqual(st, 201)
                ev_id = ev_reg["user"]["id"]

                # Admin login & visibility check across split Supplier & EV User tables
                st, adm_login = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                self.assertEqual(st, 200)
                admin_token = adm_login["accessToken"]

                st, adm_sups = request_json("GET", "/admin/suppliers", token=admin_token)
                self.assertEqual(st, 200)
                sup_entry = next(item for item in adm_sups if item["userId"] == sup_id)
                self.assertEqual(sup_entry["stationName"], "Merged Grid Station")
                self.assertEqual(sup_entry["chargerCount"], 5)
                self.assertEqual(len(sup_entry["documents"]), 1)
                self.assertEqual(sup_entry["documents"][0]["id"], doc_id)

                st, adm_users = request_json("GET", "/admin/users", token=admin_token)
                self.assertEqual(st, 200)
                ev_entry = next(item for item in adm_users if item["userId"] == ev_id)
                self.assertIn("Nexon EV", ev_entry["vehicle"])

                st, status_res = request_json(
                    "PATCH",
                    f"/admin/suppliers/{sup_id}/status",
                    {"status": "verified"},
                    token=admin_token,
                )
                self.assertEqual(st, 200)
                self.assertEqual(status_res["status"], "verified")

                doc_dl_req = urllib.request.Request(
                    f"{base_url}/admin/documents/{doc_id}",
                    headers={"Authorization": f"Bearer {admin_token}"},
                    method="GET",
                )
                with opener.open(doc_dl_req, timeout=5) as dl_resp:
                    self.assertEqual(dl_resp.status, 200)
                    self.assertEqual(dl_resp.read(), png_bytes)
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_admin_data_consistency_after_split_updates_and_deletions(self) -> None:
        now = time.time()
        with Session(engine) as session:
            sup_user = User(
                account_type="Supplier",
                name="Legacy Migrated Sup",
                email="legacysup@example.com",
                mobile="+919876542001",
                password_hash=auth.hash_password("Password123"),
                verified_contact_type="email",
                profile={},
                created_at=now,
            )
            ev_user = User(
                account_type="EV User",
                name="Legacy Migrated EV",
                email="legacyev@example.com",
                mobile="+919876542002",
                password_hash=auth.hash_password("Password123"),
                verified_contact_type="email",
                profile={},
                created_at=now,
            )
            session.add_all([sup_user, ev_user])
            session.flush()
            session.add(
                Supplier(
                    user_id=sup_user.id,
                    city="PersonalCity",
                    created_at=now,
                    updated_at=now,
                )
            )
            st_row = SupplierStation(
                user_id=sup_user.id,
                station_name="Outdated Legacy Station",
                station_city="OldStationCity",
                charger_count=2,
                created_at=now,
                updated_at=now,
            )
            session.add(st_row)
            session.add(
                DataMigrationMarker(
                    migration_key=SUPPLIER_STATION_MIGRATION_KEY,
                    user_id=sup_user.id,
                    completed_at=now,
                )
            )
            session.add(
                EVUser(
                    user_id=ev_user.id,
                    vehicle_type="2 Wheeler",
                    vehicle_model="Old Legacy Scooter",
                    connector_type="Type 2",
                    charging_preference="Slow Charging",
                    city="Pune",
                    pin_code="411001",
                    created_at=now,
                    updated_at=now,
                )
            )
            vh_row = EVUserVehicle(
                user_id=ev_user.id,
                vehicle_type="2 Wheeler",
                vehicle_model="Old Legacy Scooter",
                connector_type="Type 2",
                charging_preference="Slow Charging",
                is_primary=True,
                created_at=now,
                updated_at=now,
            )
            session.add(vh_row)
            session.add(
                DataMigrationMarker(
                    migration_key=EV_VEHICLE_MIGRATION_KEY,
                    user_id=ev_user.id,
                    completed_at=now,
                )
            )
            session.commit()
            sup_id, station_id = sup_user.id, st_row.id
            ev_id, vehicle_id = ev_user.id, vh_row.id

        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict | list]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            with (
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                _, sup_login = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "legacysup@example.com", "password": "Password123"},
                )
                _, ev_login = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "legacyev@example.com", "password": "Password123"},
                )
                _, adm_login = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                sup_token = sup_login["accessToken"]
                ev_token = ev_login["accessToken"]
                admin_token = adm_login["accessToken"]

                # Update station & vehicle via split APIs; admin must see updated data, not legacy
                st, _ = request_json(
                    "PATCH",
                    f"/suppliers/stations/{station_id}",
                    {
                        "stationName": "Fresh Split Station",
                        "stationCity": "NewStationCity",
                        "chargerCount": 8,
                    },
                    token=sup_token,
                )
                self.assertEqual(st, 200)
                st, _ = request_json(
                    "PATCH",
                    f"/ev-users/vehicles/{vehicle_id}",
                    {
                        "vehicleType": "Car",
                        "vehicleBrand": "MG",
                        "vehicleModel": "ZS EV",
                        "connectorType": "CCS2",
                    },
                    token=ev_token,
                )
                self.assertEqual(st, 200)

                _, adm_sups = request_json("GET", "/admin/suppliers", token=admin_token)
                sup_item = next(item for item in adm_sups if item["userId"] == sup_id)
                self.assertEqual(sup_item["stationName"], "Fresh Split Station")
                self.assertEqual(sup_item["city"], "NewStationCity")
                self.assertEqual(sup_item["chargerCount"], 8)

                _, adm_users = request_json("GET", "/admin/users", token=admin_token)
                ev_item = next(item for item in adm_users if item["userId"] == ev_id)
                self.assertEqual(ev_item["vehicle"], "Car, MG, ZS EV, CCS2")

                # Delete station & vehicle; admin must NOT fall back to deleted legacy columns
                self.assertEqual(
                    request_json("DELETE", f"/suppliers/stations/{station_id}", token=sup_token)[0],
                    200,
                )
                self.assertEqual(
                    request_json("DELETE", f"/ev-users/vehicles/{vehicle_id}", token=ev_token)[0],
                    200,
                )

                _, adm_sups_after = request_json("GET", "/admin/suppliers", token=admin_token)
                sup_after = next(item for item in adm_sups_after if item["userId"] == sup_id)
                self.assertIsNone(sup_after["stationName"])
                self.assertEqual(sup_after["stationAddress"], "")
                self.assertIsNone(sup_after["chargerCount"])
                self.assertEqual(sup_after["city"], "PersonalCity")

                _, adm_users_after = request_json("GET", "/admin/users", token=admin_token)
                ev_after = next(item for item in adm_users_after if item["userId"] == ev_id)
                self.assertEqual(ev_after["vehicle"], "")
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_migration_markers_prevent_resurrection_and_report_ambiguous_history(self) -> None:
        # Part A: Backfilled records deleted later are never resurrected on migration rerun
        with tempfile.TemporaryDirectory() as mig_dir:
            mig_db = Path(mig_dir) / "tracked.db"
            conn = sqlite3.connect(mig_db)
            conn.executescript(
                """
                CREATE TABLE users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    account_type VARCHAR NOT NULL,
                    name VARCHAR NOT NULL,
                    email VARCHAR NOT NULL UNIQUE,
                    mobile VARCHAR NOT NULL UNIQUE,
                    password_hash VARCHAR NOT NULL,
                    verified_contact_type VARCHAR NOT NULL,
                    profile JSON NOT NULL,
                    created_at DOUBLE NOT NULL
                );
                CREATE TABLE otp_codes (
                    contact VARCHAR NOT NULL PRIMARY KEY,
                    otp VARCHAR(6),
                    code_hash VARCHAR NOT NULL,
                    contact_type VARCHAR NOT NULL,
                    is_verified BOOLEAN NOT NULL DEFAULT 0,
                    expires_at DOUBLE NOT NULL,
                    sent_at DOUBLE NOT NULL,
                    verified_at DOUBLE,
                    attempts INTEGER NOT NULL DEFAULT 0
                );
                INSERT INTO users (id, account_type, name, email, mobile, password_hash, verified_contact_type, profile, created_at)
                VALUES
                    (1, 'Supplier', 'Sup Tracked', 'suptrack@example.com', '+919800010001', 'h', 'email', '{"stationName":"Tracked Hub","chargerCount":3}', 1700000001.0),
                    (2, 'EV User', 'EV Tracked', 'evtrack@example.com', '+919800010002', 'h', 'mobile', '{"vehicleType":"4 Wheeler","vehicleModel":"Nexon EV"}', 1700000002.0);
                """
            )
            conn.commit()
            conn.close()

            mig_url = f"sqlite:///{mig_db.as_posix()}"
            run_migration(mig_url, dry_run=False)

            # Simulate users deleting all of their stations and vehicles
            conn = sqlite3.connect(mig_db)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM supplier_stations").fetchone()[0], 1)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM ev_user_vehicles").fetchone()[0], 1)
            conn.execute("DELETE FROM supplier_stations")
            conn.execute("DELETE FROM ev_user_vehicles")
            conn.commit()
            conn.close()

            dry_buf = io.StringIO()
            with redirect_stdout(dry_buf):
                run_migration(mig_url, dry_run=True)
            self.assertIn("[DRY-RUN] Would backfill 0 supplier station record(s).", dry_buf.getvalue())
            self.assertIn("[DRY-RUN] Would backfill 0 EV user vehicle record(s).", dry_buf.getvalue())

            run_migration(mig_url, dry_run=False)
            conn = sqlite3.connect(mig_db)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM supplier_stations").fetchone()[0], 0)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM ev_user_vehicles").fetchone()[0], 0)
            conn.close()

        # Part B: Existing AWS DB with untracked migrated tables seeds markers & reports ambiguous rows
        with tempfile.TemporaryDirectory() as mig_dir:
            mig_db = Path(mig_dir) / "aws_pre_marker.db"
            conn = sqlite3.connect(mig_db)
            conn.executescript(
                """
                CREATE TABLE users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    account_type VARCHAR NOT NULL,
                    name VARCHAR NOT NULL,
                    email VARCHAR NOT NULL UNIQUE,
                    mobile VARCHAR NOT NULL UNIQUE,
                    password_hash VARCHAR NOT NULL,
                    verified_contact_type VARCHAR NOT NULL,
                    profile JSON NOT NULL,
                    created_at DOUBLE NOT NULL
                );
                CREATE TABLE otp_codes (
                    contact VARCHAR NOT NULL PRIMARY KEY,
                    otp VARCHAR(6),
                    code_hash VARCHAR NOT NULL,
                    contact_type VARCHAR NOT NULL,
                    is_verified BOOLEAN NOT NULL DEFAULT 0,
                    expires_at DOUBLE NOT NULL,
                    sent_at DOUBLE NOT NULL,
                    verified_at DOUBLE,
                    attempts INTEGER NOT NULL DEFAULT 0
                );
                CREATE TABLE suppliers (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE, gender VARCHAR(32), permanent_address TEXT,
                    current_address TEXT, city VARCHAR(100), pin_code VARCHAR(6),
                    accepted_terms BOOLEAN, station_name VARCHAR(150), station_address TEXT,
                    station_city VARCHAR(100), station_pin_code VARCHAR(6), station_type VARCHAR(20),
                    charger_count INTEGER, charger_type VARCHAR(16), charger_capacity_kw FLOAT,
                    operating_hours VARCHAR(100), contact_person VARCHAR(100), station_phone VARCHAR(16),
                    accepted_payment_methods TEXT, approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE supplier_stations (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    station_name VARCHAR(150), station_address TEXT, station_city VARCHAR(100),
                    station_pin_code VARCHAR(6), station_type VARCHAR(20), charger_count INTEGER,
                    charger_type VARCHAR(16), charger_capacity_kw FLOAT, operating_hours VARCHAR(100),
                    contact_person VARCHAR(100), station_phone VARCHAR(16),
                    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE ev_users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE, gender VARCHAR(32), vehicle_type VARCHAR(32),
                    vehicle_model VARCHAR(100), connector_type VARCHAR(32),
                    charging_preference VARCHAR(32), permanent_address TEXT,
                    current_address TEXT, city VARCHAR(100), pin_code VARCHAR(6),
                    accepted_terms BOOLEAN, created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE ev_user_vehicles (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    vehicle_type VARCHAR(32), vehicle_brand VARCHAR(100), vehicle_model VARCHAR(100),
                    registration_number VARCHAR(32), ev_type VARCHAR(32), battery_capacity_kwh FLOAT,
                    connector_type VARCHAR(32), charging_preference VARCHAR(32),
                    is_primary BOOLEAN NOT NULL DEFAULT 0, created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                INSERT INTO users VALUES
                    (1, 'Supplier', 'Migrated Sup', 'm1@example.com', '+919800020001', 'h', 'email', '{}', 1.0),
                    (2, 'Supplier', 'Ambiguous Sup', 'm2@example.com', '+919800020002', 'h', 'email', '{}', 2.0),
                    (10, 'EV User', 'Migrated EV', 'm10@example.com', '+919800020010', 'h', 'mobile', '{}', 10.0),
                    (11, 'EV User', 'Ambiguous EV', 'm11@example.com', '+919800020011', 'h', 'mobile', '{}', 11.0);
                INSERT INTO suppliers (id, user_id, station_name, created_at, updated_at) VALUES
                    (1, 1, 'Existing Station', 1.0, 1.0),
                    (2, 2, 'Possibly Deleted Station', 2.0, 2.0);
                INSERT INTO supplier_stations (id, user_id, station_name, created_at, updated_at) VALUES
                    (1, 1, 'Existing Station', 1.0, 1.0);
                INSERT INTO ev_users (id, user_id, vehicle_model, created_at, updated_at) VALUES
                    (1, 10, 'Existing EV', 10.0, 10.0),
                    (2, 11, 'Possibly Deleted EV', 11.0, 11.0);
                INSERT INTO ev_user_vehicles (id, user_id, vehicle_model, is_primary, created_at, updated_at) VALUES
                    (1, 10, 'Existing EV', 1, 10.0, 10.0);
                """
            )
            conn.commit()
            conn.close()

            mig_url = f"sqlite:///{mig_db.as_posix()}"
            dry_warn = io.StringIO()
            with redirect_stdout(dry_warn):
                run_migration(mig_url, dry_run=True)
            self.assertIn("Ambiguous migration history for supplier_stations: user_id(s) [2]", dry_warn.getvalue())
            self.assertIn("Ambiguous migration history for ev_user_vehicles: user_id(s) [11]", dry_warn.getvalue())

            run_buf = io.StringIO()
            with redirect_stdout(run_buf):
                run_migration(mig_url, dry_run=False)
            self.assertIn("Ambiguous migration history for supplier_stations: user_id(s) [2]", run_buf.getvalue())
            self.assertIn("Ambiguous migration history for ev_user_vehicles: user_id(s) [11]", run_buf.getvalue())

            conn = sqlite3.connect(mig_db)
            # Ambiguous records (2 and 11) were NOT resurrected, and markers were seeded for 1 and 10
            st_ids = [r[0] for r in conn.execute("SELECT user_id FROM supplier_stations").fetchall()]
            vh_ids = [r[0] for r in conn.execute("SELECT user_id FROM ev_user_vehicles").fetchall()]
            markers = conn.execute(
                "SELECT migration_key, user_id, status FROM data_migration_markers ORDER BY migration_key, user_id"
            ).fetchall()
            # Delete User 1's station & User 10's vehicle, then rerun: must NOT restore 1, 2, 10, or 11
            conn.execute("DELETE FROM supplier_stations WHERE user_id = 1")
            conn.execute("DELETE FROM ev_user_vehicles WHERE user_id = 10")
            conn.commit()
            conn.close()

            self.assertEqual(st_ids, [1])
            self.assertEqual(vh_ids, [10])
            self.assertEqual(
                markers,
                [
                    (EV_VEHICLE_MIGRATION_KEY, 10, "completed"),
                    (EV_VEHICLE_MIGRATION_KEY, 11, "ambiguous"),
                    (SUPPLIER_STATION_MIGRATION_KEY, 1, "completed"),
                    (SUPPLIER_STATION_MIGRATION_KEY, 2, "ambiguous"),
                ],
            )

            run_migration(mig_url, dry_run=False)
            conn = sqlite3.connect(mig_db)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM supplier_stations").fetchone()[0], 0)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM ev_user_vehicles").fetchone()[0], 0)
            conn.close()

        # Verify SQL files also include persistent completion markers & ambiguity warnings
        for mig_name, key_name in (
            ("003_split_supplier_tables.sql", SUPPLIER_STATION_MIGRATION_KEY),
            ("004_split_ev_user_vehicles.sql", EV_VEHICLE_MIGRATION_KEY),
        ):
            sql_txt = (BACKEND_DIR / "migrations" / mig_name).read_text(encoding="utf-8")
            self.assertIn("data_migration_markers", sql_txt)
            self.assertIn(key_name, sql_txt)
            self.assertIn("ON CONFLICT (migration_key, user_id) DO NOTHING", sql_txt)
            self.assertIn("Ambiguous migration history", sql_txt)

    def test_admin_deleted_account_blocked_across_auth_apis_and_uploads(self) -> None:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict | list]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            def upload_png(upload_token: str) -> int:
                boundary = "----DelDocBoundary"
                png_bytes = b"\x89PNG\r\n\x1a\nvalid-png"
                body = (
                    f"--{boundary}\r\n"
                    f'Content-Disposition: form-data; name="kind"\r\n\r\n'
                    f"aadhaar\r\n"
                    f"--{boundary}\r\n"
                    f'Content-Disposition: form-data; name="file"; filename="aadhaar.png"\r\n'
                    f"Content-Type: image/png\r\n\r\n"
                ).encode() + png_bytes + f"\r\n--{boundary}--\r\n".encode()
                req = urllib.request.Request(
                    f"{base_url}/suppliers/me/documents",
                    data=body,
                    headers={
                        "Authorization": f"Bearer {upload_token}",
                        "Content-Type": f"multipart/form-data; boundary={boundary}",
                    },
                    method="POST",
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status
                except urllib.error.HTTPError as err:
                    return err.code

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                # Register & login Supplier
                request_json("POST", "/auth/otp/send", {"contact": "delsup@example.com", "contactType": "email"})
                _, sup_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "delsup@example.com", "contactType": "email", "otp": captured[-1]},
                )
                _, sup_reg = request_json(
                    "POST",
                    "/auth/register",
                    {
                        "verificationToken": sup_v["verificationToken"],
                        "accountType": "Supplier",
                        "name": "Deleted Sup",
                        "email": "delsup@example.com",
                        "mobile": "9876543001",
                        "password": "Password123",
                        "stations": [{"stationName": "Preserved Station"}],
                        "bankAccounts": [
                            {
                                "accountHolderName": "Deleted Sup",
                                "bankName": "HDFC Bank",
                                "ifscCode": "HDFC0001234",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "panNumber": "ABCDE1234F",
                                "isPrimary": True,
                            }
                        ],
                    },
                )
                sup_id = sup_reg["user"]["id"]
                upload_token = sup_reg["uploadToken"]
                _, sup_login = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "delsup@example.com", "password": "Password123"},
                )
                sup_token = sup_login["accessToken"]

                # Register & login EV User + issue resetToken prior to deletion
                request_json("POST", "/auth/otp/send", {"contact": "delev@example.com", "contactType": "email"})
                _, ev_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "delev@example.com", "contactType": "email", "otp": captured[-1]},
                )
                _, ev_reg = request_json(
                    "POST",
                    "/auth/register",
                    {
                        "verificationToken": ev_v["verificationToken"],
                        "accountType": "EV User",
                        "name": "Deleted EV",
                        "email": "delev@example.com",
                        "mobile": "9876543002",
                        "password": "Password123",
                        "vehicles": [{"vehicleModel": "Preserved EV"}],
                    },
                )
                ev_id = ev_reg["user"]["id"]
                _, ev_login = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "delev@example.com", "password": "Password123"},
                )
                ev_token = ev_login["accessToken"]

                self.assertEqual(
                    request_json("POST", "/auth/password/otp/send", {"contact": "delev@example.com", "contactType": "email"})[0],
                    200,
                )
                _, reset_v = request_json(
                    "POST",
                    "/auth/password/otp/verify",
                    {"contact": "delev@example.com", "contactType": "email", "otp": captured[-1]},
                )
                pre_delete_reset_token = reset_v["resetToken"]

                # Admin soft-deletes both accounts
                _, adm_login = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                admin_token = adm_login["accessToken"]
                self.assertEqual(
                    request_json("DELETE", f"/admin/suppliers/{sup_id}", token=admin_token)[0],
                    200,
                )
                self.assertEqual(
                    request_json("DELETE", f"/admin/users/{ev_id}", token=admin_token)[0],
                    200,
                )

                # Login blocked for both
                self.assertEqual(
                    request_json("POST", "/auth/login", {"identifier": "delsup@example.com", "password": "Password123"})[0],
                    403,
                )
                self.assertEqual(
                    request_json("POST", "/auth/login", {"identifier": "delev@example.com", "password": "Password123"})[0],
                    403,
                )

                # Password reset OTP send and reset blocked for deleted accounts
                self.assertEqual(
                    request_json("POST", "/auth/password/otp/send", {"contact": "delev@example.com", "contactType": "email"})[0],
                    403,
                )
                self.assertEqual(
                    request_json("POST", "/auth/password/reset", {"resetToken": pre_delete_reset_token, "password": "NewPassword123"})[0],
                    403,
                )

                # Protected APIs using existing access tokens blocked
                self.assertEqual(request_json("GET", "/suppliers/me", token=sup_token)[0], 403)
                self.assertEqual(request_json("GET", "/suppliers/stations", token=sup_token)[0], 403)
                self.assertEqual(request_json("GET", "/ev-users/vehicles", token=ev_token)[0], 403)

                # Supplier document upload with existing uploadToken blocked
                self.assertEqual(upload_png(upload_token), 403)

                # Re-registration policy unchanged (still 409 Conflict since User row preserved)
                request_json("POST", "/auth/otp/send", {"contact": "9876543099", "contactType": "mobile"})
                _, r_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "9876543099", "contactType": "mobile", "otp": captured[-1]},
                )
                self.assertEqual(
                    request_json(
                        "POST",
                        "/auth/register",
                        {
                            "verificationToken": r_v["verificationToken"],
                            "accountType": "EV User",
                            "name": "Duplicate Deleted Email",
                            "email": "delev@example.com",
                            "mobile": "9876543099",
                            "password": "Password123",
                        },
                    )[0],
                    409,
                )

            # Linked records preserved under soft-delete
            with Session(engine) as session:
                self.assertIsNotNone(session.get(User, sup_id))
                self.assertIsNotNone(session.get(User, ev_id))
                self.assertEqual(
                    len(session.scalars(select(SupplierStation).where(SupplierStation.user_id == sup_id)).all()),
                    1,
                )
                self.assertEqual(
                    len(session.scalars(select(EVUserVehicle).where(EVUserVehicle.user_id == ev_id)).all()),
                    1,
                )
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_frontend_supplier_registration_exact_payload_and_missing_bank_rejection(self) -> None:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def post_json(path: str, payload: dict) -> tuple[int, dict]:
                req = urllib.request.Request(
                    f"{base_url}{path}",
                    data=json.dumps(payload).encode(),
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            captured: list[str] = []
            with patch(
                "app.api.routes.auth.send_otp",
                side_effect=lambda c, t, code: captured.append(code) or "console",
            ):
                # 1. Omitted bankAccounts, empty bankAccounts=[], and unknown top-level keys must fail with 422
                st, _ = post_json("/auth/otp/send", {"contact": "strictsup@example.com", "contactType": "email"})
                self.assertEqual(st, 200)
                st, v = post_json(
                    "/auth/otp/verify",
                    {"contact": "strictsup@example.com", "contactType": "email", "otp": captured[-1]},
                )
                self.assertEqual(st, 200)
                ver_token = v["verificationToken"]

                base_profile = {
                    "dateOfBirth": "15/05/1995",
                    "gender": "Male",
                    "address": "12 Main Rd",
                    "currentAddress": "12 Main Rd",
                    "city": "Pune",
                    "pinCode": "411001",
                    "acceptedTerms": "true",
                    "stationName": "Frontend Live Station",
                    "stationAddress": "Plot 9, MG Road",
                    "stationCity": "Pune",
                    "stationPinCode": "411001",
                    "stationType": "Public",
                    "chargerCount": "4",
                    "chargerType": "DC",
                    "chargerCapacity": "60",
                    "operatingHours": "24/7",
                    "contactPerson": "Vikram Rao",
                    "stationPhone": "9876543210",
                    "paymentMethods": "UPI, Credit Card",
                }

                # Missing bankAccounts -> rejected (no silent partial Supplier creation)
                st, _ = post_json(
                    "/auth/register",
                    {
                        "verificationToken": ver_token,
                        "accountType": "Supplier",
                        "name": "Vikram Rao",
                        "email": "strictsup@example.com",
                        "mobile": "9876543210",
                        "password": "Password123",
                        "profile": base_profile,
                    },
                )
                self.assertEqual(st, 422)

                # Empty bankAccounts=[] -> rejected
                st, _ = post_json(
                    "/auth/register",
                    {
                        "verificationToken": ver_token,
                        "accountType": "Supplier",
                        "name": "Vikram Rao",
                        "email": "strictsup@example.com",
                        "mobile": "9876543210",
                        "password": "Password123",
                        "profile": base_profile,
                        "bankAccounts": [],
                    },
                )
                self.assertEqual(st, 422)

                # Unknown top-level key -> rejected instead of silently ignored by Pydantic
                st, _ = post_json(
                    "/auth/register",
                    {
                        "verificationToken": ver_token,
                        "accountType": "Supplier",
                        "name": "Vikram Rao",
                        "email": "strictsup@example.com",
                        "mobile": "9876543210",
                        "password": "Password123",
                        "profile": base_profile,
                        "bank_details": [
                            {
                                "accountHolderName": "Vikram Rao",
                                "bankName": "HDFC Bank",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "ifscCode": "HDFC0001234",
                                "panNumber": "ABCDE1234F",
                                "isPrimary": True,
                            }
                        ],
                    },
                )
                self.assertEqual(st, 422)

                with Session(engine) as session:
                    self.assertIsNone(
                        session.scalar(select(User).where(User.email == "strictsup@example.com"))
                    )
                    self.assertEqual(session.scalars(select(Supplier)).all(), [])
                    self.assertEqual(session.scalars(select(SupplierStation)).all(), [])
                    self.assertEqual(session.scalars(select(SupplierBankDetail)).all(), [])

                # 2. Exact JSON payload generated by create-password.tsx + auth.ts
                exact_frontend_payload = {
                    "verificationToken": ver_token,
                    "accountType": "Supplier",
                    "name": "Vikram Rao",
                    "email": "strictsup@example.com",
                    "mobile": "9876543210",
                    "password": "Password123",
                    "profile": base_profile,
                    "bankAccounts": [
                        {
                            "accountHolderName": "Vikram Rao",
                            "bankName": "HDFC Bank",
                            "accountNumber": "123456789012",
                            "confirmAccountNumber": "123456789012",
                            "ifscCode": "HDFC0001234",
                            "panNumber": "ABCDE1234F",
                            "isPrimary": True,
                        }
                    ],
                }
                st, reg_data = post_json("/auth/register", exact_frontend_payload)
                self.assertEqual(st, 201)
                self.assertIn("uploadToken", reg_data)
                sup_user_id = reg_data["user"]["id"]

                with Session(engine) as session:
                    sup_row = session.scalar(select(Supplier).where(Supplier.user_id == sup_user_id))
                    station_rows = session.scalars(
                        select(SupplierStation).where(SupplierStation.user_id == sup_user_id)
                    ).all()
                    bank_rows = session.scalars(
                        select(SupplierBankDetail).where(SupplierBankDetail.user_id == sup_user_id)
                    ).all()

                    self.assertIsNotNone(sup_row)
                    self.assertEqual(sup_row.user_id, sup_user_id)
                    self.assertEqual(sup_row.accepted_payment_methods, "UPI, Credit Card")

                    self.assertEqual(len(station_rows), 1)
                    self.assertEqual(station_rows[0].user_id, sup_user_id)
                    self.assertEqual(station_rows[0].station_name, "Frontend Live Station")

                    self.assertEqual(len(bank_rows), 1)
                    self.assertEqual(bank_rows[0].user_id, sup_user_id)
                    self.assertEqual(bank_rows[0].account_holder_name, "Vikram Rao")
                    self.assertEqual(bank_rows[0].bank_name, "HDFC Bank")
                    self.assertEqual(bank_rows[0].ifsc_code, "HDFC0001234")
                    self.assertEqual(bank_rows[0].account_number_last4, "9012")
                    self.assertEqual(bank_rows[0].pan_masked, "XXXXXX234F")
                    self.assertTrue(bank_rows[0].is_primary)
                    self.assertEqual(
                        decrypt_bank_field(
                            bank_rows[0].account_number_encrypted, sup_user_id, "account_number"
                        ),
                        "123456789012",
                    )
                    self.assertEqual(
                        decrypt_bank_field(
                            bank_rows[0].pan_number_encrypted, sup_user_id, "pan_number"
                        ),
                        "ABCDE1234F",
                    )
        finally:
            server.should_exit = True
            thread.join(timeout=5)


    def test_merged_supplier_status_and_charging_station_flow(self) -> None:
        openapi_paths = app.openapi()["paths"]
        self.assertIn("/api/v1/suppliers/me", openapi_paths)
        self.assertIn("/api/v1/suppliers/stations", openapi_paths)
        self.assertIn("/api/v1/suppliers/me/stations", openapi_paths)
        self.assertIn("/api/v1/suppliers/bank-details", openapi_paths)
        self.assertIn("/api/v1/ev-users/vehicles", openapi_paths)
        # Ensure GET /api/v1/suppliers/me is not registered twice across suppliers & supplier routers
        from app.main import supplier_router, suppliers_router

        supplier_me_routes = [
            (f"{router_prefix}{getattr(r, 'path', '')}", getattr(r, "methods", set()))
            for router_obj, router_prefix in (
                (suppliers_router, "/api/v1"),
                (supplier_router, "/api/v1"),
            )
            for r in router_obj.routes
            if f"{router_prefix}{getattr(r, 'path', '')}" == "/api/v1/suppliers/me"
            and "GET" in getattr(r, "methods", set())
        ]
        self.assertEqual(len(supplier_me_routes), 1)

        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict | list]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                request_json("POST", "/auth/otp/send", {"contact": "opsup@example.com", "contactType": "email"})
                _, sup_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "opsup@example.com", "contactType": "email", "otp": captured[-1]},
                )
                st, reg = request_json(
                    "POST",
                    "/auth/register",
                    {
                        "verificationToken": sup_v["verificationToken"],
                        "accountType": "Supplier",
                        "name": "Ops Supplier",
                        "email": "opsup@example.com",
                        "mobile": "9876548001",
                        "password": "Password123",
                        "profile": {
                            "city": "Hyderabad",
                            "pinCode": "500081",
                            "stationName": "Seeded Hub",
                            "stationAddress": "Plot 12",
                            "stationCity": "Hyderabad",
                            "stationPinCode": "500081",
                            "chargerType": "DC",
                            "chargerCapacity": "60",
                            "chargerCount": "6",
                            "stationPhone": "9876548001",
                        },
                        "bankAccounts": [
                            {
                                "accountHolderName": "Ops Supplier",
                                "bankName": "HDFC Bank",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "ifscCode": "HDFC0001234",
                                "panNumber": "ABCDE1234F",
                                "isPrimary": True,
                            }
                        ],
                    },
                )
                self.assertEqual(st, 201)
                sup_id = reg["user"]["id"]

                # Pending supplier login & status checks
                st, login_pending = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "opsup@example.com", "password": "Password123"},
                )
                self.assertEqual(st, 200)
                self.assertEqual(login_pending["user"]["approvalStatus"], "pending")
                sup_token = login_pending["accessToken"]

                st, me_pending = request_json("GET", "/suppliers/me", token=sup_token)
                self.assertEqual(st, 200)
                self.assertEqual(me_pending["id"], sup_id)
                self.assertEqual(me_pending["approvalStatus"], "pending")
                self.assertEqual(me_pending["user"]["id"], sup_id)
                self.assertEqual(len(me_pending["stations"]), 1)
                self.assertEqual(len(me_pending["bankDetails"]), 1)

                # Unapproved supplier cannot manage operational charging stations
                st, _ = request_json("GET", "/suppliers/me/stations", token=sup_token)
                self.assertEqual(st, 403)

                # Admin approves supplier -> seeds ChargingStation from split SupplierStation
                st, admin_login = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                self.assertEqual(st, 200)
                admin_token = admin_login["accessToken"]
                st, status_res = request_json(
                    "PATCH",
                    f"/admin/suppliers/{sup_id}/status",
                    {"status": "verified"},
                    token=admin_token,
                )
                self.assertEqual(st, 200)
                self.assertEqual(status_res["status"], "verified")

                # Login & /me now reflect "approved" and seeded station is visible
                st, login_approved = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "opsup@example.com", "password": "Password123"},
                )
                self.assertEqual(st, 200)
                self.assertEqual(login_approved["user"]["approvalStatus"], "approved")

                st, op_stations = request_json("GET", "/suppliers/me/stations", token=sup_token)
                self.assertEqual(st, 200)
                self.assertEqual(len(op_stations), 1)
                self.assertEqual(op_stations[0]["name"], "Seeded Hub")
                self.assertEqual(op_stations[0]["status"], "Inactive")

                # Approved supplier can create an operational station
                st, created_st = request_json(
                    "POST",
                    "/suppliers/me/stations",
                    {
                        "name": "Live Station 2",
                        "location": "Jubilee Hills, Hyderabad",
                        "contact": "9876548001",
                        "type": "DC",
                        "capacity": 120,
                        "total": 4,
                        "available": 4,
                        "price": 15,
                        "hours": "24/7",
                        "status": "Active",
                    },
                    token=sup_token,
                )
                self.assertEqual(st, 201)
                self.assertEqual(created_st["name"], "Live Station 2")

                # Soft-deleted supplier is blocked from /suppliers/me and /suppliers/me/stations
                st, _ = request_json("DELETE", f"/admin/suppliers/{sup_id}", token=admin_token)
                self.assertEqual(st, 200)
                st, _ = request_json("GET", "/suppliers/me", token=sup_token)
                self.assertEqual(st, 403)
                st, _ = request_json("GET", "/suppliers/me/stations", token=sup_token)
                self.assertEqual(st, 403)
        finally:
            server.should_exit = True
            thread.join(timeout=5)


    def test_ev_user_me_profile_details_auth_isolation_and_privacy(self) -> None:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict, dict[str, str]]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return (
                            resp.status,
                            json.loads(resp.read().decode()),
                            {k.lower(): v for k, v in resp.headers.items()},
                        )
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    err_headers = {k.lower(): v for k, v in err.headers.items()}
                    try:
                        return err.code, json.loads(raw), err_headers
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}, err_headers

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                def register_and_login(
                    account_type: str,
                    name: str,
                    email: str,
                    mobile: str,
                    profile: dict | None = None,
                ) -> tuple[int, str]:
                    request_json("POST", "/auth/otp/send", {"contact": email, "contactType": "email"})
                    _, v, _ = request_json(
                        "POST",
                        "/auth/otp/verify",
                        {"contact": email, "contactType": "email", "otp": captured[-1]},
                    )
                    reg_payload: dict = {
                        "verificationToken": v["verificationToken"],
                        "accountType": account_type,
                        "name": name,
                        "email": email,
                        "mobile": mobile,
                        "password": "Password123",
                        "profile": profile or {},
                    }
                    if account_type == "Supplier":
                        reg_payload["bankAccounts"] = [
                            {
                                "accountHolderName": name,
                                "bankName": "HDFC Bank",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "ifscCode": "HDFC0001234",
                                "panNumber": "ABCDE1234F",
                                "isPrimary": True,
                            }
                        ]
                    st_r, reg, _ = request_json("POST", "/auth/register", reg_payload)
                    self.assertEqual(st_r, 201)
                    st_l, log, _ = request_json(
                        "POST",
                        "/auth/login",
                        {"identifier": email, "password": "Password123"},
                    )
                    self.assertEqual(st_l, 200)
                    return reg["user"]["id"], log["accessToken"]

                ev1_id, ev1_token = register_and_login(
                    "EV User",
                    "Ananya Sharma",
                    "ananya@example.com",
                    "9876590001",
                    {
                        "dateOfBirth": "15/05/1998",
                        "gender": "Prefer not to say",
                        "address": "12 Green Park, Delhi",
                        "currentAddress": "45 Koramangala, Bengaluru",
                        "city": "Bengaluru",
                        "pinCode": "560034",
                        "acceptedTerms": "true",
                        "vehicleType": "4 Wheeler",
                        "vehicleModel": "Tata Nexon EV",
                    },
                )
                ev2_id, ev2_token = register_and_login(
                    "EV User",
                    "Rohan Mehta",
                    "rohan@example.com",
                    "9876590002",
                    {
                        "city": "Pune",
                    },
                )
                _, sup_token = register_and_login(
                    "Supplier", "Supplier Denied", "supdeny@example.com", "9876590003"
                )
                _, drv_token = register_and_login(
                    "Driver", "Driver Denied", "drvdeny@example.com", "9876590004"
                )

                # Missing / invalid JWT -> 401
                self.assertEqual(request_json("GET", "/ev-users/me")[0], 401)
                self.assertEqual(
                    request_json("GET", "/ev-users/me", token="invalid.jwt.token")[0], 401
                )

                # Supplier and Driver roles -> 403
                self.assertEqual(request_json("GET", "/ev-users/me", token=sup_token)[0], 403)
                self.assertEqual(request_json("GET", "/ev-users/me", token=drv_token)[0], 403)

                # EV User 1 retrieves only their own exact registration data & Cache-Control header
                st, me1, headers1 = request_json(
                    "GET", f"/ev-users/me?userId={ev2_id}", token=ev1_token
                )
                self.assertEqual(st, 200)
                self.assertEqual(headers1.get("cache-control"), "no-store")
                self.assertEqual(me1["user"]["id"], ev1_id)
                self.assertEqual(me1["user"]["accountType"], "EV User")
                self.assertEqual(me1["user"]["name"], "Ananya Sharma")
                self.assertEqual(me1["user"]["email"], "ananya@example.com")
                self.assertEqual(me1["user"]["mobile"], "+919876590001")
                self.assertEqual(me1["user"]["verifiedContactType"], "email")
                self.assertGreater(me1["user"]["createdAt"], 0)
                self.assertEqual(me1["profile"]["userId"], ev1_id)
                self.assertEqual(me1["profile"]["dateOfBirth"], "1998-05-15")
                self.assertEqual(me1["profile"]["gender"], "Prefer not to say")
                self.assertEqual(me1["profile"]["permanentAddress"], "12 Green Park, Delhi")
                self.assertEqual(
                    me1["profile"]["currentAddress"], "45 Koramangala, Bengaluru"
                )
                self.assertEqual(me1["profile"]["city"], "Bengaluru")
                self.assertEqual(me1["profile"]["pinCode"], "560034")
                self.assertIs(me1["profile"]["acceptedTerms"], True)

                # Ensure no sensitive fields are exposed
                serialized_me1 = json.dumps(me1).lower()
                for forbidden in ("password", "otp", "code_hash"):
                    self.assertNotIn(forbidden, serialized_me1)

                # EV User 2 retrieves only EV User 2 with nullable fields intact
                st, me2, headers2 = request_json("GET", "/ev-users/me", token=ev2_token)
                self.assertEqual(st, 200)
                self.assertEqual(headers2.get("cache-control"), "no-store")
                self.assertEqual(me2["user"]["id"], ev2_id)
                self.assertEqual(me2["user"]["name"], "Rohan Mehta")
                self.assertEqual(me2["profile"]["city"], "Pune")
                self.assertIsNone(me2["profile"]["dateOfBirth"])
                self.assertIsNone(me2["profile"]["gender"])
                self.assertIsNone(me2["profile"]["permanentAddress"])
                self.assertIsNone(me2["profile"]["currentAddress"])
                self.assertIsNone(me2["profile"]["pinCode"])

                # Missing EVUser profile row returns profile=None gracefully
                with Session(engine) as session:
                    ev2_row = session.scalar(select(EVUser).where(EVUser.user_id == ev2_id))
                    self.assertIsNotNone(ev2_row)
                    session.delete(ev2_row)
                    session.commit()
                st, me2_no_profile, _ = request_json("GET", "/ev-users/me", token=ev2_token)
                self.assertEqual(st, 200)
                self.assertEqual(me2_no_profile["user"]["name"], "Rohan Mehta")
                self.assertIsNone(me2_no_profile["profile"])

                # Soft-deleted EV User blocked with 403
                st_a, admin_login, _ = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                self.assertEqual(st_a, 200)
                st_del, _, _ = request_json(
                    "DELETE",
                    f"/admin/users/{ev1_id}",
                    token=admin_login["accessToken"],
                )
                self.assertEqual(st_del, 200)
                self.assertEqual(request_json("GET", "/ev-users/me", token=ev1_token)[0], 403)
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_ev_user_saved_addresses_crud_isolation_and_defaults(self) -> None:
        sock = socket.socket()
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
        sock.close()

        server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error"))
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict, dict[str, str]]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return (
                            resp.status,
                            json.loads(resp.read().decode()),
                            {k.lower(): v for k, v in resp.headers.items()},
                        )
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    err_headers = {k.lower(): v for k, v in err.headers.items()}
                    try:
                        return err.code, json.loads(raw), err_headers
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}, err_headers

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                def register_and_login(
                    account_type: str,
                    name: str,
                    email: str,
                    mobile: str,
                    profile: dict | None = None,
                ) -> tuple[int, str]:
                    request_json("POST", "/auth/otp/send", {"contact": email, "contactType": "email"})
                    _, v, _ = request_json(
                        "POST",
                        "/auth/otp/verify",
                        {"contact": email, "contactType": "email", "otp": captured[-1]},
                    )
                    reg_payload: dict = {
                        "verificationToken": v["verificationToken"],
                        "accountType": account_type,
                        "name": name,
                        "email": email,
                        "mobile": mobile,
                        "password": "Password123",
                        "profile": profile or {},
                    }
                    if account_type == "Supplier":
                        reg_payload["bankAccounts"] = [
                            {
                                "accountHolderName": name,
                                "bankName": "HDFC Bank",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "ifscCode": "HDFC0001234",
                                "panNumber": "ABCDE1234F",
                                "isPrimary": True,
                            }
                        ]
                    st_r, reg, _ = request_json("POST", "/auth/register", reg_payload)
                    self.assertEqual(st_r, 201)
                    st_l, log, _ = request_json(
                        "POST",
                        "/auth/login",
                        {"identifier": email, "password": "Password123"},
                    )
                    self.assertEqual(st_l, 200)
                    return reg["user"]["id"], log["accessToken"]

                ev1_id, ev1_token = register_and_login(
                    "EV User",
                    "Kiran Rao",
                    "kiran@example.com",
                    "9876580001",
                    {
                        "address": "Permanent Reg Street 1",
                        "currentAddress": "Current Reg Street 2",
                        "city": "Hyderabad",
                        "pinCode": "500032",
                        "acceptedTerms": "true",
                    },
                )
                _, ev2_token = register_and_login(
                    "EV User",
                    "Meera Nair",
                    "meera@example.com",
                    "9876580002",
                    {"city": "Kochi", "pinCode": "682001", "acceptedTerms": "true"},
                )
                _, supplier_token = register_and_login(
                    "Supplier",
                    "Volt Owner",
                    "voltowner@example.com",
                    "9876580003",
                    {"stationName": "Volt Hub", "city": "Mumbai", "pinCode": "400001"},
                )
                _, driver_token = register_and_login(
                    "Driver",
                    "Arjun Driver",
                    "arjun.drv@example.com",
                    "9876580004",
                    {"licenseNumber": "DL0120200009999"},
                )

                # Missing / invalid JWT -> 401
                self.assertEqual(request_json("GET", "/ev-users/saved-addresses")[0], 401)
                self.assertEqual(
                    request_json("GET", "/ev-users/saved-addresses", token="invalid.jwt.token")[0],
                    401,
                )

                # Supplier and Driver blocked -> 403
                self.assertEqual(
                    request_json("GET", "/ev-users/saved-addresses", token=supplier_token)[0], 403
                )
                self.assertEqual(
                    request_json("GET", "/ev-users/saved-addresses", token=driver_token)[0], 403
                )

                # Client-provided userId / user_id rejected -> 422
                st_uid, _, _ = request_json(
                    "POST",
                    "/ev-users/saved-addresses",
                    {
                        "userId": 9999,
                        "name": "Kiran Rao",
                        "phone": "9876580001",
                        "address": "Plot 9",
                        "city": "Hyderabad",
                        "pincode": "500081",
                    },
                    token=ev1_token,
                )
                self.assertEqual(st_uid, 422)

                # Validation checks -> 422
                for bad_payload in [
                    {
                        "name": "   ",
                        "phone": "9876580001",
                        "address": "Plot 9",
                        "city": "Hyderabad",
                        "pincode": "500081",
                    },
                    {
                        "name": "Kiran",
                        "phone": "1234567890",
                        "address": "Plot 9",
                        "city": "Hyderabad",
                        "pincode": "500081",
                    },
                    {
                        "name": "Kiran",
                        "phone": "9876580001",
                        "address": "Plot 9",
                        "city": "Hyderabad",
                        "pincode": "50008",
                    },
                    {
                        "name": "Kiran",
                        "phone": "9876580001",
                        "address": "Plot 9",
                        "city": "Hyderabad",
                        "pincode": 500081,
                    },
                ]:
                    st_bad, _, _ = request_json(
                        "POST", "/ev-users/saved-addresses", bad_payload, token=ev1_token
                    )
                    self.assertEqual(st_bad, 422)

                # First address becomes default automatically even with isDefault=False,
                # and normalizes "+91 98765-43210" -> "9876543210"
                st1, created1, h1 = request_json(
                    "POST",
                    "/ev-users/saved-addresses",
                    {
                        "name": "  Kiran Rao Home ",
                        "phone": "+91 98765-43210",
                        "address": "Flat 201, Jubilee Hills",
                        "city": "Hyderabad",
                        "pincode": "500033",
                        "isDefault": False,
                    },
                    token=ev1_token,
                )
                self.assertEqual(st1, 201)
                self.assertEqual(h1.get("cache-control"), "no-store")
                addr1 = created1["address"]
                self.assertEqual(addr1["userId"], ev1_id)
                self.assertEqual(addr1["name"], "Kiran Rao Home")
                self.assertEqual(addr1["phone"], "9876543210")
                self.assertEqual(addr1["pincode"], "500033")
                self.assertTrue(addr1["isDefault"])

                # Second address with isDefault=True switches default atomically
                st2, created2, _ = request_json(
                    "POST",
                    "/ev-users/saved-addresses",
                    {
                        "name": "Kiran Work",
                        "phone": "9123456789",
                        "address": "Tower B, Mindspace",
                        "city": "Hyderabad",
                        "pincode": "500081",
                        "isDefault": True,
                    },
                    token=ev1_token,
                )
                self.assertEqual(st2, 201)
                addr2 = created2["address"]
                self.assertTrue(addr2["isDefault"])

                # Third address with isDefault=False preserves addr2 as default
                st3, created3, _ = request_json(
                    "POST",
                    "/ev-users/saved-addresses",
                    {
                        "name": "Parents House",
                        "phone": "9988776655",
                        "address": "Lane 4, Banjara Hills",
                        "city": "Hyderabad",
                        "pincode": "500034",
                        "isDefault": False,
                    },
                    token=ev1_token,
                )
                self.assertEqual(st3, 201)
                addr3 = created3["address"]
                self.assertFalse(addr3["isDefault"])

                # List addresses verifies exact defaults and no-store header
                st_list, listed, h_list = request_json(
                    "GET", "/ev-users/saved-addresses", token=ev1_token
                )
                self.assertEqual(st_list, 200)
                self.assertEqual(h_list.get("cache-control"), "no-store")
                by_id = {item["id"]: item for item in listed["addresses"]}
                self.assertEqual(set(by_id.keys()), {addr1["id"], addr2["id"], addr3["id"]})
                self.assertFalse(by_id[addr1["id"]]["isDefault"])
                self.assertTrue(by_id[addr2["id"]]["isDefault"])
                self.assertFalse(by_id[addr3["id"]]["isDefault"])

                # SQLite partial unique index enforces at most one default at DB level
                from sqlalchemy.exc import IntegrityError

                with Session(engine) as session:
                    session.add(
                        EVUserSavedAddress(
                            user_id=ev1_id,
                            name="Duplicate Default",
                            phone="9876500000",
                            address="Dup Street",
                            city="Hyderabad",
                            pincode="500001",
                            is_default=True,
                        )
                    )
                    with self.assertRaises(IntegrityError):
                        session.commit()
                    session.rollback()

                # PATCH cannot unset default directly without promoting another
                st_unset, _, _ = request_json(
                    "PATCH",
                    f"/ev-users/saved-addresses/{addr2['id']}",
                    {"isDefault": False},
                    token=ev1_token,
                )
                self.assertEqual(st_unset, 422)

                # PATCH updates fields cleanly
                st_upd, updated, _ = request_json(
                    "PATCH",
                    f"/ev-users/saved-addresses/{addr3['id']}",
                    {"city": "Secunderabad", "pincode": "500003"},
                    token=ev1_token,
                )
                self.assertEqual(st_upd, 200)
                self.assertEqual(updated["address"]["city"], "Secunderabad")
                self.assertEqual(updated["address"]["pincode"], "500003")

                # Set default via /default endpoint
                st_def, def_resp, _ = request_json(
                    "PATCH",
                    f"/ev-users/saved-addresses/{addr1['id']}/default",
                    token=ev1_token,
                )
                self.assertEqual(st_def, 200)
                self.assertTrue(def_resp["address"]["isDefault"])

                # Delete default address (addr1) promotes oldest remaining (addr2)
                st_del_def, del_resp, _ = request_json(
                    "DELETE",
                    f"/ev-users/saved-addresses/{addr1['id']}",
                    token=ev1_token,
                )
                self.assertEqual(st_del_def, 200)
                self.assertEqual(del_resp["promotedDefaultId"], addr2["id"])

                # Cross-user isolation: EV User 2 cannot list/modify/default/delete EV User 1's addresses
                st_ev2_list, ev2_list, _ = request_json(
                    "GET", "/ev-users/saved-addresses", token=ev2_token
                )
                self.assertEqual(st_ev2_list, 200)
                self.assertEqual(ev2_list["addresses"], [])
                self.assertEqual(
                    request_json(
                        "PATCH",
                        f"/ev-users/saved-addresses/{addr2['id']}",
                        {"city": "Hacked"},
                        token=ev2_token,
                    )[0],
                    404,
                )
                self.assertEqual(
                    request_json(
                        "PATCH",
                        f"/ev-users/saved-addresses/{addr2['id']}/default",
                        token=ev2_token,
                    )[0],
                    404,
                )
                self.assertEqual(
                    request_json(
                        "DELETE",
                        f"/ev-users/saved-addresses/{addr2['id']}",
                        token=ev2_token,
                    )[0],
                    404,
                )

                # Persistence across logout + fresh login
                st_relog, relog, _ = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "kiran@example.com", "password": "Password123"},
                )
                self.assertEqual(st_relog, 200)
                st_after_relog, after_relog, _ = request_json(
                    "GET", "/ev-users/saved-addresses", token=relog["accessToken"]
                )
                self.assertEqual(st_after_relog, 200)
                self.assertEqual(len(after_relog["addresses"]), 2)
                default_ids = [a["id"] for a in after_relog["addresses"] if a["isDefault"]]
                self.assertEqual(default_ids, [addr2["id"]])

                # Registration permanent/current addresses remain separate and unchanged
                st_me, me_data, _ = request_json(
                    "GET", "/ev-users/me", token=relog["accessToken"]
                )
                self.assertEqual(st_me, 200)
                self.assertEqual(
                    me_data["profile"]["permanentAddress"], "Permanent Reg Street 1"
                )
                self.assertEqual(
                    me_data["profile"]["currentAddress"], "Current Reg Street 2"
                )
                self.assertEqual(me_data["profile"]["city"], "Hyderabad")
                self.assertEqual(me_data["profile"]["pinCode"], "500032")

                # Soft-deleted EV User blocked with 403
                st_a, admin_login, _ = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                self.assertEqual(st_a, 200)
                self.assertEqual(
                    request_json(
                        "DELETE",
                        f"/admin/users/{ev1_id}",
                        token=admin_login["accessToken"],
                    )[0],
                    200,
                )
                self.assertEqual(
                    request_json(
                        "GET", "/ev-users/saved-addresses", token=relog["accessToken"]
                    )[0],
                    403,
                )
                self.assertEqual(
                    request_json(
                        "POST",
                        "/ev-users/saved-addresses",
                        {
                            "name": "Blocked",
                            "phone": "9876580001",
                            "address": "Blocked St",
                            "city": "Hyderabad",
                            "pincode": "500001",
                        },
                        token=relog["accessToken"],
                    )[0],
                    403,
                )
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_saved_addresses_migration_dry_run_and_idempotency(self) -> None:
        temp_mig_dir = tempfile.TemporaryDirectory()
        mig_db_path = os.path.join(temp_mig_dir.name, "mig_saved_addresses.db")
        mig_url = f"sqlite:///{mig_db_path}"
        try:
            from sqlalchemy import create_engine as _create_engine

            pre_engine = _create_engine(mig_url)
            try:
                Base.metadata.create_all(
                    pre_engine,
                    tables=[
                        User.__table__,
                        Base.metadata.tables["otp_codes"],
                        EVUser.__table__,
                        EVUserVehicle.__table__,
                        Supplier.__table__,
                        SupplierStation.__table__,
                        SupplierBankDetail.__table__,
                        Driver.__table__,
                        DataMigrationMarker.__table__,
                    ],
                )
                self.assertNotIn(
                    "ev_user_saved_addresses",
                    set(inspect(pre_engine).get_table_names()),
                )
            finally:
                pre_engine.dispose()

            buf = io.StringIO()
            with redirect_stdout(buf):
                run_migration(mig_url, dry_run=True)
            dry_output = buf.getvalue()
            self.assertIn("ev_user_saved_addresses", dry_output)

            check_engine = _create_engine(mig_url)
            try:
                self.assertNotIn(
                    "ev_user_saved_addresses",
                    set(inspect(check_engine).get_table_names()),
                )
            finally:
                check_engine.dispose()

            # Execute migration once, then re-run to verify idempotency
            run_migration(mig_url, dry_run=False)
            run_migration(mig_url, dry_run=False)

            post_engine = _create_engine(mig_url)
            try:
                post_insp = inspect(post_engine)
                self.assertIn("ev_user_saved_addresses", set(post_insp.get_table_names()))
                idx_names = {
                    idx["name"] for idx in post_insp.get_indexes("ev_user_saved_addresses")
                }
                self.assertIn("ix_ev_user_saved_addresses_single_default", idx_names)
            finally:
                post_engine.dispose()

            sql_path = Path(BACKEND_DIR) / "migrations" / "005_create_ev_user_saved_addresses.sql"
            sql_text = sql_path.read_text(encoding="utf-8")
            self.assertIn("CREATE TABLE IF NOT EXISTS ev_user_saved_addresses", sql_text)
            self.assertIn("REFERENCES users(id) ON DELETE CASCADE", sql_text)
            self.assertIn("ix_ev_user_saved_addresses_single_default", sql_text)
            self.assertIn("WHERE is_default IS TRUE", sql_text)
        finally:
            temp_mig_dir.cleanup()

    def test_supplier_normalization_coordinates_and_admin_approval(self) -> None:
        sock = socket.socket()
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
        sock.close()

        server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error"))
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict | list]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                request_json(
                    "POST",
                    "/auth/otp/send",
                    {"contact": "normsup@example.com", "contactType": "email"},
                )
                _, ver = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {
                        "contact": "normsup@example.com",
                        "contactType": "email",
                        "otp": captured[-1],
                    },
                )

                bad_coord_payload = {
                    "verificationToken": ver["verificationToken"],
                    "accountType": "Supplier",
                    "name": "Normalized Owner",
                    "email": "normsup@example.com",
                    "mobile": "9876570001",
                    "password": "Password123",
                    "profile": {
                        "city": "Hyderabad",
                        "stationName": "Bad Coord Hub",
                        "stationLatitude": 95.0,
                        "stationLongitude": 78.4,
                        "paymentMethods": "UPI",
                    },
                    "bankAccounts": [
                        {
                            "accountHolderName": "Normalized Owner",
                            "bankName": "HDFC Bank",
                            "accountNumber": "123456789012",
                            "confirmAccountNumber": "123456789012",
                            "ifscCode": "HDFC0001234",
                            "panNumber": "ABCDE1234F",
                            "isPrimary": True,
                        }
                    ],
                }
                self.assertEqual(request_json("POST", "/auth/register", bad_coord_payload)[0], 422)

                good_payload = {
                    "verificationToken": ver["verificationToken"],
                    "accountType": "Supplier",
                    "name": "Normalized Owner",
                    "email": "normsup@example.com",
                    "mobile": "9876570001",
                    "password": "Password123",
                    "profile": {
                        "city": "Hyderabad",
                        "stationName": "Hitech Fast Hub",
                        "stationAddress": "Plot 42, Hitech City",
                        "stationCity": "Hyderabad",
                        "stationPinCode": "500081",
                        "stationType": "Public",
                        "chargerCount": "6",
                        "chargerType": "DC",
                        "chargerCapacity": "120",
                        "operatingHours": "24/7",
                        "contactPerson": "Ramesh",
                        "stationPhone": "9876570002",
                        "stationLatitude": 17.4435,
                        "stationLongitude": 78.3772,
                        "paymentMethods": "UPI, Credit Card",
                    },
                    "bankAccounts": [
                        {
                            "accountHolderName": "Normalized Owner",
                            "bankName": "HDFC Bank",
                            "accountNumber": "123456789012",
                            "confirmAccountNumber": "123456789012",
                            "ifscCode": "HDFC0001234",
                            "panNumber": "ABCDE1234F",
                            "isPrimary": True,
                        }
                    ],
                }
                st_reg, reg_resp = request_json("POST", "/auth/register", good_payload)
                self.assertEqual(st_reg, 201)
                sup_uid = reg_resp["user"]["id"]

                with Session(engine) as session:
                    sup_row = session.scalar(select(Supplier).where(Supplier.user_id == sup_uid))
                    self.assertIsNotNone(sup_row)
                    self.assertEqual(sup_row.accepted_payment_methods, "UPI, Credit Card")
                    for col_name in SUPPLIER_LEGACY_STATION_COLUMNS:
                        self.assertFalse(hasattr(sup_row, col_name))
                    st_row = session.scalar(
                        select(SupplierStation).where(SupplierStation.user_id == sup_uid)
                    )
                    self.assertIsNotNone(st_row)
                    self.assertAlmostEqual(st_row.station_latitude, 17.4435)
                    self.assertAlmostEqual(st_row.station_longitude, 78.3772)

                _, sup_log = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "normsup@example.com", "password": "Password123"},
                )
                sup_token = sup_log["accessToken"]

                # Coordinate validation on /suppliers/stations PATCH
                st_bad_patch, _ = request_json(
                    "PATCH",
                    f"/suppliers/stations/{st_row.id}",
                    {"stationLongitude": -190.0},
                    token=sup_token,
                )
                self.assertEqual(st_bad_patch, 422)

                st_me, me_data = request_json("GET", "/suppliers/me", token=sup_token)
                self.assertEqual(st_me, 200)
                self.assertEqual(me_data["profile"]["acceptedPaymentMethods"], "UPI, Credit Card")
                self.assertAlmostEqual(me_data["stations"][0]["stationLatitude"], 17.4435)
                self.assertAlmostEqual(me_data["stations"][0]["stationLongitude"], 78.3772)

                _, adm_log = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                admin_token = adm_log["accessToken"]

                st_adm_list, adm_suppliers = request_json(
                    "GET", "/admin/suppliers", token=admin_token
                )
                self.assertEqual(st_adm_list, 200)
                rec = next(item for item in adm_suppliers if item["userId"] == sup_uid)
                self.assertEqual(rec["stationName"], "Hitech Fast Hub")
                self.assertEqual(rec["paymentMethods"], "UPI, Credit Card")
                self.assertEqual(rec["chargerCount"], 6)

                st_approve, _ = request_json(
                    "PATCH",
                    f"/admin/suppliers/{sup_uid}/status",
                    {"status": "verified"},
                    token=admin_token,
                )
                self.assertEqual(st_approve, 200)

                with Session(engine) as session:
                    cs = session.scalar(
                        select(ChargingStation).where(ChargingStation.user_id == sup_uid)
                    )
                    self.assertIsNotNone(cs)
                    self.assertEqual(cs.name, "Hitech Fast Hub")
                    self.assertAlmostEqual(cs.latitude, 17.4435)
                    self.assertAlmostEqual(cs.longitude, 78.3772)
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_supplier_normalization_migration_006_safety_coordinates_and_opt_in_drop(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            mig_db = Path(tmp_dir) / "mig_006_norm.db"
            conn = sqlite3.connect(mig_db)
            conn.executescript(
                """
                CREATE TABLE users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    account_type VARCHAR NOT NULL,
                    name VARCHAR NOT NULL,
                    email VARCHAR NOT NULL UNIQUE,
                    mobile VARCHAR NOT NULL UNIQUE,
                    password_hash VARCHAR NOT NULL,
                    verified_contact_type VARCHAR NOT NULL,
                    profile TEXT NOT NULL DEFAULT '{}',
                    created_at FLOAT NOT NULL
                );
                CREATE TABLE otp_codes (
                    contact VARCHAR NOT NULL PRIMARY KEY,
                    otp VARCHAR(6),
                    code_hash VARCHAR NOT NULL,
                    contact_type VARCHAR NOT NULL DEFAULT 'mobile',
                    is_verified BOOLEAN NOT NULL DEFAULT 0,
                    sent_at FLOAT NOT NULL,
                    expires_at FLOAT NOT NULL,
                    verified_at FLOAT,
                    attempts INTEGER NOT NULL DEFAULT 0
                );
                CREATE TABLE suppliers (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE, gender VARCHAR(32), permanent_address TEXT,
                    current_address TEXT, city VARCHAR(100), pin_code VARCHAR(6),
                    accepted_terms BOOLEAN, station_name VARCHAR(150), station_address TEXT,
                    station_city VARCHAR(100), station_pin_code VARCHAR(6), station_type VARCHAR(20),
                    charger_count INTEGER, charger_type VARCHAR(16), charger_capacity_kw FLOAT,
                    operating_hours VARCHAR(100), contact_person VARCHAR(100), station_phone VARCHAR(16),
                    station_latitude FLOAT, station_longitude FLOAT,
                    accepted_payment_methods TEXT, approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE supplier_stations (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    station_name VARCHAR(150), station_address TEXT, station_city VARCHAR(100),
                    station_pin_code VARCHAR(6), station_type VARCHAR(20), charger_count INTEGER,
                    charger_type VARCHAR(16), charger_capacity_kw FLOAT, operating_hours VARCHAR(100),
                    contact_person VARCHAR(100), station_phone VARCHAR(16),
                    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE VIEW suppliers_view AS
                SELECT
                    u.id AS user_id, u.account_type, u.name, u.email, u.mobile,
                    u.verified_contact_type, u.created_at AS user_created_at,
                    p.id AS profile_id, p.date_of_birth, p.gender, p.permanent_address,
                    p.current_address, p.city, p.pin_code, p.accepted_terms,
                    p.station_name, p.station_address, p.station_city, p.station_pin_code,
                    p.station_type, p.charger_count, p.charger_type, p.charger_capacity_kw,
                    p.operating_hours, p.contact_person, p.station_phone,
                    p.accepted_payment_methods, p.approval_status, p.created_at, p.updated_at
                FROM users u INNER JOIN suppliers p ON p.user_id = u.id;
                CREATE TABLE ev_users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE, gender VARCHAR(32), vehicle_type VARCHAR(32),
                    vehicle_model VARCHAR(100), connector_type VARCHAR(32),
                    charging_preference VARCHAR(32), permanent_address TEXT,
                    current_address TEXT, city VARCHAR(100), pin_code VARCHAR(6),
                    accepted_terms BOOLEAN, created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE ev_user_vehicles (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    vehicle_type VARCHAR(32), vehicle_brand VARCHAR(100), vehicle_model VARCHAR(100),
                    registration_number VARCHAR(32), ev_type VARCHAR(32), battery_capacity_kwh FLOAT,
                    connector_type VARCHAR(32), charging_preference VARCHAR(32),
                    is_primary BOOLEAN NOT NULL DEFAULT 0, created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE ev_user_saved_addresses (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    name VARCHAR(100) NOT NULL, phone VARCHAR(16) NOT NULL,
                    address TEXT NOT NULL, city VARCHAR(100) NOT NULL, pincode VARCHAR(6) NOT NULL,
                    label VARCHAR(32), is_default BOOLEAN NOT NULL DEFAULT 0,
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE UNIQUE INDEX ix_ev_user_saved_addresses_single_default
                    ON ev_user_saved_addresses (user_id) WHERE is_default = 1;
                CREATE TABLE supplier_bank_details (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    account_holder_name VARCHAR(150) NOT NULL, bank_name VARCHAR(150) NOT NULL,
                    branch_name VARCHAR(150), account_type VARCHAR(32) NOT NULL DEFAULT 'savings',
                    ifsc_code VARCHAR(11) NOT NULL, account_number_encrypted TEXT NOT NULL,
                    account_number_hmac VARCHAR(64) NOT NULL, account_number_last4 VARCHAR(4) NOT NULL,
                    pan_number_encrypted TEXT, pan_number_hmac VARCHAR(64), pan_masked VARCHAR(10),
                    gst_number VARCHAR(15), upi_id VARCHAR(100), is_primary BOOLEAN NOT NULL DEFAULT 0,
                    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE drivers (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE, gender VARCHAR(32), permanent_address TEXT,
                    current_address TEXT, city VARCHAR(100), pin_code VARCHAR(6),
                    driving_license_number VARCHAR(32), license_expiry_date DATE,
                    emergency_contact_name VARCHAR(100), emergency_contact_mobile VARCHAR(16),
                    driver_code VARCHAR(20), accepted_terms BOOLEAN,
                    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE data_migration_markers (
                    id INTEGER NOT NULL PRIMARY KEY,
                    migration_key VARCHAR(64) NOT NULL,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    status VARCHAR(32) NOT NULL DEFAULT 'completed',
                    completed_at FLOAT NOT NULL,
                    UNIQUE (migration_key, user_id)
                );

                INSERT INTO users VALUES
                    (1, 'Supplier', 'Matched Multi', 'mm@example.com', '+919800030001', 'h', 'email', '{}', 10.0),
                    (2, 'Supplier', 'Newer Edited', 'ne@example.com', '+919800030002', 'h', 'email', '{}', 10.0),
                    (24, 'Supplier', 'Unresolved 24', 'u24@example.com', '+919800030024', 'h', 'email', '{}', 10.0),
                    (35, 'Supplier', 'Clean Split', 'u35@example.com', '+919800030035', 'h', 'email', '{}', 10.0);

                INSERT INTO suppliers (
                    id, user_id, city, station_name, station_city, station_latitude, station_longitude,
                    accepted_payment_methods, approval_status, created_at, updated_at
                ) VALUES
                    (1, 1, 'Hyderabad', 'Matched Hub', 'Hyderabad', 17.44, 78.38, 'UPI', 'verified', 10.0, 10.0),
                    (2, 2, 'Pune', 'Legacy Pune Hub', 'Pune', 18.52, 73.85, 'Card', 'pending', 10.0, 10.0),
                    (3, 24, 'Delhi', 'User 24 Station', 'Delhi', 28.61, 77.20, 'UPI', 'pending', 10.0, 10.0),
                    (4, 35, 'Chennai', NULL, NULL, NULL, NULL, 'UPI, Card', 'pending', 10.0, 10.0);

                INSERT INTO supplier_stations (id, user_id, station_name, station_city, approval_status, created_at, updated_at) VALUES
                    (101, 1, 'Matched Hub', 'Hyderabad', 'verified', 10.0, 10.0),
                    (102, 1, 'Unrelated Second Station', 'Secunderabad', 'verified', 11.0, 11.0),
                    (103, 2, 'Updated Newer Hub', 'Mumbai', 'pending', 10.0, 50.0),
                    (104, 35, 'Clean Split Hub', 'Chennai', 'pending', 10.0, 10.0);

                -- Marker alone for user 24 and marker for user 2 (whose split station is newer)
                INSERT INTO data_migration_markers (migration_key, user_id, status, completed_at) VALUES
                    ('supplier_stations_003', 1, 'completed', 10.0),
                    ('supplier_stations_003', 2, 'completed', 20.0),
                    ('supplier_stations_003', 24, 'completed', 20.0),
                    ('supplier_stations_003', 35, 'completed', 10.0);
                """
            )
            conn.commit()
            conn.close()

            mig_url = f"sqlite:///{mig_db.as_posix()}"

            # 1) Normal migration (non-destructive) adds coords & copies coords ONLY to matching station 101,
            #    NEVER to 102 (unrelated second station) and NEVER overwrites 103 (newer edited station).
            run_migration(mig_url, dry_run=False, drop_legacy_supplier_columns=False)

            conn = sqlite3.connect(mig_db)
            sup_cols_after_phase1 = {r[1] for r in conn.execute("PRAGMA table_info(suppliers)").fetchall()}
            self.assertIn("station_name", sup_cols_after_phase1)
            st_101 = conn.execute(
                "SELECT station_name, station_latitude, station_longitude FROM supplier_stations WHERE id = 101"
            ).fetchone()
            st_102 = conn.execute(
                "SELECT station_name, station_latitude, station_longitude FROM supplier_stations WHERE id = 102"
            ).fetchone()
            st_103 = conn.execute(
                "SELECT station_name, station_latitude, station_longitude FROM supplier_stations WHERE id = 103"
            ).fetchone()
            # suppliers_view keeps one row per supplier
            view_rows = conn.execute(
                "SELECT user_id, station_name, accepted_payment_methods FROM suppliers_view ORDER BY user_id"
            ).fetchall()
            conn.close()

            self.assertEqual(st_101, ("Matched Hub", 17.44, 78.38))
            self.assertEqual(st_102, ("Unrelated Second Station", None, None))
            self.assertEqual(st_103, ("Updated Newer Hub", None, None))
            self.assertEqual(
                view_rows,
                [
                    (1, "Matched Hub", "UPI"),
                    (2, "Updated Newer Hub", "Card"),
                    (24, None, "UPI"),
                    (35, "Clean Split Hub", "UPI, Card"),
                ],
            )

            from sqlalchemy import create_engine as _create_engine

            audit_engine = _create_engine(mig_url)
            try:
                pre_drop_audit = audit_supplier_normalization(audit_engine)
                self.assertEqual(pre_drop_audit["unresolved_missing_station"], [24])
                self.assertEqual(pre_drop_audit["matched_users"], [1])
                self.assertEqual(pre_drop_audit["newer_split_users"], [2])
                self.assertEqual(pre_drop_audit["expected_null_users"], [35])
                self.assertFalse(pre_drop_audit["safe_to_drop"])
            finally:
                audit_engine.dispose()

            # 2) Opt-in destructive drop MUST ABORT because user 24 has non-null legacy data with 0 stations
            #    even though user 24 has a 'completed' marker!
            with self.assertRaises(RuntimeError) as ctx:
                run_migration(mig_url, dry_run=False, drop_legacy_supplier_columns=True)
            self.assertIn("24", str(ctx.exception))

            # Verify columns were NOT dropped after abort
            conn = sqlite3.connect(mig_db)
            sup_cols_still_present = {r[1] for r in conn.execute("PRAGMA table_info(suppliers)").fetchall()}
            self.assertIn("station_name", sup_cols_still_present)
            # Now explicitly migrate user 24 cleanly (as an approved backfill)
            conn.execute(
                """
                INSERT INTO supplier_stations (
                    user_id, station_name, station_city, station_latitude, station_longitude,
                    approval_status, created_at, updated_at
                ) VALUES (24, 'User 24 Station', 'Delhi', 28.61, 77.20, 'pending', 10.0, 10.0)
                """
            )
            conn.commit()
            conn.close()

            # 3) Dry-run with opt-in drop reports statements without modifying DB
            dry_buf = io.StringIO()
            with redirect_stdout(dry_buf):
                run_migration(mig_url, dry_run=True, drop_legacy_supplier_columns=True)
            self.assertIn("DROP COLUMN station_name", dry_buf.getvalue())
            conn = sqlite3.connect(mig_db)
            self.assertIn(
                "station_name",
                {r[1] for r in conn.execute("PRAGMA table_info(suppliers)").fetchall()},
            )
            conn.close()

            # 4) Execute opt-in contract drop now that all checks pass, then re-run idempotently
            run_migration(mig_url, dry_run=False, drop_legacy_supplier_columns=True)
            run_migration(mig_url, dry_run=False, drop_legacy_supplier_columns=False)

            conn = sqlite3.connect(mig_db)
            final_sup_cols = {r[1] for r in conn.execute("PRAGMA table_info(suppliers)").fetchall()}
            for col_name in SUPPLIER_LEGACY_STATION_COLUMNS:
                self.assertNotIn(col_name, final_sup_cols)
            self.assertIn("accepted_payment_methods", final_sup_cols)
            self.assertIn("station_latitude", final_sup_cols)
            self.assertIn("station_longitude", final_sup_cols)
            post_view_rows = conn.execute(
                "SELECT user_id, station_name, accepted_payment_methods FROM suppliers_view ORDER BY user_id"
            ).fetchall()
            self.assertEqual(
                post_view_rows,
                [
                    (1, "Matched Hub", "UPI"),
                    (2, "Updated Newer Hub", "Card"),
                    (24, "User 24 Station", "UPI"),
                    (35, "Clean Split Hub", "UPI, Card"),
                ],
            )
            conn.close()

            # Verify 006 SQL file safety & opt-in contract guards
            sql_006 = (BACKEND_DIR / "migrations" / "006_normalize_suppliers.sql").read_text(
                encoding="utf-8"
            )
            self.assertIn("evconnect.drop_legacy_supplier_columns", sql_006)
            self.assertIn("evconnect.approve_legacy_backfill", sql_006)
            self.assertIn("CREATE OR REPLACE VIEW suppliers_view", sql_006)
            self.assertIn("information_schema.view_column_usage", sql_006)
            self.assertIn("pg_depend", sql_006)
            sql_003 = (BACKEND_DIR / "migrations" / "003_split_supplier_tables.sql").read_text(
                encoding="utf-8"
            )
            self.assertIn("information_schema.columns", sql_003)

    def test_inconsistent_completed_marker_detection_dry_run_and_repair_sql(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            mig_db = Path(tmp_dir) / "mig_inconsistent_markers.db"
            conn = sqlite3.connect(mig_db)
            conn.executescript(
                """
                CREATE TABLE users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    account_type VARCHAR NOT NULL,
                    name VARCHAR NOT NULL,
                    email VARCHAR NOT NULL UNIQUE,
                    mobile VARCHAR NOT NULL UNIQUE,
                    password_hash VARCHAR NOT NULL,
                    verified_contact_type VARCHAR NOT NULL,
                    profile TEXT NOT NULL DEFAULT '{}',
                    created_at FLOAT NOT NULL
                );
                CREATE TABLE otp_codes (
                    contact VARCHAR NOT NULL PRIMARY KEY,
                    otp VARCHAR(6),
                    code_hash VARCHAR NOT NULL,
                    contact_type VARCHAR NOT NULL DEFAULT 'mobile',
                    is_verified BOOLEAN NOT NULL DEFAULT 0,
                    sent_at FLOAT NOT NULL,
                    expires_at FLOAT NOT NULL,
                    verified_at FLOAT,
                    attempts INTEGER NOT NULL DEFAULT 0
                );
                CREATE TABLE suppliers (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE, gender VARCHAR(32), permanent_address TEXT,
                    current_address TEXT, city VARCHAR(100), pin_code VARCHAR(6),
                    accepted_terms BOOLEAN, station_name VARCHAR(150), station_address TEXT,
                    station_city VARCHAR(100), station_pin_code VARCHAR(6), station_type VARCHAR(20),
                    charger_count INTEGER, charger_type VARCHAR(16), charger_capacity_kw FLOAT,
                    operating_hours VARCHAR(100), contact_person VARCHAR(100), station_phone VARCHAR(16),
                    station_latitude FLOAT, station_longitude FLOAT,
                    accepted_payment_methods TEXT, approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE supplier_stations (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    station_name VARCHAR(150), station_address TEXT, station_city VARCHAR(100),
                    station_pin_code VARCHAR(6), station_type VARCHAR(20), charger_count INTEGER,
                    charger_type VARCHAR(16), charger_capacity_kw FLOAT, operating_hours VARCHAR(100),
                    contact_person VARCHAR(100), station_phone VARCHAR(16),
                    station_latitude FLOAT, station_longitude FLOAT,
                    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE ev_users (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE, gender VARCHAR(32), vehicle_type VARCHAR(32),
                    vehicle_model VARCHAR(100), connector_type VARCHAR(32),
                    charging_preference VARCHAR(32), permanent_address TEXT,
                    current_address TEXT, city VARCHAR(100), pin_code VARCHAR(6),
                    accepted_terms BOOLEAN, created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE ev_user_vehicles (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    vehicle_type VARCHAR(32), vehicle_brand VARCHAR(100), vehicle_model VARCHAR(100),
                    registration_number VARCHAR(32), ev_type VARCHAR(32), battery_capacity_kwh FLOAT,
                    connector_type VARCHAR(32), charging_preference VARCHAR(32),
                    is_primary BOOLEAN NOT NULL DEFAULT 0, created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE ev_user_saved_addresses (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    name VARCHAR(100) NOT NULL, phone VARCHAR(16) NOT NULL,
                    address TEXT NOT NULL, city VARCHAR(100) NOT NULL, pincode VARCHAR(6) NOT NULL,
                    label VARCHAR(32), is_default BOOLEAN NOT NULL DEFAULT 0,
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE UNIQUE INDEX ix_ev_user_saved_addresses_single_default
                    ON ev_user_saved_addresses (user_id) WHERE is_default = 1;
                CREATE TABLE supplier_bank_details (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    account_holder_name VARCHAR(150) NOT NULL, bank_name VARCHAR(150) NOT NULL,
                    branch_name VARCHAR(150), account_type VARCHAR(32) NOT NULL DEFAULT 'savings',
                    ifsc_code VARCHAR(11) NOT NULL, account_number_encrypted TEXT NOT NULL,
                    account_number_hmac VARCHAR(64) NOT NULL, account_number_last4 VARCHAR(4) NOT NULL,
                    pan_number_encrypted TEXT, pan_number_hmac VARCHAR(64), pan_masked VARCHAR(10),
                    gst_number VARCHAR(15), upi_id VARCHAR(100), is_primary BOOLEAN NOT NULL DEFAULT 0,
                    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE drivers (
                    id INTEGER NOT NULL PRIMARY KEY,
                    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
                    date_of_birth DATE, gender VARCHAR(32), permanent_address TEXT,
                    current_address TEXT, city VARCHAR(100), pin_code VARCHAR(6),
                    driving_license_number VARCHAR(32), license_expiry_date DATE,
                    emergency_contact_name VARCHAR(100), emergency_contact_mobile VARCHAR(16),
                    driver_code VARCHAR(20), accepted_terms BOOLEAN,
                    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL, updated_at FLOAT NOT NULL
                );
                CREATE TABLE data_migration_markers (
                    id INTEGER NOT NULL PRIMARY KEY,
                    migration_key VARCHAR(64) NOT NULL,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    status VARCHAR(32) NOT NULL DEFAULT 'completed',
                    completed_at FLOAT NOT NULL,
                    UNIQUE (migration_key, user_id)
                );

                INSERT INTO users VALUES
                    (18, 'Supplier', 'Sup 18', 's18@example.com', '+919800050018', 'h', 'email', '{}', 10.0),
                    (24, 'Supplier', 'Sup 24', 's24@example.com', '+919800050024', 'h', 'email', '{}', 10.0),
                    (34, 'Supplier', 'Sup 34', 's34@example.com', '+919800050034', 'h', 'email', '{}', 10.0),
                    (39, 'Supplier', 'Coords Only 39', 's39@example.com', '+919800050039', 'h', 'email', '{}', 10.0);

                INSERT INTO suppliers (
                    id, user_id, city, station_name, station_city, station_latitude, station_longitude,
                    accepted_payment_methods, approval_status, created_at, updated_at
                ) VALUES
                    (1, 18, 'Hyderabad', 'Hub 18', 'Hyderabad', NULL, NULL, 'UPI', 'verified', 10.0, 10.0),
                    (2, 24, 'Delhi', 'Legacy 24 Station', 'Delhi', NULL, NULL, 'UPI', 'verified', 10.0, 10.0),
                    (3, 34, 'Pune', 'Legacy 34 Station', 'Pune', 18.5204, 73.8567, 'Card', 'pending', 10.0, 10.0),
                    (4, 39, 'Mumbai', NULL, NULL, 19.0760, 72.8777, 'UPI', 'pending', 10.0, 10.0);

                INSERT INTO supplier_stations (id, user_id, station_name, station_city, approval_status, created_at, updated_at) VALUES
                    (1, 18, 'Hub 18', 'Hyderabad', 'verified', 10.0, 10.0);

                INSERT INTO data_migration_markers (migration_key, user_id, status, completed_at) VALUES
                    ('supplier_stations_003', 18, 'completed', 10.0),
                    ('supplier_stations_003', 24, 'completed', 20.0),
                    ('supplier_stations_003', 34, 'completed', 20.0);
                """
            )
            conn.commit()
            conn.close()

            mig_url = f"sqlite:///{mig_db.as_posix()}"

            # 1) Dry-run must report 0 legacy backfills for already-marked inconsistent [24, 34],
            #    warn explicitly about inconsistent markers, and count coordinate-only user 39 accurately!
            dry_buf = io.StringIO()
            with redirect_stdout(dry_buf):
                run_migration(mig_url, dry_run=True)
            dry_out = dry_buf.getvalue()
            self.assertIn("[DRY-RUN] Would backfill 1 supplier station record(s).", dry_out)
            self.assertIn(
                "Inconsistent supplier_stations_003 marker(s) for user_id(s) [24, 34]",
                dry_out,
            )

            # Dry-run performed no writes
            conn = sqlite3.connect(mig_db)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM supplier_stations").fetchone()[0], 1)
            conn.close()

            # 2) Live non-destructive migration preserves [24, 34] untouched (no silent resurrection),
            #    backfills coordinate-only 39 without false 'completed' with 0 rows, and emits warning.
            live_buf = io.StringIO()
            with redirect_stdout(live_buf):
                run_migration(mig_url, dry_run=False)
            live_out = live_buf.getvalue()
            self.assertIn("Backfilled 1 supplier station record(s) into supplier_stations.", live_out)
            self.assertIn("Inconsistent supplier_stations_003 marker(s) for user_id(s) [24, 34]", live_out)

            conn = sqlite3.connect(mig_db)
            row_39 = conn.execute(
                "SELECT station_latitude, station_longitude FROM supplier_stations WHERE user_id = 39"
            ).fetchone()
            self.assertEqual(row_39, (19.0760, 72.8777))
            self.assertEqual(
                conn.execute("SELECT COUNT(*) FROM supplier_stations WHERE user_id IN (24, 34)").fetchone()[0],
                0,
            )
            conn.close()

            # 3) Read-only normalization audit reports [24, 34] as unresolved & blocks column drop
            audit_buf = io.StringIO()
            with redirect_stdout(audit_buf):
                audit = run_read_only_normalization_audit(mig_url)
            self.assertEqual(audit["unresolved_missing_station"], [24, 34])
            self.assertFalse(audit["safe_to_drop"])
            with self.assertRaises(RuntimeError):
                run_migration(mig_url, dry_run=False, drop_legacy_supplier_columns=True)

            # 4) Verify repair SQL script properties cleanly
            repair_sql = (BACKEND_DIR / "migrations" / "repair_003_users_24_34.sql").read_text(
                encoding="utf-8"
            )
            repair_no_comments = "\n".join(
                line for line in repair_sql.splitlines() if not line.lstrip().startswith("--")
            ).upper()
            self.assertIn("ARRAY[24, 34]", repair_sql)
            self.assertIn("LOCK TABLE supplier_stations IN SHARE ROW EXCLUSIVE MODE", repair_sql)
            self.assertIn("LOCK TABLE data_migration_markers IN SHARE ROW EXCLUSIVE MODE", repair_sql)
            self.assertIn("last_value, is_called", repair_sql)
            self.assertIn("NOT EXISTS (", repair_sql)
            self.assertIn("station_address", repair_sql)
            self.assertNotIn("charging_stations", repair_no_comments.lower())
            self.assertNotIn("supplier_bank_details", repair_no_comments.lower())
            self.assertNotIn("DROP COLUMN", repair_no_comments)

    def test_merged_supplier_profile_stations_remapping_and_multi_station_safety(self) -> None:
        openapi_paths = app.openapi()["paths"]
        self.assertIn("/api/v1/suppliers/me/profile", openapi_paths)
        self.assertIn("/api/v1/suppliers/me/reviews", openapi_paths)
        self.assertIn("/api/v1/stations", openapi_paths)
        self.assertIn("/api/v1/stations/{station_id}/reviews", openapi_paths)

        # Ensure no duplicate GET /api/v1/suppliers/me route was reintroduced
        from app.main import supplier_router, suppliers_router

        supplier_me_gets = [
            f"{prefix}{getattr(r, 'path', '')}"
            for r_obj, prefix in ((suppliers_router, "/api/v1"), (supplier_router, "/api/v1"))
            for r in r_obj.routes
            if f"{prefix}{getattr(r, 'path', '')}" == "/api/v1/suppliers/me"
            and "GET" in getattr(r, "methods", set())
        ]
        self.assertEqual(len(supplier_me_gets), 1)

        # Confirm Supplier ORM no longer exposes any of the 11 legacy station columns
        for col in SUPPLIER_LEGACY_STATION_COLUMNS:
            self.assertFalse(hasattr(Supplier, col), f"Legacy column {col} still on Supplier ORM")

        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict | list]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                def register_supplier(email: str, mobile: str, name: str) -> tuple[int, str]:
                    request_json("POST", "/auth/otp/send", {"contact": email, "contactType": "email"})
                    _, ver = request_json(
                        "POST",
                        "/auth/otp/verify",
                        {"contact": email, "contactType": "email", "otp": captured[-1]},
                    )
                    st, reg = request_json(
                        "POST",
                        "/auth/register",
                        {
                            "verificationToken": ver["verificationToken"],
                            "accountType": "Supplier",
                            "name": name,
                            "email": email,
                            "mobile": mobile,
                            "password": "Password123",
                            "profile": {
                                "city": "Hyderabad",
                                "pinCode": "500081",
                                "stationName": f"{name} Hub",
                                "stationAddress": "Plot 10",
                                "stationCity": "Hyderabad",
                                "stationPinCode": "500081",
                                "chargerType": "DC",
                                "chargerCapacity": "60",
                                "chargerCount": "4",
                                "contactPerson": "Initial Lead",
                                "stationPhone": "9876500111",
                                "operatingHours": "08:00-22:00",
                                "paymentMethods": ["UPI", "Card"],
                            },
                            "bankAccounts": [
                                {
                                    "accountHolderName": name,
                                    "bankName": "HDFC Bank",
                                    "accountNumber": "123456789012",
                                    "confirmAccountNumber": "123456789012",
                                    "ifscCode": "HDFC0001234",
                                    "panNumber": "ABCDE1234F",
                                    "isPrimary": True,
                                }
                            ],
                        },
                    )
                    self.assertEqual(st, 201)
                    _, login_res = request_json(
                        "POST", "/auth/login", {"identifier": email, "password": "Password123"}
                    )
                    return reg["user"]["id"], login_res["accessToken"]

                sup1_id, sup1_token = register_supplier("prof1@example.com", "9876548101", "Supplier One")
                sup2_id, sup2_token = register_supplier("prof2@example.com", "9876548102", "Supplier Two")

                # Single station: GET/PUT /suppliers/me/profile remaps to SupplierStation
                st, prof1 = request_json("GET", "/suppliers/me/profile", token=sup1_token)
                self.assertEqual(st, 200)
                self.assertEqual(prof1["contactPerson"], "Initial Lead")
                self.assertEqual(prof1["stationPhone"], "9876500111")
                self.assertEqual(prof1["operatingHours"], "08:00-22:00")
                self.assertEqual(prof1["paymentMethods"], ["UPI", "Card"])
                st1_id = prof1["stationId"]
                self.assertIsNotNone(st1_id)

                st, upd1 = request_json(
                    "PUT",
                    "/suppliers/me/profile",
                    {
                        "name": "Supplier One Updated",
                        "city": "Bengaluru",
                        "pinCode": "560001",
                        "contactPerson": "Primary Updated",
                        "stationPhone": "9876500222",
                        "operatingHours": "24/7",
                        "paymentMethods": ["UPI", "Wallet"],
                    },
                    token=sup1_token,
                )
                self.assertEqual(st, 200)
                self.assertEqual(upd1["contactPerson"], "Primary Updated")
                self.assertEqual(upd1["stationPhone"], "9876500222")
                self.assertEqual(upd1["operatingHours"], "24/7")
                self.assertEqual(upd1["paymentMethods"], ["UPI", "Wallet"])

                # Add second SupplierStation for sup1 -> multi-station behavior
                st, add2 = request_json(
                    "POST",
                    "/suppliers/stations",
                    {
                        "stationName": "Second Hub",
                        "stationCity": "Pune",
                        "contactPerson": "Branch Two Lead",
                        "stationPhone": "9876500333",
                        "operatingHours": "09:00-21:00",
                    },
                    token=sup1_token,
                )
                self.assertEqual(st, 201)
                st2_id = add2["station"]["id"]

                # Ambiguous PUT without stationId when sending station fields -> 409 Conflict
                st, ambig = request_json(
                    "PUT",
                    "/suppliers/me/profile",
                    {
                        "name": "Supplier One Updated",
                        "contactPerson": "Should Not Overwrite",
                    },
                    token=sup1_token,
                )
                self.assertEqual(st, 409)

                # Confirm neither station was modified
                with Session(engine) as session:
                    s1_db = session.get(SupplierStation, st1_id)
                    s2_db = session.get(SupplierStation, st2_id)
                    self.assertEqual(s1_db.contact_person, "Primary Updated")
                    self.assertEqual(s2_db.contact_person, "Branch Two Lead")

                # Personal + paymentMethods update without station fields -> 200 (stations untouched)
                st, personal_only = request_json(
                    "PUT",
                    "/suppliers/me/profile",
                    {
                        "name": "Supplier One Personal",
                        "city": "Chennai",
                        "paymentMethods": ["UPI", "NetBanking"],
                    },
                    token=sup1_token,
                )
                self.assertEqual(st, 200)
                self.assertEqual(personal_only["name"], "Supplier One Personal")
                self.assertEqual(personal_only["paymentMethods"], ["UPI", "NetBanking"])

                # Targeted update specifying stationId=st2_id -> updates ONLY st2
                st, targeted = request_json(
                    "PUT",
                    "/suppliers/me/profile",
                    {
                        "name": "Supplier One Personal",
                        "stationId": st2_id,
                        "contactPerson": "Branch Two Fixed",
                    },
                    token=sup1_token,
                )
                self.assertEqual(st, 200)
                self.assertEqual(targeted["stationId"], st2_id)
                self.assertEqual(targeted["contactPerson"], "Branch Two Fixed")
                self.assertEqual(targeted["stationPhone"], "9876500333")
                with Session(engine) as session:
                    s1_db = session.get(SupplierStation, st1_id)
                    s2_db = session.get(SupplierStation, st2_id)
                    self.assertEqual(s1_db.contact_person, "Primary Updated")
                    self.assertEqual(s2_db.contact_person, "Branch Two Fixed")

                # Cross-account stationId access/update rejected with 404
                st, _ = request_json(
                    "GET", f"/suppliers/me/profile?stationId={st1_id}", token=sup2_token
                )
                self.assertEqual(st, 404)
                st, _ = request_json(
                    "PUT",
                    "/suppliers/me/profile",
                    {"name": "Two", "stationId": st1_id, "contactPerson": "Hack"},
                    token=sup2_token,
                )
                self.assertEqual(st, 404)

                # Zero-station supplier rejects non-null station fields, allows personal update
                request_json("DELETE", f"/suppliers/stations/{st1_id}", token=sup1_token)
                request_json("DELETE", f"/suppliers/stations/{st2_id}", token=sup1_token)
                st, _ = request_json(
                    "PUT",
                    "/suppliers/me/profile",
                    {"name": "No Station", "contactPerson": "Nobody"},
                    token=sup1_token,
                )
                self.assertEqual(st, 400)
                st, zero_ok = request_json(
                    "PUT",
                    "/suppliers/me/profile",
                    {"name": "No Station Ok", "paymentMethods": ["UPI"]},
                    token=sup1_token,
                )
                self.assertEqual(st, 200)
                self.assertIsNone(zero_ok["stationId"])
                self.assertEqual(zero_ok["paymentMethods"], ["UPI"])

                # Admin soft-deletes sup1 -> blocked from GET/PUT /suppliers/me/profile (403)
                _, adm_login = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                adm_token = adm_login["accessToken"]
                st, _ = request_json("DELETE", f"/admin/suppliers/{sup1_id}", token=adm_token)
                self.assertEqual(st, 200)
                self.assertEqual(request_json("GET", "/suppliers/me/profile", token=sup1_token)[0], 403)
                self.assertEqual(
                    request_json("PUT", "/suppliers/me/profile", {"name": "Blocked"}, token=sup1_token)[0],
                    403,
                )
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_station_reviews_browsing_replies_and_deleted_account_protection(self) -> None:
        # Verify duplicate 003 migration resolved cleanly to 007 without breaking 003-006
        mig_dir = BACKEND_DIR / "migrations"
        mig_names = sorted(p.name for p in mig_dir.glob("*.sql"))
        self.assertIn("003_split_supplier_tables.sql", mig_names)
        self.assertIn("006_normalize_suppliers.sql", mig_names)
        self.assertIn("007_create_station_reviews.sql", mig_names)
        self.assertFalse((mig_dir / "003_create_station_reviews.sql").exists())
        sql_007 = (mig_dir / "007_create_station_reviews.sql").read_text(encoding="utf-8")
        self.assertIn("CREATE TABLE IF NOT EXISTS station_reviews", sql_007)
        self.assertIn("REFERENCES charging_stations(id) ON DELETE CASCADE", sql_007)
        self.assertIn("CHECK (rating BETWEEN 1 AND 5)", sql_007)

        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict | list]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return resp.status, json.loads(resp.read().decode())
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw)
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                # Register supplier + EV user
                request_json("POST", "/auth/otp/send", {"contact": "revsup@example.com", "contactType": "email"})
                _, sup_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "revsup@example.com", "contactType": "email", "otp": captured[-1]},
                )
                _, sup_reg = request_json(
                    "POST",
                    "/auth/register",
                    {
                        "verificationToken": sup_v["verificationToken"],
                        "accountType": "Supplier",
                        "name": "Review Supplier",
                        "email": "revsup@example.com",
                        "mobile": "9876548201",
                        "password": "Password123",
                        "profile": {
                            "stationName": "Public Review Hub",
                            "stationAddress": "Road 1",
                            "stationCity": "Hyderabad",
                            "stationPinCode": "500081",
                            "chargerType": "DC",
                            "chargerCapacity": "60",
                            "chargerCount": "4",
                            "stationPhone": "9876548201",
                        },
                        "bankAccounts": [
                            {
                                "accountHolderName": "Review Supplier",
                                "bankName": "HDFC Bank",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "ifscCode": "HDFC0001234",
                                "isPrimary": True,
                            }
                        ],
                    },
                )
                sup_id = sup_reg["user"]["id"]

                request_json("POST", "/auth/otp/send", {"contact": "revsup2@example.com", "contactType": "email"})
                _, sup2_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "revsup2@example.com", "contactType": "email", "otp": captured[-1]},
                )
                request_json(
                    "POST",
                    "/auth/register",
                    {
                        "verificationToken": sup2_v["verificationToken"],
                        "accountType": "Supplier",
                        "name": "Other Supplier",
                        "email": "revsup2@example.com",
                        "mobile": "9876548202",
                        "password": "Password123",
                        "profile": {
                            "stationName": "Other Hub",
                            "stationAddress": "Road 2",
                            "stationCity": "Hyderabad",
                            "stationPinCode": "500081",
                            "chargerType": "AC",
                            "chargerCapacity": "22",
                            "chargerCount": "2",
                            "stationPhone": "9876548202",
                        },
                        "bankAccounts": [
                            {
                                "accountHolderName": "Other Supplier",
                                "bankName": "HDFC Bank",
                                "accountNumber": "123456789013",
                                "confirmAccountNumber": "123456789013",
                                "ifscCode": "HDFC0001234",
                                "isPrimary": True,
                            }
                        ],
                    },
                )

                request_json("POST", "/auth/otp/send", {"contact": "revec@example.com", "contactType": "email"})
                _, ev_v = request_json(
                    "POST",
                    "/auth/otp/verify",
                    {"contact": "revec@example.com", "contactType": "email", "otp": captured[-1]},
                )
                _, ev_reg = request_json(
                    "POST",
                    "/auth/register",
                    {
                        "verificationToken": ev_v["verificationToken"],
                        "accountType": "EV User",
                        "name": "Ravi Kumar",
                        "email": "revec@example.com",
                        "mobile": "9876548203",
                        "password": "Password123",
                        "profile": {"city": "Hyderabad", "pinCode": "500081"},
                    },
                )
                ev_id = ev_reg["user"]["id"]

                _, adm_login = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                adm_token = adm_login["accessToken"]
                # Verify first supplier
                st, _ = request_json(
                    "PATCH", f"/admin/suppliers/{sup_id}/status", {"status": "verified"}, token=adm_token
                )
                self.assertEqual(st, 200)

                sup_token = request_json(
                    "POST", "/auth/login", {"identifier": "revsup@example.com", "password": "Password123"}
                )[1]["accessToken"]
                sup2_token = request_json(
                    "POST", "/auth/login", {"identifier": "revsup2@example.com", "password": "Password123"}
                )[1]["accessToken"]
                ev_token = request_json(
                    "POST", "/auth/login", {"identifier": "revec@example.com", "password": "Password123"}
                )[1]["accessToken"]

                # Approved supplier adds active operational ChargingStation
                st, created_st = request_json(
                    "POST",
                    "/suppliers/me/stations",
                    {
                        "name": "Fast Charge Point",
                        "location": "Madhapur",
                        "contact": "9876548201",
                        "latitude": 17.4486,
                        "longitude": 78.3908,
                        "type": "DC",
                        "capacity": 60.0,
                        "total": 4,
                        "available": 4,
                        "price": 15.0,
                        "hours": "24/7",
                        "status": "Active",
                    },
                    token=sup_token,
                )
                self.assertEqual(st, 201)
                cs_id = created_st["dbId"]

                # Public browse lists approved supplier station without internal supplier field
                st, browse = request_json("GET", "/stations?lat=17.45&lng=78.39")
                self.assertEqual(st, 200)
                self.assertGreaterEqual(browse["total"], 1)
                matching = [s for s in browse["stations"] if s["dbId"] == cs_id]
                self.assertEqual(len(matching), 1)
                self.assertNotIn("supplier", matching[0])

                # EV User posts review, blocks duplicate (409), edits review
                st, rev = request_json(
                    "POST",
                    f"/stations/{cs_id}/reviews",
                    {"rating": 5, "comment": "Very fast chargers!"},
                    token=ev_token,
                )
                self.assertEqual(st, 201)
                self.assertEqual(rev["reviewer"], "Ravi K.")
                rev_id = rev["id"]

                st_dup, _ = request_json(
                    "POST",
                    f"/stations/{cs_id}/reviews",
                    {"rating": 4, "comment": "Dup"},
                    token=ev_token,
                )
                self.assertEqual(st_dup, 409)

                st, edited = request_json(
                    "PUT",
                    f"/stations/{cs_id}/reviews/mine",
                    {"rating": 4, "comment": "Still reliable"},
                    token=ev_token,
                )
                self.assertEqual(st, 200)
                self.assertEqual(edited["rating"], 4)

                # Supplier lists & replies; another supplier cannot reply (404/403)
                st, sup_revs = request_json("GET", "/suppliers/me/reviews?unanswered=true", token=sup_token)
                self.assertEqual(st, 200)
                self.assertEqual(sup_revs["summary"]["total"], 1)
                self.assertEqual(sup_revs["summary"]["unanswered"], 1)

                st, replied = request_json(
                    "PUT",
                    f"/suppliers/me/reviews/{rev_id}/reply",
                    {"reply": "Thank you for visiting!"},
                    token=sup_token,
                )
                self.assertEqual(st, 200)
                self.assertEqual(replied["reply"], "Thank you for visiting!")

                st, _ = request_json(
                    "PUT",
                    f"/suppliers/me/reviews/{rev_id}/reply",
                    {"reply": "Unauthorized reply"},
                    token=sup2_token,
                )
                self.assertEqual(st, 403)  # unapproved supplier blocked by approved_supplier

                st, _ = request_json(
                    "DELETE", f"/suppliers/me/reviews/{rev_id}/reply", token=sup_token
                )
                self.assertEqual(st, 200)

                # Deleted EV user cannot post/edit/view/delete reviews (403)
                self.assertEqual(request_json("DELETE", f"/admin/users/{ev_id}", token=adm_token)[0], 200)
                self.assertEqual(
                    request_json("GET", f"/stations/{cs_id}/reviews/mine", token=ev_token)[0], 403
                )
                self.assertEqual(
                    request_json(
                        "PUT",
                        f"/stations/{cs_id}/reviews/mine",
                        {"rating": 1, "comment": "Deleted"},
                        token=ev_token,
                    )[0],
                    403,
                )

                # Deleted supplier's stations vanish from public browse & blocked from /reviews (403)
                self.assertEqual(request_json("DELETE", f"/admin/suppliers/{sup_id}", token=adm_token)[0], 200)
                self.assertEqual(
                    request_json("GET", "/suppliers/me/reviews", token=sup_token)[0], 403
                )
                st, browse_after = request_json("GET", "/stations")
                self.assertEqual(st, 200)
                self.assertFalse(any(s["dbId"] == cs_id for s in browse_after["stations"]))
        finally:
            server.should_exit = True
            thread.join(timeout=5)

    def test_supplier_normalization_audit_states_coordinates_and_partial_schemas(self) -> None:
        from sqlalchemy import create_engine as _create_engine

        with tempfile.TemporaryDirectory() as tmp:
            mig_db = Path(tmp) / "audit_states.db"
            conn = sqlite3.connect(mig_db)
            conn.executescript(
                """
                CREATE TABLE users (
                    id INTEGER PRIMARY KEY,
                    account_type VARCHAR NOT NULL,
                    name VARCHAR NOT NULL,
                    email VARCHAR UNIQUE NOT NULL,
                    mobile VARCHAR UNIQUE NOT NULL,
                    password_hash VARCHAR NOT NULL,
                    verified_contact_type VARCHAR NOT NULL,
                    profile TEXT NOT NULL DEFAULT '{}',
                    created_at FLOAT NOT NULL
                );
                CREATE TABLE otp_codes (
                    contact VARCHAR PRIMARY KEY,
                    otp VARCHAR(6),
                    code_hash VARCHAR NOT NULL,
                    contact_type VARCHAR NOT NULL,
                    is_verified BOOLEAN NOT NULL DEFAULT 0,
                    sent_at FLOAT NOT NULL,
                    expires_at FLOAT NOT NULL,
                    verified_at FLOAT,
                    attempts INTEGER NOT NULL DEFAULT 0
                );
                CREATE TABLE ev_users (
                    id INTEGER PRIMARY KEY,
                    user_id INTEGER UNIQUE NOT NULL,
                    date_of_birth DATE,
                    gender VARCHAR(32),
                    vehicle_type VARCHAR(32),
                    vehicle_model VARCHAR(100),
                    connector_type VARCHAR(32),
                    charging_preference VARCHAR(32),
                    permanent_address TEXT,
                    current_address TEXT,
                    city VARCHAR(100),
                    pin_code VARCHAR(6),
                    accepted_terms BOOLEAN,
                    created_at FLOAT NOT NULL,
                    updated_at FLOAT NOT NULL
                );
                CREATE TABLE suppliers (
                    id INTEGER PRIMARY KEY,
                    user_id INTEGER UNIQUE NOT NULL,
                    date_of_birth DATE,
                    gender VARCHAR(32),
                    permanent_address TEXT,
                    current_address TEXT,
                    city VARCHAR(100),
                    pin_code VARCHAR(6),
                    station_name VARCHAR(150),
                    station_address TEXT,
                    station_city VARCHAR(100),
                    station_pin_code VARCHAR(6),
                    station_type VARCHAR(20),
                    charger_count INTEGER,
                    charger_type VARCHAR(16),
                    charger_capacity_kw FLOAT,
                    operating_hours VARCHAR(100),
                    contact_person VARCHAR(100),
                    station_phone VARCHAR(16),
                    station_latitude FLOAT,
                    station_longitude FLOAT,
                    accepted_terms BOOLEAN,
                    accepted_payment_methods TEXT,
                    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL,
                    updated_at FLOAT NOT NULL
                );
                CREATE TABLE supplier_stations (
                    id INTEGER PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    station_name VARCHAR(150),
                    station_address TEXT,
                    station_city VARCHAR(100),
                    station_pin_code VARCHAR(6),
                    station_type VARCHAR(20),
                    charger_count INTEGER,
                    charger_type VARCHAR(16),
                    charger_capacity_kw FLOAT,
                    operating_hours VARCHAR(100),
                    contact_person VARCHAR(100),
                    station_phone VARCHAR(16),
                    station_latitude FLOAT,
                    station_longitude FLOAT,
                    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL,
                    updated_at FLOAT NOT NULL
                );
                CREATE TABLE drivers (
                    id INTEGER PRIMARY KEY,
                    user_id INTEGER UNIQUE NOT NULL,
                    date_of_birth DATE,
                    gender VARCHAR(32),
                    permanent_address TEXT,
                    current_address TEXT,
                    city VARCHAR(100),
                    pin_code VARCHAR(6),
                    driving_license_number VARCHAR(32) UNIQUE,
                    license_expiry_date DATE,
                    emergency_contact_name VARCHAR(100),
                    emergency_contact_mobile VARCHAR(16),
                    driver_code VARCHAR(20) UNIQUE,
                    accepted_terms BOOLEAN,
                    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
                    created_at FLOAT NOT NULL,
                    updated_at FLOAT NOT NULL
                );
                CREATE TABLE data_migration_markers (
                    id INTEGER PRIMARY KEY,
                    migration_key VARCHAR(64) NOT NULL,
                    user_id INTEGER NOT NULL,
                    status VARCHAR(32) NOT NULL DEFAULT 'completed',
                    completed_at FLOAT NOT NULL,
                    UNIQUE(migration_key, user_id)
                );
                INSERT INTO users (id, account_type, name, email, mobile, password_hash, verified_contact_type, profile, created_at) VALUES
                    (1, 'Supplier', 'Sup Match', 's1@example.com', '9800000001', 'h', 'email', '{}', 100.0),
                    (2, 'Supplier', 'Sup Conflict', 's2@example.com', '9800000002', 'h', 'email', '{}', 100.0),
                    (3, 'Supplier', 'Sup Coords Only', 's3@example.com', '9800000003', 'h', 'email', '{}', 100.0);

                INSERT INTO suppliers (
                    id, user_id, city, station_name, operating_hours, station_latitude, station_longitude,
                    accepted_payment_methods, approval_status, created_at, updated_at
                ) VALUES
                    (1, 1, 'Hyderabad', 'Alpha Hub', '24/7', 17.44, 78.38, 'UPI', 'verified', 100.0, 100.0),
                    (2, 2, 'Pune', 'Legacy Conflict Hub', '08:00-20:00', 18.52, 73.85, 'Card', 'pending', 100.0, 100.0),
                    (3, 3, 'Delhi', NULL, NULL, 28.61, 77.20, 'UPI', 'verified', 100.0, 100.0);

                INSERT INTO supplier_stations (
                    id, user_id, station_name, operating_hours, station_latitude, station_longitude,
                    approval_status, created_at, updated_at
                ) VALUES
                    -- User 1: station fields match, but coordinates MISSING (unpreserved)
                    (101, 1, 'Alpha Hub', '24/7', NULL, NULL, 'verified', 100.0, 100.0),
                    -- User 2: genuine conflict on station_name & operating_hours (not newer)
                    (102, 2, 'Split Mismatch Hub', '09:00-21:00', 18.52, 73.85, 'pending', 100.0, 90.0),
                    -- User 3: coords-only row with preserved coordinates
                    (103, 3, 'Delhi Split Hub', '24/7', 28.61, 77.20, 'verified', 100.0, 100.0);

                INSERT INTO data_migration_markers (migration_key, user_id, status, completed_at) VALUES
                    ('supplier_stations_003', 1, 'completed', 100.0),
                    ('supplier_stations_003', 2, 'completed', 100.0),
                    ('supplier_stations_003', 3, 'completed', 100.0);
                """
            )
            conn.commit()
            conn.close()

            mig_url = f"sqlite:///{mig_db.as_posix()}"
            audit_engine = _create_engine(mig_url)
            try:
                # 1) Legacy columns present: detects genuine conflict AND missing coordinates
                a1 = audit_supplier_normalization(audit_engine)
                self.assertEqual(a1["schema_state"], "legacy_columns_present")
                self.assertFalse(a1["is_normalized"])
                self.assertTrue(a1["drop_needed"])
                self.assertEqual(a1["unpreserved_coordinates"], [1])
                self.assertEqual(a1["matched_users"], [1, 3])
                self.assertEqual(
                    a1["data_conflicts"],
                    [{"user_id": 2, "fields": ["station_name", "operating_hours"]}],
                )
                self.assertFalse(a1["safe_to_drop"])

                # 2) Partial column removal: genuine conflict on remaining operating_hours still caught
                conn = sqlite3.connect(mig_db)
                conn.execute("UPDATE supplier_stations SET station_latitude = 17.44, station_longitude = 78.38 WHERE id = 101")
                conn.execute("UPDATE supplier_stations SET station_name = 'Legacy Conflict Hub' WHERE id = 102")
                for col in (
                    "station_name",
                    "station_address",
                    "station_city",
                    "station_pin_code",
                    "station_type",
                    "charger_count",
                ):
                    conn.execute(f"ALTER TABLE suppliers DROP COLUMN {col}")
                conn.commit()
                conn.close()

                a2 = audit_supplier_normalization(audit_engine)
                self.assertEqual(a2["schema_state"], "partially_normalized")
                self.assertFalse(a2["is_normalized"])
                self.assertTrue(a2["drop_needed"])
                self.assertEqual(a2["unpreserved_coordinates"], [])
                self.assertEqual(a2["data_conflicts"], [{"user_id": 2, "fields": ["operating_hours"]}])
                self.assertFalse(a2["safe_to_drop"])

                # Resolve remaining conflict, verify drop succeeds cleanly
                conn = sqlite3.connect(mig_db)
                conn.execute("UPDATE supplier_stations SET operating_hours = '08:00-20:00' WHERE id = 102")
                conn.commit()
                conn.close()
                run_migration(mig_url, dry_run=False, drop_legacy_supplier_columns=True)

                # 3) Fully normalized schema with legacy lat/lon still present:
                #    all coordinates preserved -> NO false-positive empty data_conflicts!
                a3 = audit_supplier_normalization(audit_engine)
                self.assertEqual(a3["schema_state"], "normalized")
                self.assertTrue(a3["is_normalized"])
                self.assertFalse(a3["drop_needed"])
                self.assertEqual(a3["present_legacy_cols"], [])
                self.assertEqual(a3["matched_users"], [1, 2, 3])
                self.assertEqual(a3["data_conflicts"], [])
                self.assertEqual(a3["unpreserved_coordinates"], [])
                self.assertTrue(a3["safe_to_drop"])

                # Repeated idempotent migrations remain safe after drop
                run_migration(mig_url, dry_run=False)
                run_migration(mig_url, dry_run=False, drop_legacy_supplier_columns=True)

                # 4) Normalized schema but coordinates missing in supplier_stations -> caught!
                conn = sqlite3.connect(mig_db)
                conn.execute("UPDATE supplier_stations SET station_latitude = NULL WHERE id = 103")
                conn.commit()
                conn.close()
                a4 = audit_supplier_normalization(audit_engine)
                self.assertEqual(a4["schema_state"], "normalized")
                self.assertEqual(a4["data_conflicts"], [])
                self.assertEqual(a4["unpreserved_coordinates"], [3])
                self.assertFalse(a4["safe_to_drop"])

                # 5) Newer split coordinates with completed marker -> classified as newer_split_users
                conn = sqlite3.connect(mig_db)
                conn.execute(
                    "UPDATE supplier_stations SET station_latitude = 28.70, station_longitude = 77.10, updated_at = 200.0 WHERE id = 103"
                )
                conn.commit()
                conn.close()
                a5 = audit_supplier_normalization(audit_engine)
                self.assertEqual(a5["newer_split_users"], [3])
                self.assertEqual(a5["data_conflicts"], [])
                self.assertEqual(a5["unpreserved_coordinates"], [])
                self.assertTrue(a5["safe_to_drop"])
            finally:
                audit_engine.dispose()

    def test_user_sessions_multi_device_revocation_concurrency_and_security(self) -> None:
        # 1) Verify migration 008 SQL structure and idempotency on isolated SQLite migration runner
        sql_008 = (BACKEND_DIR / "migrations" / "008_create_user_sessions.sql").read_text(
            encoding="utf-8"
        )
        self.assertIn("CREATE TABLE IF NOT EXISTS user_sessions", sql_008)
        self.assertIn("ix_user_sessions_active_install", sql_008)
        self.assertIn("REFERENCES users(id) ON DELETE CASCADE", sql_008)

        with tempfile.TemporaryDirectory() as tmp:
            mig_db = Path(tmp) / "mig_user_sessions.db"
            mig_url = f"sqlite:///{mig_db.as_posix()}"
            dry_buf = io.StringIO()
            with redirect_stdout(dry_buf):
                run_migration(mig_url, dry_run=True)
            self.assertIn("user_sessions", dry_buf.getvalue())
            run_migration(mig_url, dry_run=False)
            run_migration(mig_url, dry_run=False)

        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]

        uv_config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error")
        server = uvicorn.Server(uv_config)
        thread = threading.Thread(target=server.run, daemon=True)
        thread.start()
        try:
            deadline = time.time() + 10
            while not server.started and time.time() < deadline:
                time.sleep(0.05)
            self.assertTrue(server.started)

            base_url = f"http://127.0.0.1:{port}/api/v1"
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

            def request_json(
                method: str, path: str, payload: dict | None = None, token: str | None = None
            ) -> tuple[int, dict | list, dict[str, str]]:
                headers = {"Content-Type": "application/json"}
                if token:
                    headers["Authorization"] = f"Bearer {token}"
                data = json.dumps(payload).encode() if payload is not None else None
                req = urllib.request.Request(
                    f"{base_url}{path}", data=data, headers=headers, method=method
                )
                try:
                    with opener.open(req, timeout=5) as resp:
                        return (
                            resp.status,
                            json.loads(resp.read().decode()),
                            {k.lower(): v for k, v in resp.headers.items()},
                        )
                except urllib.error.HTTPError as err:
                    raw = err.read().decode()
                    try:
                        return err.code, json.loads(raw), {k.lower(): v for k, v in err.headers.items()}
                    except json.JSONDecodeError:
                        return err.code, {"raw": raw}, {k.lower(): v for k, v in err.headers.items()}

            captured: list[str] = []
            with (
                patch(
                    "app.api.routes.auth.send_otp",
                    side_effect=lambda c, t, code: captured.append(code) or "console",
                ),
                patch.object(config.settings, "admin_email", "admin@example.com"),
                patch.object(config.settings, "admin_password", "AdminSecret123"),
            ):
                def register_account(acct_type: str, email: str, mobile: str, name: str) -> int:
                    request_json("POST", "/auth/otp/send", {"contact": email, "contactType": "email"})
                    _, ver, _ = request_json(
                        "POST",
                        "/auth/otp/verify",
                        {"contact": email, "contactType": "email", "otp": captured[-1]},
                    )
                    payload: dict = {
                        "verificationToken": ver["verificationToken"],
                        "accountType": acct_type,
                        "name": name,
                        "email": email,
                        "mobile": mobile,
                        "password": "Password123",
                        "profile": {"city": "Hyderabad", "pinCode": "500081"},
                    }
                    if acct_type == "Supplier":
                        payload["profile"].update(
                            {
                                "stationName": "Sup Hub",
                                "stationAddress": "Plot 1",
                                "stationCity": "Hyderabad",
                                "stationPinCode": "500081",
                                "chargerType": "DC",
                                "chargerCapacity": "60",
                                "chargerCount": "4",
                                "stationPhone": mobile,
                            }
                        )
                        payload["bankAccounts"] = [
                            {
                                "accountHolderName": name,
                                "bankName": "HDFC Bank",
                                "accountNumber": "123456789012",
                                "confirmAccountNumber": "123456789012",
                                "ifscCode": "HDFC0001234",
                                "isPrimary": True,
                            }
                        ]
                    st, reg, _ = request_json("POST", "/auth/register", payload)
                    self.assertEqual(st, 201)
                    return reg["user"]["id"]

                ev1_id = register_account("EV User", "sess1@example.com", "9876549101", "EV One")
                ev2_id = register_account("EV User", "sess2@example.com", "9876549102", "EV Two")
                sup_id = register_account("Supplier", "sesssup@example.com", "9876549103", "Sup One")

                # Legacy token without sid claim MUST be rejected with 401
                legacy_token = create_token(str(ev1_id), "access", 60)
                self.assertEqual(request_json("GET", "/ev-users/me", token=legacy_token)[0], 401)
                self.assertEqual(request_json("GET", "/ev-users/sessions", token=legacy_token)[0], 401)

                # Admin login still works with admin token (no user_session required)
                st_adm, adm_login, _ = request_json(
                    "POST",
                    "/admin/login",
                    {"email": "admin@example.com", "password": "AdminSecret123"},
                )
                self.assertEqual(st_adm, 200)
                adm_token = adm_login["accessToken"]

                # Simultaneous logins from two different devices
                st_a, login_a, _ = request_json(
                    "POST",
                    "/auth/login",
                    {
                        "identifier": "sess1@example.com",
                        "password": "Password123",
                        "deviceInfo": {
                            "installationId": "install-phone-a-001",
                            "deviceName": "Samsung SM-S918B",
                            "platform": "Android",
                            "osVersion": "Android 14",
                            "appVersion": "1.0.0",
                        },
                    },
                )
                self.assertEqual(st_a, 200)
                tok_a = login_a["accessToken"]

                st_b, login_b, _ = request_json(
                    "POST",
                    "/auth/login",
                    {
                        "identifier": "sess1@example.com",
                        "password": "Password123",
                        "deviceInfo": {
                            "installationId": "install-web-b-002",
                            "deviceName": "Chrome on Windows",
                            "platform": "Web",
                            "osVersion": "Windows",
                            "appVersion": "1.0.0",
                        },
                    },
                )
                self.assertEqual(st_b, 200)
                tok_b = login_b["accessToken"]

                # Ensure raw JWTs are NEVER stored in PostgreSQL/SQLite user_sessions
                with Session(engine) as session:
                    sess_rows = session.scalars(
                        select(UserSession).where(UserSession.user_id == ev1_id)
                    ).all()
                    self.assertEqual(len(sess_rows), 2)
                    for row in sess_rows:
                        self.assertNotIn(tok_a, (row.session_id, row.installation_id, row.device_name))
                        self.assertNotIn(tok_b, (row.session_id, row.installation_id, row.device_name))

                # Device A lists both devices; isCurrent true ONLY for Device A
                st_list, list_a, hdr_list = request_json("GET", "/ev-users/sessions", token=tok_a)
                self.assertEqual(st_list, 200)
                self.assertEqual(hdr_list.get("cache-control"), "no-store")
                self.assertEqual(len(list_a["sessions"]), 2)
                current_names = [d["deviceName"] for d in list_a["sessions"] if d["isCurrent"]]
                other_names = [d["deviceName"] for d in list_a["sessions"] if not d["isCurrent"]]
                self.assertEqual(current_names, ["Samsung SM-S918B"])
                self.assertEqual(other_names, ["Chrome on Windows"])

                # Same-installation re-login revokes prior session without creating duplicate devices
                st_a2, login_a2, _ = request_json(
                    "POST",
                    "/auth/login",
                    {
                        "identifier": "sess1@example.com",
                        "password": "Password123",
                        "deviceInfo": {
                            "installationId": "install-phone-a-001",
                            "deviceName": "Samsung SM-S918B",
                            "platform": "Android",
                            "osVersion": "Android 14",
                        },
                    },
                )
                self.assertEqual(st_a2, 200)
                tok_a2 = login_a2["accessToken"]
                self.assertEqual(request_json("GET", "/ev-users/me", token=tok_a)[0], 401)
                self.assertEqual(request_json("GET", "/ev-users/me", token=tok_a2)[0], 200)
                self.assertEqual(request_json("GET", "/ev-users/sessions", token=tok_a2)[0], 200)
                self.assertEqual(len(request_json("GET", "/ev-users/sessions", token=tok_a2)[1]["sessions"]), 2)

                # Concurrent logins from the same installationId safely yield only 1 active row
                def do_concurrent_login(_idx: int) -> int:
                    st_c, _, _ = request_json(
                        "POST",
                        "/auth/login",
                        {
                            "identifier": "sess1@example.com",
                            "password": "Password123",
                            "deviceInfo": {
                                "installationId": "install-phone-a-001",
                                "deviceName": "Samsung SM-S918B",
                                "platform": "Android",
                            },
                        },
                    )
                    return st_c

                with ThreadPoolExecutor(max_workers=4) as pool:
                    statuses = list(pool.map(do_concurrent_login, range(4)))
                self.assertEqual(statuses, [200, 200, 200, 200])

                # Fresh login after concurrent batch
                _, fresh_a, _ = request_json(
                    "POST",
                    "/auth/login",
                    {
                        "identifier": "sess1@example.com",
                        "password": "Password123",
                        "deviceInfo": {
                            "installationId": "install-phone-a-001",
                            "deviceName": "Samsung SM-S918B",
                            "platform": "Android",
                        },
                    },
                )
                tok_a_live = fresh_a["accessToken"]

                # Logout from Device B revokes ONLY Device B (Device A & reviews still respect revocation)
                st_out, out_b, _ = request_json("POST", "/auth/logout", token=tok_b)
                self.assertEqual(st_out, 200)
                self.assertTrue(out_b["ok"])
                self.assertEqual(request_json("GET", "/ev-users/me", token=tok_b)[0], 401)
                self.assertEqual(request_json("GET", "/ev-users/sessions", token=tok_b)[0], 401)
                self.assertEqual(request_json("GET", "/stations/1/reviews/mine", token=tok_b)[0], 401)

                # Device A remains active and sees Device B moved to grouped history ("logged_out")
                st_after_b, list_after_b, _ = request_json("GET", "/ev-users/sessions", token=tok_a_live)
                self.assertEqual(st_after_b, 200)
                self.assertEqual(len(list_after_b["sessions"]), 1)
                self.assertEqual(len(list_after_b["activeSessions"]), 1)
                self.assertEqual(list_after_b["sessions"][0]["status"], "active")
                self.assertTrue(list_after_b["sessions"][0]["isCurrent"])
                # Active install-phone-a-001 must NOT duplicate into history even though prior tokens were rotated
                history_names_after_b = [h["deviceName"] for h in list_after_b["history"]]
                self.assertEqual(history_names_after_b, ["Chrome on Windows"])
                self.assertEqual(list_after_b["history"][0]["status"], "logged_out")
                self.assertIsNotNone(list_after_b["history"][0]["loggedOutAt"])
                self.assertFalse(list_after_b["history"][0]["isCurrent"])

                # Log in + log out a second time on Device B's same installationId -> grouped to 1 history item
                _, login_b2, _ = request_json(
                    "POST",
                    "/auth/login",
                    {
                        "identifier": "sess1@example.com",
                        "password": "Password123",
                        "deviceInfo": {
                            "installationId": "install-web-b-002",
                            "deviceName": "Chrome on Windows",
                            "platform": "Web",
                            "osVersion": "Windows",
                        },
                    },
                )
                tok_b2 = login_b2["accessToken"]
                self.assertEqual(request_json("POST", "/auth/logout", token=tok_b2)[0], 200)
                _, list_b2_hist, _ = request_json("GET", "/ev-users/sessions", token=tok_a_live)
                self.assertEqual(
                    [h["deviceName"] for h in list_b2_hist["history"]],
                    ["Chrome on Windows"],
                )
                b_hist_id = list_b2_hist["history"][0]["id"]
                # Remote revocation control must reject already logged-out history sessions (404)
                self.assertEqual(
                    request_json("DELETE", f"/ev-users/sessions/{b_hist_id}", token=tok_a_live)[0],
                    404,
                )

                # Add Device C and Device D, test remote single removal + logout-all-other-devices
                _, login_c, _ = request_json(
                    "POST",
                    "/auth/login",
                    {
                        "identifier": "sess1@example.com",
                        "password": "Password123",
                        "deviceInfo": {
                            "installationId": "install-ios-c-003",
                            "deviceName": "iPhone 15",
                            "platform": "iOS",
                        },
                    },
                )
                tok_c = login_c["accessToken"]
                _, login_d, _ = request_json(
                    "POST",
                    "/auth/login",
                    {
                        "identifier": "sess1@example.com",
                        "password": "Password123",
                        "deviceInfo": {
                            "installationId": "install-web-d-004",
                            "deviceName": "Firefox on Linux",
                            "platform": "Web",
                        },
                    },
                )
                tok_d = login_d["accessToken"]

                # Expired session is neither listed nor accepted
                with Session(engine) as session:
                    c_row = session.scalar(
                        select(UserSession).where(
                            UserSession.user_id == ev1_id,
                            UserSession.installation_id == "install-ios-c-003",
                            UserSession.revoked_at.is_(None),
                        )
                    )
                    c_row_id = c_row.id
                    d_row = session.scalar(
                        select(UserSession).where(
                            UserSession.user_id == ev1_id,
                            UserSession.installation_id == "install-web-d-004",
                            UserSession.revoked_at.is_(None),
                        )
                    )
                    d_row_id = d_row.id

                # Cross-user session isolation & role restriction
                _, ev2_login, _ = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "sess2@example.com", "password": "Password123"},
                )
                ev2_token = ev2_login["accessToken"]
                self.assertEqual(
                    request_json("DELETE", f"/ev-users/sessions/{c_row_id}", token=ev2_token)[0],
                    404,
                )

                _, sup_login, _ = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "sesssup@example.com", "password": "Password123"},
                )
                sup_token = sup_login["accessToken"]
                self.assertEqual(request_json("GET", "/ev-users/sessions", token=sup_token)[0], 403)
                # Supplier session revocation blocks /suppliers/me and /suppliers/me/stations
                self.assertEqual(request_json("GET", "/suppliers/me", token=sup_token)[0], 200)
                self.assertEqual(request_json("POST", "/auth/logout", token=sup_token)[0], 200)
                self.assertEqual(request_json("GET", "/suppliers/me", token=sup_token)[0], 401)
                self.assertEqual(request_json("GET", "/suppliers/me/stations", token=sup_token)[0], 401)

                # Remote single removal of Device C from Device A
                st_del_c, del_c, _ = request_json(
                    "DELETE", f"/ev-users/sessions/{c_row_id}", token=tok_a_live
                )
                self.assertEqual(st_del_c, 200)
                self.assertFalse(del_c["revokedCurrent"])
                self.assertEqual(request_json("GET", "/ev-users/me", token=tok_c)[0], 401)

                # Mark Device D expired directly -> excluded from activeSessions, appears in history as "expired", rejected with 401
                with Session(engine) as session:
                    d_db = session.get(UserSession, d_row_id)
                    d_db.expires_at = time.time() - 10
                    session.commit()
                self.assertEqual(request_json("GET", "/ev-users/me", token=tok_d)[0], 401)
                self.assertEqual(
                    request_json("DELETE", f"/ev-users/sessions/{d_row_id}", token=tok_a_live)[0],
                    404,
                )
                _, list_exp, _ = request_json("GET", "/ev-users/sessions", token=tok_a_live)
                self.assertEqual(len(list_exp["sessions"]), 1)
                exp_statuses = {h["deviceName"]: h["status"] for h in list_exp["history"]}
                self.assertEqual(
                    exp_statuses,
                    {
                        "Firefox on Linux": "expired",
                        "iPhone 15": "logged_out",
                        "Chrome on Windows": "logged_out",
                    },
                )
                for h_item in list_exp["history"]:
                    self.assertNotIn("installationId", h_item)
                    self.assertNotIn("sessionId", h_item)
                    self.assertIsNotNone(h_item["lastLoginAt"])

                # Add Device E and test DELETE /ev-users/sessions (log out all other devices)
                _, login_e, _ = request_json(
                    "POST",
                    "/auth/login",
                    {
                        "identifier": "sess1@example.com",
                        "password": "Password123",
                        "deviceInfo": {"installationId": "install-e-005"},
                    },
                )
                tok_e = login_e["accessToken"]
                st_others, res_others, _ = request_json("DELETE", "/ev-users/sessions", token=tok_a_live)
                self.assertEqual(st_others, 200)
                self.assertEqual(res_others["revokedCount"], 1)
                self.assertEqual(request_json("GET", "/ev-users/me", token=tok_e)[0], 401)
                self.assertEqual(request_json("GET", "/ev-users/me", token=tok_a_live)[0], 200)

                # Password reset revokes all active sessions for ev1
                request_json(
                    "POST",
                    "/auth/password/otp/send",
                    {"contact": "sess1@example.com", "contactType": "email"},
                )
                _, reset_v, _ = request_json(
                    "POST",
                    "/auth/password/otp/verify",
                    {"contact": "sess1@example.com", "contactType": "email", "otp": captured[-1]},
                )
                st_rst, _, _ = request_json(
                    "POST",
                    "/auth/password/reset",
                    {"resetToken": reset_v["resetToken"], "password": "NewPassword123"},
                )
                self.assertEqual(st_rst, 200)
                self.assertEqual(request_json("GET", "/ev-users/me", token=tok_a_live)[0], 401)

                # Soft-deleted user cannot use even a fresh session token (403)
                _, fresh_ev2, _ = request_json(
                    "POST",
                    "/auth/login",
                    {"identifier": "sess2@example.com", "password": "Password123"},
                )
                self.assertEqual(
                    request_json("DELETE", f"/admin/users/{ev2_id}", token=adm_token)[0], 200
                )
                self.assertEqual(
                    request_json("GET", "/ev-users/sessions", token=fresh_ev2["accessToken"])[0],
                    403,
                )
        finally:
            server.should_exit = True
            thread.join(timeout=5)


if __name__ == "__main__":
    unittest.main(verbosity=2)
