-- Targeted, transactional, idempotent repair script for user_id IN (24, 34) ONLY.
-- Safely backfills legacy station details and valid coordinates from `suppliers` into
-- `supplier_stations` when those users were previously marked 'completed' without
-- creating corresponding `supplier_stations` rows.
--
-- Guarantees:
--   1. Acquires SHARE ROW EXCLUSIVE table locks on `supplier_stations` and
--      `data_migration_markers` and row SHARE locks on target `suppliers` rows before checks/writes.
--   2. Runs schema and target-account existence pre-checks before syncing sequence or inserting.
--   3. Never moves `supplier_stations` id sequence backwards; advances only if behind MAX(id).
--   4. Preserves all legacy station columns, valid coordinates (-90..90, -180..180), and approval_status.
--   5. Matches full station identity, address, and specs (not only name) before copying coordinates.
--   6. Verifies all non-null legacy fields and valid coordinates are preserved BEFORE updating markers.
--   7. Never touches `charging_stations`, `supplier_bank_details`, or `users`, and drops no columns.
--   8. Fully idempotent and atomic inside a single transaction.

BEGIN;

DO $$
DECLARE
    v_key CONSTANT VARCHAR(64) := 'supplier_stations_003';
    v_target_users CONSTANT INTEGER[] := ARRAY[24, 34];
    v_now DOUBLE PRECISION := EXTRACT(EPOCH FROM NOW());
    v_has_legacy_cols BOOLEAN;
    v_has_dest_coords BOOLEAN;
    v_has_src_lat BOOLEAN;
    v_has_src_lon BOOLEAN;
    v_missing_targets INTEGER[];
    v_inserted INTEGER := 0;
    v_coords_updated INTEGER := 0;
    v_unpreserved INTEGER[];
    v_missing_markers INTEGER[];
    v_seq_name TEXT;
    v_max_id BIGINT;
    v_seq_last_val BIGINT;
    v_seq_is_called BOOLEAN;
