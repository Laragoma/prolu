-- Migration 004: Split EV User vehicle details into dedicated ev_user_vehicles table.
-- Safe and repeatable (idempotent) with persistent completion tracking in data_migration_markers.
-- Backfills existing complete and partial vehicle records from ev_users while preserving all
-- existing columns on ev_users, existing views (ev_users_view, suppliers_view, drivers_view),
-- and Supplier tables.

CREATE TABLE IF NOT EXISTS ev_user_vehicles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vehicle_type VARCHAR(32),
    vehicle_brand VARCHAR(100),
    vehicle_model VARCHAR(100),
    registration_number VARCHAR(32),
    ev_type VARCHAR(32),
    battery_capacity_kwh DOUBLE PRECISION,
    connector_type VARCHAR(32),
    charging_preference VARCHAR(32),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DOUBLE PRECISION NOT NULL,
    updated_at DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_ev_user_vehicles_user_id ON ev_user_vehicles (user_id);
CREATE INDEX IF NOT EXISTS ix_ev_user_vehicles_registration_number ON ev_user_vehicles (registration_number);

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
    v_key CONSTANT VARCHAR(64) := 'ev_user_vehicles_004';
    v_now DOUBLE PRECISION := EXTRACT(EPOCH FROM NOW());
    v_has_prior_dest BOOLEAN;
    v_has_prior_markers BOOLEAN;
    v_prior_untracked BOOLEAN;
    v_ambiguous_ids INTEGER[];
BEGIN
    SELECT EXISTS (SELECT 1 FROM ev_user_vehicles) INTO v_has_prior_dest;
    SELECT EXISTS (
        SELECT 1 FROM data_migration_markers WHERE migration_key = v_key
    ) INTO v_has_prior_markers;
    v_prior_untracked := v_has_prior_dest AND NOT v_has_prior_markers;

    -- Account for existing records already present in ev_user_vehicles
    INSERT INTO data_migration_markers (migration_key, user_id, completed_at)
    SELECT DISTINCT v_key, v.user_id, v_now
    FROM ev_user_vehicles v
    ON CONFLICT (migration_key, user_id) DO NOTHING;

    -- Mark ev_users that have no legacy vehicle data to backfill
    INSERT INTO data_migration_markers (migration_key, user_id, completed_at)
    SELECT v_key, e.user_id, v_now
    FROM ev_users e
    WHERE NOT (
        NULLIF(BTRIM(e.vehicle_type), '') IS NOT NULL
        OR NULLIF(BTRIM(e.vehicle_model), '') IS NOT NULL
        OR NULLIF(BTRIM(e.connector_type), '') IS NOT NULL
        OR NULLIF(BTRIM(e.charging_preference), '') IS NOT NULL
    )
    ON CONFLICT (migration_key, user_id) DO NOTHING;

    IF NOT v_prior_untracked THEN
        INSERT INTO ev_user_vehicles (
            user_id,
            vehicle_type,
            vehicle_brand,
            vehicle_model,
            registration_number,
            ev_type,
            battery_capacity_kwh,
            connector_type,
            charging_preference,
            is_primary,
            created_at,
            updated_at
        )
        SELECT
            e.user_id,
            NULLIF(BTRIM(e.vehicle_type), ''),
            NULL,
            NULLIF(BTRIM(e.vehicle_model), ''),
            NULL,
            NULL,
            NULL,
            NULLIF(BTRIM(e.connector_type), ''),
            NULLIF(BTRIM(e.charging_preference), ''),
            TRUE,
            COALESCE(e.created_at, v_now),
            COALESCE(e.updated_at, COALESCE(e.created_at, v_now))
        FROM ev_users e
        WHERE (
            NULLIF(BTRIM(e.vehicle_type), '') IS NOT NULL
            OR NULLIF(BTRIM(e.vehicle_model), '') IS NOT NULL
            OR NULLIF(BTRIM(e.connector_type), '') IS NOT NULL
            OR NULLIF(BTRIM(e.charging_preference), '') IS NOT NULL
        )
        AND NOT EXISTS (
            SELECT 1 FROM ev_user_vehicles v WHERE v.user_id = e.user_id
        )
        AND NOT EXISTS (
            SELECT 1 FROM data_migration_markers m
            WHERE m.migration_key = v_key AND m.user_id = e.user_id
        );

        INSERT INTO data_migration_markers (migration_key, user_id, completed_at)
        SELECT DISTINCT v_key, v.user_id, v_now
        FROM ev_user_vehicles v
        ON CONFLICT (migration_key, user_id) DO NOTHING;
    ELSE
        SELECT ARRAY_AGG(e.user_id ORDER BY e.user_id)
        INTO v_ambiguous_ids
        FROM ev_users e
        WHERE (
            NULLIF(BTRIM(e.vehicle_type), '') IS NOT NULL
            OR NULLIF(BTRIM(e.vehicle_model), '') IS NOT NULL
            OR NULLIF(BTRIM(e.connector_type), '') IS NOT NULL
            OR NULLIF(BTRIM(e.charging_preference), '') IS NOT NULL
        )
        AND NOT EXISTS (
            SELECT 1 FROM ev_user_vehicles v WHERE v.user_id = e.user_id
        )
        AND NOT EXISTS (
            SELECT 1 FROM data_migration_markers m
            WHERE m.migration_key = v_key AND m.user_id = e.user_id
        );

        IF v_ambiguous_ids IS NOT NULL THEN
            INSERT INTO data_migration_markers (migration_key, user_id, status, completed_at)
            SELECT v_key, uid, 'ambiguous', v_now
            FROM UNNEST(v_ambiguous_ids) AS uid
            ON CONFLICT (migration_key, user_id) DO NOTHING;

            RAISE WARNING 'Ambiguous migration history for ev_user_vehicles user_id(s) %: legacy vehicle columns exist with 0 rows in ev_user_vehicles and no prior completion marker. Skipping automatic backfill to avoid restoring deleted records.', v_ambiguous_ids;
        END IF;
    END IF;
END $$;
