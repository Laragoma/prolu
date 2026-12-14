-- Safe, non-destructive, repeatable migration for PostgreSQL:
-- 1. Creates dedicated profile tables: ev_users, suppliers, drivers
-- 2. Backfills existing users.profile JSON records without fabricating missing data
--    and without copying plaintext bank account numbers, PAN details, or local document URIs
-- 3. Creates SQL views joining users and each profile table without password_hash

BEGIN;

CREATE TABLE IF NOT EXISTS ev_users (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    date_of_birth DATE NULL,
    gender VARCHAR(32) NULL,
    vehicle_type VARCHAR(32) NULL,
    vehicle_model VARCHAR(100) NULL,
    connector_type VARCHAR(32) NULL,
    charging_preference VARCHAR(32) NULL,
    permanent_address TEXT NULL,
    current_address TEXT NULL,
    city VARCHAR(100) NULL,
    pin_code VARCHAR(6) NULL,
    accepted_terms BOOLEAN NULL,
    created_at DOUBLE PRECISION NOT NULL,
    updated_at DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_ev_users_user_id ON ev_users (user_id);

CREATE TABLE IF NOT EXISTS suppliers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    date_of_birth DATE NULL,
    gender VARCHAR(32) NULL,
    permanent_address TEXT NULL,
    current_address TEXT NULL,
    city VARCHAR(100) NULL,
    pin_code VARCHAR(6) NULL,
    accepted_terms BOOLEAN NULL,
    station_name VARCHAR(150) NULL,
    station_address TEXT NULL,
    station_city VARCHAR(100) NULL,
    station_pin_code VARCHAR(6) NULL,
    station_type VARCHAR(20) NULL,
    charger_count INTEGER NULL,
    charger_type VARCHAR(16) NULL,
    charger_capacity_kw DOUBLE PRECISION NULL,
    operating_hours VARCHAR(100) NULL,
    contact_person VARCHAR(100) NULL,
    station_phone VARCHAR(16) NULL,
    accepted_payment_methods TEXT NULL,
    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at DOUBLE PRECISION NOT NULL,
    updated_at DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_suppliers_user_id ON suppliers (user_id);

CREATE TABLE IF NOT EXISTS drivers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    date_of_birth DATE NULL,
    gender VARCHAR(32) NULL,
    permanent_address TEXT NULL,
    current_address TEXT NULL,
    city VARCHAR(100) NULL,
    pin_code VARCHAR(6) NULL,
    driving_license_number VARCHAR(32) NULL UNIQUE,
    license_expiry_date DATE NULL,
    emergency_contact_name VARCHAR(100) NULL,
    emergency_contact_mobile VARCHAR(16) NULL,
    driver_code VARCHAR(20) NULL UNIQUE,
    accepted_terms BOOLEAN NULL,
    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at DOUBLE PRECISION NOT NULL,
    updated_at DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_drivers_user_id ON drivers (user_id);

-- Backfill EV Users (non-destructive, idempotent)
INSERT INTO ev_users (
    user_id,
    date_of_birth,
    gender,
    vehicle_type,
    vehicle_model,
    connector_type,
    charging_preference,
    permanent_address,
    current_address,
    city,
    pin_code,
    accepted_terms,
    created_at,
    updated_at
)
SELECT
    u.id,
    CASE
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob', '')), '') ~ '^\d{4}-\d{2}-\d{2}$'
            THEN TO_DATE(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob')), 'YYYY-MM-DD')
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob', '')), '') ~ '^\d{2}/\d{2}/\d{4}$'
            THEN TO_DATE(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob')), 'DD/MM/YYYY')
        ELSE NULL
    END,
    NULLIF(BTRIM(COALESCE(u.profile->>'gender', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'vehicleType', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'vehicleModel', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'connectorType', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'chargingPreference', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'permanentAddress', u.profile->>'address', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'currentAddress', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'city', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'pinCode', '')), ''),
    CASE
        WHEN LOWER(BTRIM(COALESCE(u.profile->>'acceptedTerms', u.profile->>'termsAccepted', ''))) IN ('true', 'false')
            THEN LOWER(BTRIM(COALESCE(u.profile->>'acceptedTerms', u.profile->>'termsAccepted')))::BOOLEAN
        ELSE NULL
    END,
    u.created_at,
    u.created_at
FROM users u
WHERE u.account_type = 'EV User'
ON CONFLICT (user_id) DO NOTHING;

-- Backfill Suppliers (non-destructive, idempotent; excludes bank/PAN/local document URIs)
INSERT INTO suppliers (
    user_id,
    date_of_birth,
    gender,
    permanent_address,
    current_address,
    city,
    pin_code,
    accepted_terms,
    station_name,
    station_address,
    station_city,
    station_pin_code,
    station_type,
    charger_count,
    charger_type,
    charger_capacity_kw,
    operating_hours,
    contact_person,
    station_phone,
    accepted_payment_methods,
    approval_status,
    created_at,
    updated_at
)
SELECT
    u.id,
    CASE
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob', '')), '') ~ '^\d{4}-\d{2}-\d{2}$'
            THEN TO_DATE(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob')), 'YYYY-MM-DD')
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob', '')), '') ~ '^\d{2}/\d{2}/\d{4}$'
            THEN TO_DATE(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob')), 'DD/MM/YYYY')
        ELSE NULL
    END,
    NULLIF(BTRIM(COALESCE(u.profile->>'gender', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'permanentAddress', u.profile->>'address', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'currentAddress', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'city', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'pinCode', '')), ''),
    CASE
        WHEN LOWER(BTRIM(COALESCE(u.profile->>'acceptedTerms', u.profile->>'termsAccepted', ''))) IN ('true', 'false')
            THEN LOWER(BTRIM(COALESCE(u.profile->>'acceptedTerms', u.profile->>'termsAccepted')))::BOOLEAN
        ELSE NULL
    END,
    NULLIF(BTRIM(COALESCE(u.profile->>'stationName', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'stationAddress', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'stationCity', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'stationPinCode', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'stationType', '')), ''),
    CASE
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'chargerCount', '')), '') ~ '^\d+$'
            THEN BTRIM(u.profile->>'chargerCount')::INTEGER
        ELSE NULL
    END,
    NULLIF(BTRIM(COALESCE(u.profile->>'chargerType', '')), ''),
    CASE
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'chargerCapacity', u.profile->>'chargerCapacityKw', '')), '') ~ '^\d+(\.\d+)?$'
            THEN BTRIM(COALESCE(u.profile->>'chargerCapacity', u.profile->>'chargerCapacityKw'))::DOUBLE PRECISION
        ELSE NULL
    END,
    NULLIF(BTRIM(COALESCE(u.profile->>'operatingHours', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'contactPerson', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'stationPhone', '')), ''),
    CASE
        WHEN json_typeof((u.profile::jsonb)->'paymentMethods') = 'array'
            THEN NULLIF((
                SELECT string_agg(BTRIM(elem), ', ')
                FROM jsonb_array_elements_text((u.profile::jsonb)->'paymentMethods') AS elem
                WHERE BTRIM(elem) <> ''
            ), '')
        ELSE NULLIF(BTRIM(COALESCE(u.profile->>'paymentMethods', u.profile->>'acceptedPaymentMethods', '')), '')
    END,
    'pending',
    u.created_at,
    u.created_at