BEGIN
    -- 1. Acquire transaction-level locks before reading/syncing/inserting to prevent concurrent conflicts
    LOCK TABLE supplier_stations IN SHARE ROW EXCLUSIVE MODE;
    LOCK TABLE data_migration_markers IN SHARE ROW EXCLUSIVE MODE;

    -- 2. Schema and target-account pre-checks
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'suppliers' AND column_name = 'station_name'
    ) INTO v_has_legacy_cols;

    IF NOT v_has_legacy_cols THEN
        RAISE EXCEPTION 'Aborting repair: legacy station columns are no longer present in suppliers.';
    END IF;

    SELECT
        EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = current_schema() AND table_name = 'supplier_stations' AND column_name = 'station_latitude'
        )
        AND EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = current_schema() AND table_name = 'supplier_stations' AND column_name = 'station_longitude'
        )
    INTO v_has_dest_coords;

    IF NOT v_has_dest_coords THEN
        RAISE EXCEPTION 'Aborting repair: supplier_stations is missing station_latitude / station_longitude columns.';
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'suppliers' AND column_name = 'station_latitude'
    ) INTO v_has_src_lat;

    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'suppliers' AND column_name = 'station_longitude'
    ) INTO v_has_src_lon;

    -- Lock target supplier rows for share and assert both target accounts (24 and 34) exist
    PERFORM s.user_id
    FROM suppliers s
    WHERE s.user_id = ANY(v_target_users)
    FOR SHARE;

    SELECT ARRAY_AGG(uid ORDER BY uid)
    INTO v_missing_targets
    FROM UNNEST(v_target_users) AS uid
    WHERE NOT EXISTS (
        SELECT 1 FROM suppliers s
        JOIN users u ON u.id = s.user_id
        WHERE s.user_id = uid
    );

    IF v_missing_targets IS NOT NULL THEN
        RAISE EXCEPTION 'Aborting repair: target supplier account(s) not found in users/suppliers: %', v_missing_targets;
    END IF;

    -- 3. Synchronize supplier_stations id sequence ONLY when behind MAX(id); never move backwards
    SELECT pg_get_serial_sequence('supplier_stations', 'id') INTO v_seq_name;
    IF v_seq_name IS NOT NULL THEN
        SELECT COALESCE(MAX(id), 0) INTO v_max_id FROM supplier_stations;
        IF v_max_id > 0 THEN
            EXECUTE format('SELECT last_value, is_called FROM %s', v_seq_name)
            INTO v_seq_last_val, v_seq_is_called;
            IF (v_seq_is_called AND v_seq_last_val < v_max_id)
               OR (NOT v_seq_is_called AND v_seq_last_val <= v_max_id) THEN
                PERFORM setval(v_seq_name, v_max_id, true);
            END IF;
        END IF;
    END IF;

    -- 4. Insert missing supplier_stations rows strictly for user_id IN (24, 34)
    EXECUTE format(
        $q$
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
            station_latitude,
            station_longitude,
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
            CASE
                WHEN %s IS NOT NULL AND %s BETWEEN -90.0 AND 90.0 THEN %s
                ELSE NULL
            END,
            CASE
                WHEN %s IS NOT NULL AND %s BETWEEN -180.0 AND 180.0 THEN %s
                ELSE NULL
            END,
            COALESCE(NULLIF(BTRIM(s.approval_status), ''), 'pending'),
            s.created_at,
            COALESCE(s.updated_at, s.created_at, %L::DOUBLE PRECISION)
        FROM suppliers s
        WHERE s.user_id = ANY(%L::INTEGER[])
          AND (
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
              OR (%s IS NOT NULL AND %s BETWEEN -90.0 AND 90.0)
              OR (%s IS NOT NULL AND %s BETWEEN -180.0 AND 180.0)
          )
          AND NOT EXISTS (
              SELECT 1 FROM supplier_stations st WHERE st.user_id = s.user_id
          )
        ORDER BY s.user_id
        $q$,
        CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
        v_now,
        v_target_users,
        CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END
    );
    GET DIAGNOSTICS v_inserted = ROW_COUNT;

    -- 5. Copy missing valid coordinates ONLY when station identity and address/spec fields all match
    IF v_has_src_lat OR v_has_src_lon THEN
        EXECUTE format(
            $u$
            UPDATE supplier_stations st
            SET
                station_latitude = COALESCE(
                    st.station_latitude,
                    CASE WHEN %s IS NOT NULL AND %s BETWEEN -90.0 AND 90.0 THEN %s ELSE NULL END
                ),
                station_longitude = COALESCE(
                    st.station_longitude,
                    CASE WHEN %s IS NOT NULL AND %s BETWEEN -180.0 AND 180.0 THEN %s ELSE NULL END
                ),
                updated_at = %L::DOUBLE PRECISION
            FROM suppliers s
            WHERE st.user_id = s.user_id
              AND s.user_id = ANY(%L::INTEGER[])
              AND (SELECT COUNT(*) FROM supplier_stations st2 WHERE st2.user_id = s.user_id) = 1
              AND (NULLIF(BTRIM(s.station_name), '') IS NOT NULL
                   OR NULLIF(BTRIM(s.station_address), '') IS NOT NULL
                   OR NULLIF(BTRIM(s.station_city), '') IS NOT NULL
                   OR NULLIF(BTRIM(s.station_pin_code), '') IS NOT NULL)
              AND (NULLIF(BTRIM(s.station_name), '') IS NULL OR NULLIF(BTRIM(st.station_name), '') = NULLIF(BTRIM(s.station_name), ''))
              AND (NULLIF(BTRIM(s.station_address), '') IS NULL OR NULLIF(BTRIM(st.station_address), '') = NULLIF(BTRIM(s.station_address), ''))
              AND (NULLIF(BTRIM(s.station_city), '') IS NULL OR NULLIF(BTRIM(st.station_city), '') = NULLIF(BTRIM(s.station_city), ''))
              AND (NULLIF(BTRIM(s.station_pin_code), '') IS NULL OR NULLIF(BTRIM(st.station_pin_code), '') = NULLIF(BTRIM(s.station_pin_code), ''))
              AND (NULLIF(BTRIM(s.station_type), '') IS NULL OR NULLIF(BTRIM(st.station_type), '') = NULLIF(BTRIM(s.station_type), ''))
              AND (s.charger_count IS NULL OR st.charger_count = s.charger_count)
              AND (NULLIF(BTRIM(s.charger_type), '') IS NULL OR NULLIF(BTRIM(st.charger_type), '') = NULLIF(BTRIM(s.charger_type), ''))
              AND (s.charger_capacity_kw IS NULL OR ABS(st.charger_capacity_kw - s.charger_capacity_kw) <= 1e-6)
              AND (NULLIF(BTRIM(s.operating_hours), '') IS NULL OR NULLIF(BTRIM(st.operating_hours), '') = NULLIF(BTRIM(s.operating_hours), ''))
              AND (NULLIF(BTRIM(s.contact_person), '') IS NULL OR NULLIF(BTRIM(st.contact_person), '') = NULLIF(BTRIM(s.contact_person), ''))
              AND (NULLIF(BTRIM(s.station_phone), '') IS NULL OR NULLIF(BTRIM(st.station_phone), '') = NULLIF(BTRIM(s.station_phone), ''))
              AND (
                  (st.station_latitude IS NULL AND %s IS NOT NULL AND %s BETWEEN -90.0 AND 90.0)
                  OR (st.station_longitude IS NULL AND %s IS NOT NULL AND %s BETWEEN -180.0 AND 180.0)
              )
            $u$,
            CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
            CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
            CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
            CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
            CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
            CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
            v_now,
            v_target_users,
            CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
            CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
            CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
            CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END
        );
        GET DIAGNOSTICS v_coords_updated = ROW_COUNT;
    END IF;

    -- 6. Assert BEFORE marking completed that ALL non-null legacy fields and valid coordinates
    --    for BOTH target supplier accounts are preserved in supplier_stations
    EXECUTE format(
        $v$
        SELECT ARRAY_AGG(s.user_id ORDER BY s.user_id)
        FROM suppliers s
        WHERE s.user_id = ANY(%L::INTEGER[])
          AND NOT EXISTS (
              SELECT 1
              FROM supplier_stations st
              WHERE st.user_id = s.user_id
                AND (NULLIF(BTRIM(s.station_name), '') IS NULL OR NULLIF(BTRIM(st.station_name), '') = NULLIF(BTRIM(s.station_name), ''))
                AND (NULLIF(BTRIM(s.station_address), '') IS NULL OR NULLIF(BTRIM(st.station_address), '') = NULLIF(BTRIM(s.station_address), ''))
                AND (NULLIF(BTRIM(s.station_city), '') IS NULL OR NULLIF(BTRIM(st.station_city), '') = NULLIF(BTRIM(s.station_city), ''))
                AND (NULLIF(BTRIM(s.station_pin_code), '') IS NULL OR NULLIF(BTRIM(st.station_pin_code), '') = NULLIF(BTRIM(s.station_pin_code), ''))
                AND (NULLIF(BTRIM(s.station_type), '') IS NULL OR NULLIF(BTRIM(st.station_type), '') = NULLIF(BTRIM(s.station_type), ''))
                AND (s.charger_count IS NULL OR st.charger_count = s.charger_count)
                AND (NULLIF(BTRIM(s.charger_type), '') IS NULL OR NULLIF(BTRIM(st.charger_type), '') = NULLIF(BTRIM(s.charger_type), ''))
                AND (s.charger_capacity_kw IS NULL OR ABS(st.charger_capacity_kw - s.charger_capacity_kw) <= 1e-6)
                AND (NULLIF(BTRIM(s.operating_hours), '') IS NULL OR NULLIF(BTRIM(st.operating_hours), '') = NULLIF(BTRIM(s.operating_hours), ''))
                AND (NULLIF(BTRIM(s.contact_person), '') IS NULL OR NULLIF(BTRIM(st.contact_person), '') = NULLIF(BTRIM(s.contact_person), ''))
                AND (NULLIF(BTRIM(s.station_phone), '') IS NULL OR NULLIF(BTRIM(st.station_phone), '') = NULLIF(BTRIM(s.station_phone), ''))
                AND (NOT (%s IS NOT NULL AND %s BETWEEN -90.0 AND 90.0)
                     OR (st.station_latitude IS NOT NULL AND ABS(st.station_latitude - %s) <= 1e-6))
                AND (NOT (%s IS NOT NULL AND %s BETWEEN -180.0 AND 180.0)
                     OR (st.station_longitude IS NOT NULL AND ABS(st.station_longitude - %s) <= 1e-6))
          )
        $v$,
        v_target_users,
        CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_src_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END
    ) INTO v_unpreserved;

    IF v_unpreserved IS NOT NULL THEN
        RAISE EXCEPTION 'Aborting repair: non-null legacy station fields or valid coordinates not preserved in supplier_stations for user_id(s): %', v_unpreserved;
    END IF;

    -- 7. Record 'completed' migration markers ONLY after field & coordinate preservation succeeds
    INSERT INTO data_migration_markers (migration_key, user_id, status, completed_at)
    SELECT v_key, st.user_id, 'completed', v_now
    FROM (
        SELECT DISTINCT user_id
        FROM supplier_stations
        WHERE user_id = ANY(v_target_users)
    ) st
    ON CONFLICT (migration_key, user_id)
    DO UPDATE SET
        status = 'completed',
        completed_at = EXCLUDED.completed_at
    WHERE data_migration_markers.status IS DISTINCT FROM 'completed';

    -- 8. Confirm completed markers exist for both target supplier accounts before COMMIT
    SELECT ARRAY_AGG(uid ORDER BY uid)
    INTO v_missing_markers
    FROM UNNEST(v_target_users) AS uid
    WHERE NOT EXISTS (
        SELECT 1 FROM data_migration_markers m
        WHERE m.migration_key = v_key AND m.user_id = uid AND m.status = 'completed'
    );

    IF v_missing_markers IS NOT NULL THEN
        RAISE EXCEPTION 'Repair verification failed: missing completed marker for user_id(s): %', v_missing_markers;
    END IF;

    RAISE NOTICE 'Repair completed for users (24, 34): inserted_stations=%, coordinates_updated=%.',
        v_inserted, v_coords_updated;
END $$;

COMMIT;
