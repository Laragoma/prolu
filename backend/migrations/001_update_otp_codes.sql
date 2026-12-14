-- Safe, non-destructive migration for the existing PostgreSQL database.
-- Adds the required OTP tracking columns to otp_codes without dropping,
-- truncating, or recreating any tables, preserving all existing records.
-- Unrelated tables and the existing users table are left untouched.

BEGIN;

ALTER TABLE otp_codes
    ADD COLUMN IF NOT EXISTS otp VARCHAR(6) NULL,
    ADD COLUMN IF NOT EXISTS contact_type VARCHAR NULL,
    ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS verified_at DOUBLE PRECISION NULL;

UPDATE otp_codes
SET contact_type = CASE
    WHEN contact LIKE '%@%' THEN 'email'
    ELSE 'mobile'
END
WHERE contact_type IS NULL;

UPDATE otp_codes
SET is_verified = FALSE
WHERE is_verified IS NULL;

ALTER TABLE otp_codes
    ALTER COLUMN contact_type SET NOT NULL,
    ALTER COLUMN is_verified SET DEFAULT FALSE,
    ALTER COLUMN is_verified SET NOT NULL;

COMMIT;
