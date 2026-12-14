-- Migration 003: Split Supplier charging station and bank detail records into dedicated tables.
-- Safe and repeatable (idempotent) with persistent completion tracking in data_migration_markers.
-- Preserves all existing columns on suppliers, existing views (ev_users_view, suppliers_view, drivers_view),
-- and existing supplier_registrations / supplier_documents tables.

CREATE TABLE IF NOT EXISTS supplier_stations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    station_name VARCHAR(150),
    station_address TEXT,
    station_city VARCHAR(100),
    station_pin_code VARCHAR(6),
    station_type VARCHAR(20),
    charger_count INTEGER,
    charger_type VARCHAR(16),
    charger_capacity_kw DOUBLE PRECISION,
    operating_hours VARCHAR(100),
    contact_person VARCHAR(100),
    station_phone VARCHAR(16),
    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at DOUBLE PRECISION NOT NULL,
    updated_at DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_supplier_stations_user_id ON supplier_stations (user_id);

CREATE TABLE IF NOT EXISTS supplier_bank_details (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_holder_name VARCHAR(150) NOT NULL,
    bank_name VARCHAR(150) NOT NULL,
    branch_name VARCHAR(150),
    account_type VARCHAR(32) NOT NULL DEFAULT 'savings',
    ifsc_code VARCHAR(11) NOT NULL,
    account_number_encrypted TEXT NOT NULL,
    account_number_hmac VARCHAR(64) NOT NULL,
    account_number_last4 VARCHAR(4) NOT NULL,
    pan_number_encrypted TEXT,
    pan_number_hmac VARCHAR(64),
    pan_masked VARCHAR(10),
    gst_number VARCHAR(15),
    upi_id VARCHAR(100),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at DOUBLE PRECISION NOT NULL,
    updated_at DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_supplier_bank_details_user_id ON supplier_bank_details (user_id);
CREATE INDEX IF NOT EXISTS ix_supplier_bank_details_account_hmac ON supplier_bank_details (account_number_hmac);
CREATE INDEX IF NOT EXISTS ix_supplier_bank_details_pan_hmac ON supplier_bank_details (pan_number_hmac);

CREATE TABLE IF NOT EXISTS data_migration_markers (
    id SERIAL PRIMARY KEY,
    migration_key VARCHAR(64) NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(32) NOT NULL DEFAULT 'completed',
    completed_at DOUBLE PRECISION NOT NULL,
    UNIQUE (migration_key, user_id)
);

CREATE INDEX IF NOT EXISTS ix_data_migration_markers_migration_key ON data_migration_markers (migration_key);
CREATE INDEX IF NOT EXISTS ix_data_migration_markers_user_id ON data_migration_markers (user_id);

DO $$
DECLARE
    v_key CONSTANT VARCHAR(64) := 'supplier_stations_003';
    v_now DOUBLE PRECISION := EXTRACT(EPOCH FROM NOW());
BEGIN
    -- Guard legacy column backfill so historical migration 003 remains safe on normalized DBs.
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'suppliers'
          AND column_name = 'station_name'
    ) THEN
        EXECUTE $mig003$
        DO $inner$
        DECLARE
            v_key CONSTANT VARCHAR(64) := 'supplier_stations_003';
            v_now DOUBLE PRECISION := EXTRACT(EPOCH FROM NOW());
            v_has_prior_dest BOOLEAN;
            v_has_prior_markers BOOLEAN;
            v_prior_untracked BOOLEAN;
            v_ambiguous_ids INTEGER[];
        BEGIN
            SELECT EXISTS (SELECT 1 FROM supplier_stations) INTO v_has_prior_dest;
            SELECT EXISTS (
                SELECT 1 FROM data_migration_markers WHERE migration_key = v_key
            ) INTO v_has_prior_markers;
            v_prior_untracked := v_has_prior_dest AND NOT v_has_prior_markers;

            -- Account for existing records already present in supplier_stations
            INSERT INTO data_migration_markers (migration_key, user_id, completed_at)
            SELECT DISTINCT v_key, st.user_id, v_now
            FROM supplier_stations st
            ON CONFLICT (migration_key, user_id) DO NOTHING;

            -- Mark suppliers that have no legacy station data to backfill
            INSERT INTO data_migration_markers (migration_key, user_id, completed_at)
            SELECT v_key, s.user_id, v_now
            FROM suppliers s
            WHERE NOT (
                NULLIF(BTRIM(s.station_name), '') IS NOT NULL
                OR NULLIF(BTRIM(s.station_address), '') IS NOT NULL
                OR NULLIF(BTRIM(s.station_city), '') IS NOT NULL
                OR NULLIF(BTRIM(s.station_pin_code), '') IS NOT NULL
                OR NULLIF(BTRIM(s.station_type), '') IS NOT NULL
                OR s.charger_count IS NOT NULL
                OR NULLIF(BTRIM(s.charger_type), '') IS NOT NULL
                OR s.charger_capacity_kw IS NOT NULL
                OR NULLIF(BTRIM(s.operating_hours), '') IS NOT NULL
                OR NULLIF(BTRIM(s.contact_person), '') IS NOT NULL
                OR NULLIF(BTRIM(s.station_phone), '') IS NOT NULL
            )
            ON CONFLICT (migration_key, user_id) DO NOTHING;

            IF NOT v_prior_untracked THEN
                INSERT INTO supplier_stations (
                    user_id,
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
                    approval_status,
                    created_at,
                    updated_at
                )
                SELECT
                    s.user_id,
                    NULLIF(BTRIM(s.station_name), ''),
                    NULLIF(BTRIM(s.station_address), ''),
                    NULLIF(BTRIM(s.station_city), ''),
                    NULLIF(BTRIM(s.station_pin_code), ''),
                    NULLIF(BTRIM(s.station_type), ''),
                    s.charger_count,
                    NULLIF(BTRIM(s.charger_type), ''),
                    s.charger_capacity_kw,
                    NULLIF(BTRIM(s.operating_hours), ''),
                    NULLIF(BTRIM(s.contact_person), ''),
                    NULLIF(BTRIM(s.station_phone), ''),
                    COALESCE(s.approval_status, 'pending'),
                    s.created_at,
                    s.updated_at
                FROM suppliers s
                WHERE (
                    NULLIF(BTRIM(s.station_name), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_address), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_city), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_pin_code), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_type), '') IS NOT NULL
                    OR s.charger_count IS NOT NULL
                    OR NULLIF(BTRIM(s.charger_type), '') IS NOT NULL
                    OR s.charger_capacity_kw IS NOT NULL
                    OR NULLIF(BTRIM(s.operating_hours), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.contact_person), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_phone), '') IS NOT NULL
                )
                AND NOT EXISTS (
                    SELECT 1 FROM supplier_stations st WHERE st.user_id = s.user_id
                )
                AND NOT EXISTS (
                    SELECT 1 FROM data_migration_markers m
                    WHERE m.migration_key = v_key AND m.user_id = s.user_id
                );

                INSERT INTO data_migration_markers (migration_key, user_id, completed_at)
                SELECT DISTINCT v_key, st.user_id, v_now
                FROM supplier_stations st
                ON CONFLICT (migration_key, user_id) DO NOTHING;
            ELSE
                SELECT ARRAY_AGG(s.user_id ORDER BY s.user_id)
                INTO v_ambiguous_ids
                FROM suppliers s
                WHERE (
                    NULLIF(BTRIM(s.station_name), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_address), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_city), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_pin_code), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_type), '') IS NOT NULL
                    OR s.charger_count IS NOT NULL
                    OR NULLIF(BTRIM(s.charger_type), '') IS NOT NULL
                    OR s.charger_capacity_kw IS NOT NULL
                    OR NULLIF(BTRIM(s.operating_hours), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.contact_person), '') IS NOT NULL
                    OR NULLIF(BTRIM(s.station_phone), '') IS NOT NULL
                )
                AND NOT EXISTS (
                    SELECT 1 FROM supplier_stations st WHERE st.user_id = s.user_id
                )
                AND NOT EXISTS (
                    SELECT 1 FROM data_migration_markers m
                    WHERE m.migration_key = v_key AND m.user_id = s.user_id
                );

                IF v_ambiguous_ids IS NOT NULL THEN
                    INSERT INTO data_migration_markers (migration_key, user_id, status, completed_at)
                    SELECT v_key, uid, 'ambiguous', v_now
                    FROM UNNEST(v_ambiguous_ids) AS uid
                    ON CONFLICT (migration_key, user_id) DO NOTHING;

                    RAISE WARNING 'Ambiguous migration history for supplier_stations user_id(s) %: legacy station columns exist with 0 rows in supplier_stations and no prior completion marker. Skipping automatic backfill to avoid restoring deleted records.', v_ambiguous_ids;
                END IF;
            END IF;
        END $inner$;
        $mig003$;
    ELSE
        INSERT INTO data_migration_markers (migration_key, user_id, completed_at)
        SELECT DISTINCT v_key, st.user_id, v_now
        FROM supplier_stations st
        ON CONFLICT (migration_key, user_id) DO NOTHING;

        INSERT INTO data_migration_markers (migration_key, user_id, completed_at)
        SELECT v_key, s.user_id, v_now
        FROM suppliers s
        ON CONFLICT (migration_key, user_id) DO NOTHING;
    END IF;
END $$;