FROM users u
WHERE u.account_type = 'Supplier'
ON CONFLICT (user_id) DO NOTHING;

-- Backfill Drivers (non-destructive, idempotent; excludes local document URIs)
INSERT INTO drivers (
    user_id,
    date_of_birth,
    gender,
    permanent_address,
    current_address,
    city,
    pin_code,
    driving_license_number,
    license_expiry_date,
    emergency_contact_name,
    emergency_contact_mobile,
    driver_code,
    accepted_terms,
    approval_status,
    created_at,
    updated_at
)
SELECT
    u.id,
    CASE
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob', '')), '') ~ '^\d{4}-\d{2}-\d{2}$'
            THEN TO_DATE(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob')), 'YYYY-MM-DD')
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob', '')), '') ~ '^\d{2}/\d{2}/\d{4}$'
            THEN TO_DATE(BTRIM(COALESCE(u.profile->>'dateOfBirth', u.profile->>'dob')), 'DD/MM/YYYY')
        ELSE NULL
    END,
    NULLIF(BTRIM(COALESCE(u.profile->>'gender', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'permanentAddress', u.profile->>'address', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'currentAddress', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'city', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'pinCode', '')), ''),
    UPPER(NULLIF(BTRIM(COALESCE(u.profile->>'licenseNumber', u.profile->>'drivingLicenseNumber', u.profile->>'license', '')), '')),
    CASE
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'licenseExpiry', u.profile->>'licenseExpiryDate', '')), '') ~ '^\d{4}-\d{2}-\d{2}$'
            THEN TO_DATE(BTRIM(COALESCE(u.profile->>'licenseExpiry', u.profile->>'licenseExpiryDate')), 'YYYY-MM-DD')
        WHEN NULLIF(BTRIM(COALESCE(u.profile->>'licenseExpiry', u.profile->>'licenseExpiryDate', '')), '') ~ '^\d{2}/\d{2}/\d{4}$'
            THEN TO_DATE(BTRIM(COALESCE(u.profile->>'licenseExpiry', u.profile->>'licenseExpiryDate')), 'DD/MM/YYYY')
        ELSE NULL
    END,
    NULLIF(BTRIM(COALESCE(u.profile->>'emergencyName', u.profile->>'emergencyContactName', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'emergencyMobile', u.profile->>'emergencyContactMobile', '')), ''),
    NULLIF(BTRIM(COALESCE(u.profile->>'driverId', u.profile->>'driverCode', '')), ''),
    CASE
        WHEN LOWER(BTRIM(COALESCE(u.profile->>'acceptedTerms', u.profile->>'termsAccepted', ''))) IN ('true', 'false')
            THEN LOWER(BTRIM(COALESCE(u.profile->>'acceptedTerms', u.profile->>'termsAccepted')))::BOOLEAN
        ELSE NULL
    END,
    'pending',
    u.created_at,
    u.created_at
FROM users u
WHERE u.account_type = 'Driver'
ON CONFLICT (user_id) DO NOTHING;

-- Views combining common user fields with dedicated profile columns (never exposing password_hash)
CREATE OR REPLACE VIEW ev_users_view AS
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
INNER JOIN ev_users p ON p.user_id = u.id;

CREATE OR REPLACE VIEW suppliers_view AS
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
    p.station_name,
    p.station_address,
    p.station_city,
    p.station_pin_code,
    p.station_type,
    p.charger_count,
    p.charger_type,
    p.charger_capacity_kw,
    p.operating_hours,
    p.contact_person,
    p.station_phone,
    p.accepted_payment_methods,
    p.approval_status,
    p.created_at,
    p.updated_at
FROM users u
INNER JOIN suppliers p ON p.user_id = u.id;

CREATE OR REPLACE VIEW drivers_view AS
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
INNER JOIN drivers p ON p.user_id = u.id;

COMMIT;
