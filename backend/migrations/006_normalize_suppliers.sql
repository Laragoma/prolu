-- Migration 006: Normalize suppliers table (Phase 1 Expand/Audit/Backfill + Opt-In Phase 2 Contract).
--
-- EXECUTION ORDER & PREREQUISITES:
--   1. Take a full PostgreSQL backup before running ANY schema change:
--        pg_dump --format=custom --no-owner "$DATABASE_URL" -f pre_006_backup.dump
--   2. Inspect unmigrated / legacy records (including user_id 24 and 34) read-only first.
--      Verify whether each user with 0 rows in supplier_stations is an unmigrated legacy
--      registration OR an intentionally deleted station.
--   3. Deploy Phase A backend code (Supplier ORM no longer maps the 11 station columns,
--      admin.py and suppliers_view read solely from supplier_stations).
--   4. Run Phase 1 (default execution of this file):
--        psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f backend/migrations/006_normalize_suppliers.sql
--      To ALSO opt in to backfilling specific manually verified legacy user IDs (e.g. 24,34):
--        psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
--          -c "SET evconnect.approve_legacy_backfill = 'true';" \
--          -c "SET evconnect.approved_legacy_supplier_user_ids = '24,34';" \
--          -f backend/migrations/006_normalize_suppliers.sql
--   5. Run Phase 2 (Destructive DROP COLUMN) ONLY AFTER all teammates & servers run Phase A code:
--        psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
--          -c "BEGIN;" \
--          -c "SET LOCAL evconnect.drop_legacy_supplier_columns = 'true';" \
--          -f backend/migrations/006_normalize_suppliers.sql \
--          -c "COMMIT;"
--
-- ROLLBACK PROCEDURE:
--   Schema + Data rollback (from pre_006_backup.dump or RDS snapshot):
--     pg_restore --clean --if-exists --dbname="$DATABASE_URL" pre_006_backup.dump
--   Or re-add the 11 nullable columns to suppliers, restore column values for those user_ids,
--   and re-run pre-Phase-A backend code.

-- ============================================================================
-- PHASE 1: EXPAND, AUDIT, COORDINATE PRESERVATION & VIEW UPDATE (NON-DESTRUCTIVE)
-- ============================================================================

-- 1A. Additive coordinate columns on supplier_stations
ALTER TABLE supplier_stations
    ADD COLUMN IF NOT EXISTS station_latitude DOUBLE PRECISION NULL,
    ADD COLUMN IF NOT EXISTS station_longitude DOUBLE PRECISION NULL;

-- 1B. Audit legacy suppliers rows, safely preserve coordinates onto strict matches,
--     and optionally backfill ONLY explicitly approved legacy user_ids.
DO $$
DECLARE
    v_key CONSTANT VARCHAR(64) := 'supplier_stations_003';
    v_now DOUBLE PRECISION := EXTRACT(EPOCH FROM NOW());
    v_has_legacy_station_cols BOOLEAN;
    v_has_lat BOOLEAN;
    v_has_lon BOOLEAN;
    v_approve_backfill BOOLEAN := (COALESCE(current_setting('evconnect.approve_legacy_backfill', true), '') = 'true');
    v_approved_ids_csv TEXT := COALESCE(current_setting('evconnect.approved_legacy_supplier_user_ids', true), '');
    v_approved_ids INTEGER[] := ARRAY[]::INTEGER[];
    v_coord_copied INTEGER := 0;
    v_backfilled INTEGER := 0;
    v_unresolved INTEGER[];
    v_conflicts INTEGER[];
    v_rec RECORD;
    v_match_count INTEGER;
    v_match_id INTEGER;
    v_lat DOUBLE PRECISION;
    v_lon DOUBLE PRECISION;
    v_has_legacy BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'suppliers' AND column_name = 'station_name'
    ) INTO v_has_legacy_station_cols;

    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'suppliers' AND column_name = 'station_latitude'
    ) INTO v_has_lat;

    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'suppliers' AND column_name = 'station_longitude'
    ) INTO v_has_lon;

    IF NOT v_has_legacy_station_cols THEN
        RAISE NOTICE 'Phase 1: suppliers legacy station columns already absent; skipping legacy audit/backfill.';
        RETURN;
    END IF;

    IF v_approve_backfill AND NULLIF(BTRIM(v_approved_ids_csv), '') IS NOT NULL THEN
        SELECT ARRAY_AGG(BTRIM(tok)::INTEGER)
        INTO v_approved_ids
        FROM UNNEST(STRING_TO_ARRAY(v_approved_ids_csv, ',')) AS tok
        WHERE BTRIM(tok) ~ '^\d+$';
    END IF;

    FOR v_rec IN EXECUTE format(
        $q$
        SELECT
            s.user_id,
            NULLIF(BTRIM(s.station_name), '') AS station_name,
            NULLIF(BTRIM(s.station_address), '') AS station_address,
            NULLIF(BTRIM(s.station_city), '') AS station_city,
            NULLIF(BTRIM(s.station_pin_code), '') AS station_pin_code,
            NULLIF(BTRIM(s.station_type), '') AS station_type,
            s.charger_count,
            NULLIF(BTRIM(s.charger_type), '') AS charger_type,
            s.charger_capacity_kw,
            NULLIF(BTRIM(s.operating_hours), '') AS operating_hours,
            NULLIF(BTRIM(s.contact_person), '') AS contact_person,
            NULLIF(BTRIM(s.station_phone), '') AS station_phone,
            %s AS station_latitude,
            %s AS station_longitude,
            COALESCE(s.approval_status, 'pending') AS approval_status,
            s.created_at,
            s.updated_at,
            m.status AS marker_status
        FROM suppliers s
        LEFT JOIN data_migration_markers m
            ON m.migration_key = %L AND m.user_id = s.user_id
        ORDER BY s.user_id
        $q$,
        CASE WHEN v_has_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
        v_key
    )
    LOOP
        v_lat := CASE
            WHEN v_rec.station_latitude IS NOT NULL
                 AND v_rec.station_latitude BETWEEN -90.0 AND 90.0
            THEN v_rec.station_latitude
            ELSE NULL
        END;
        v_lon := CASE
            WHEN v_rec.station_longitude IS NOT NULL
                 AND v_rec.station_longitude BETWEEN -180.0 AND 180.0
            THEN v_rec.station_longitude
            ELSE NULL
        END;

        v_has_legacy := (
            v_rec.station_name IS NOT NULL
            OR v_rec.station_address IS NOT NULL
            OR v_rec.station_city IS NOT NULL
            OR v_rec.station_pin_code IS NOT NULL
            OR v_rec.station_type IS NOT NULL
            OR v_rec.charger_count IS NOT NULL
            OR v_rec.charger_type IS NOT NULL
            OR v_rec.charger_capacity_kw IS NOT NULL
            OR v_rec.operating_hours IS NOT NULL
            OR v_rec.contact_person IS NOT NULL
            OR v_rec.station_phone IS NOT NULL
        );

        IF NOT v_has_legacy AND v_lat IS NULL AND v_lon IS NULL THEN
            -- Expected NULL legacy columns after Phase A split writes
            CONTINUE;
        END IF;

        -- Count strictly matching existing supplier_stations rows (never copy coords to unrelated stations)
        SELECT COUNT(*), MIN(st.id)
        INTO v_match_count, v_match_id
        FROM supplier_stations st
        WHERE st.user_id = v_rec.user_id
          AND (v_rec.station_name IS NULL OR NULLIF(BTRIM(st.station_name), '') = v_rec.station_name)
          AND (v_rec.station_address IS NULL OR NULLIF(BTRIM(st.station_address), '') = v_rec.station_address)
          AND (v_rec.station_city IS NULL OR NULLIF(BTRIM(st.station_city), '') = v_rec.station_city)
          AND (v_rec.station_pin_code IS NULL OR NULLIF(BTRIM(st.station_pin_code), '') = v_rec.station_pin_code)
          AND (v_rec.station_type IS NULL OR NULLIF(BTRIM(st.station_type), '') = v_rec.station_type)
          AND (v_rec.charger_count IS NULL OR st.charger_count = v_rec.charger_count)
          AND (v_rec.charger_type IS NULL OR NULLIF(BTRIM(st.charger_type), '') = v_rec.charger_type)
          AND (v_rec.charger_capacity_kw IS NULL OR ABS(st.charger_capacity_kw - v_rec.charger_capacity_kw) <= 1e-6)
          AND (v_rec.operating_hours IS NULL OR NULLIF(BTRIM(st.operating_hours), '') = v_rec.operating_hours)
          AND (v_rec.contact_person IS NULL OR NULLIF(BTRIM(st.contact_person), '') = v_rec.contact_person)
          AND (v_rec.station_phone IS NULL OR NULLIF(BTRIM(st.station_phone), '') = v_rec.station_phone);

        IF v_match_count = 1 AND v_has_legacy AND (v_lat IS NOT NULL OR v_lon IS NOT NULL) THEN
            UPDATE supplier_stations
            SET
                station_latitude = COALESCE(station_latitude, v_lat),
                station_longitude = COALESCE(station_longitude, v_lon),
                updated_at = v_now
            WHERE id = v_match_id
              AND (
                  (station_latitude IS NULL AND v_lat IS NOT NULL)
                  OR (station_longitude IS NULL AND v_lon IS NOT NULL)
              );
            IF FOUND THEN
                v_coord_copied := v_coord_copied + 1;
            END IF;
        END IF;

        IF v_match_count >= 1 THEN
            CONTINUE;
        END IF;

        IF EXISTS (SELECT 1 FROM supplier_stations st WHERE st.user_id = v_rec.user_id) THEN
            IF NOT (
                v_rec.marker_status = 'completed'
                AND EXISTS (
                    SELECT 1 FROM supplier_stations st
                    WHERE st.user_id = v_rec.user_id AND st.updated_at > v_rec.updated_at
                )
            ) THEN
                v_conflicts := ARRAY_APPEND(v_conflicts, v_rec.user_id);
            END IF;
            CONTINUE;
        END IF;

        -- 0 rows in supplier_stations for this user_id:
        -- Only backfill if explicitly verified and approved by operator (e.g. users 24, 34).
        IF v_approve_backfill AND v_rec.user_id = ANY(v_approved_ids) AND v_has_legacy THEN
            INSERT INTO supplier_stations (
                user_id, station_name, station_address, station_city, station_pin_code,
                station_type, charger_count, charger_type, charger_capacity_kw,
                operating_hours, contact_person, station_phone,
                station_latitude, station_longitude,
                approval_status, created_at, updated_at
            ) VALUES (
                v_rec.user_id, v_rec.station_name, v_rec.station_address, v_rec.station_city, v_rec.station_pin_code,
                v_rec.station_type, v_rec.charger_count, v_rec.charger_type, v_rec.charger_capacity_kw,
                v_rec.operating_hours, v_rec.contact_person, v_rec.station_phone,
                v_lat, v_lon,
                v_rec.approval_status, v_rec.created_at, v_rec.updated_at
            );

            INSERT INTO data_migration_markers (migration_key, user_id, status, completed_at)
            VALUES (v_key, v_rec.user_id, 'completed', v_now)
            ON CONFLICT (migration_key, user_id)
            DO UPDATE SET status = 'completed', completed_at = EXCLUDED.completed_at;

            v_backfilled := v_backfilled + 1;
        ELSIF COALESCE(v_rec.marker_status, '') <> 'verified_deleted' THEN
            v_unresolved := ARRAY_APPEND(v_unresolved, v_rec.user_id);
        END IF;
    END LOOP;

    RAISE NOTICE 'Phase 1 summary: backfilled=%, coords_preserved=%, unresolved_users=%, conflicts=%.',
        v_backfilled, v_coord_copied, v_unresolved, v_conflicts;
END $$;

-- 1C. Update suppliers_view in-place (preserves exact output columns, types, permissions, and 1 row per supplier)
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
    );

-- ============================================================================
-- PHASE 2: DESTRUCTIVE CONTRACT PHASE (EXPLICITLY OPT-IN ONLY)
-- Requires: evconnect.drop_legacy_supplier_columns = 'true'
-- Aborts if any unresolved legacy records, ambiguous markers, data conflicts,
-- unpreserved coordinates, or unhandled view/object dependencies remain.
-- ============================================================================
DO $$
DECLARE
    v_key CONSTANT VARCHAR(64) := 'supplier_stations_003';
    v_drop_enabled BOOLEAN := (COALESCE(current_setting('evconnect.drop_legacy_supplier_columns', true), '') = 'true');
    v_legacy_cols CONSTANT TEXT[] := ARRAY[
        'station_name', 'station_address', 'station_city', 'station_pin_code',
        'station_type', 'charger_count', 'charger_type', 'charger_capacity_kw',
        'operating_hours', 'contact_person', 'station_phone'
    ];
    v_present_cols TEXT[];
    v_unresolved INTEGER[];
    v_ambiguous INTEGER[];
    v_conflicts INTEGER[];
    v_unpreserved_coords INTEGER[];
    v_view_deps TEXT[];
    v_obj_deps TEXT[];
    v_has_lat BOOLEAN;
    v_has_lon BOOLEAN;
    v_rec RECORD;
    v_has_legacy BOOLEAN;
    v_match_count INTEGER;
    v_match_id INTEGER;
    v_lat DOUBLE PRECISION;
    v_lon DOUBLE PRECISION;
    v_drop_sql TEXT;
BEGIN
    IF v_drop_enabled IS DISTINCT FROM TRUE THEN
        RAISE NOTICE 'Phase 2 destructive drop SKIPPED (set evconnect.drop_legacy_supplier_columns = ''true'' after verifying Phase 1 and teammate updates).';
        RETURN;
    END IF;

    SELECT ARRAY_AGG(column_name ORDER BY ordinal_position)
    INTO v_present_cols
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'suppliers'
      AND column_name = ANY(v_legacy_cols);

    IF v_present_cols IS NULL OR ARRAY_LENGTH(v_present_cols, 1) IS NULL THEN
        RAISE NOTICE 'Phase 2: suppliers already has no legacy station columns.';
        RETURN;
    END IF;

    -- Verify no view still depends on legacy columns of suppliers
    SELECT ARRAY_AGG(DISTINCT view_name || '.' || column_name)
    INTO v_view_deps
    FROM information_schema.view_column_usage
    WHERE table_schema = current_schema()
      AND table_name = 'suppliers'
      AND column_name = ANY(v_present_cols);

    IF v_view_deps IS NOT NULL THEN
        RAISE EXCEPTION 'Aborting Phase 2 drop: unhandled view dependencies remain: %', v_view_deps;
    END IF;

    -- Verify no triggers/rules/views in pg_depend reference those column attnums
    SELECT ARRAY_AGG(DISTINCT d.classid::regclass::text || ':' || d.objid::text)
    INTO v_obj_deps
    FROM pg_attribute a
    JOIN pg_depend d ON d.refobjid = a.attrelid AND d.refobjsubid = a.attnum
    WHERE a.attrelid = format('%I.suppliers', current_schema())::regclass
      AND a.attname = ANY(v_present_cols)
      AND NOT a.attisdropped
      AND d.deptype IN ('n', 'a', 'i');

    IF v_obj_deps IS NOT NULL THEN
        RAISE EXCEPTION 'Aborting Phase 2 drop: unhandled database dependencies remain: %', v_obj_deps;
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'suppliers' AND column_name = 'station_latitude'
    ) INTO v_has_lat;
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = 'suppliers' AND column_name = 'station_longitude'
    ) INTO v_has_lon;

    -- Re-verify every row in suppliers: migration marker alone is NOT accepted if station data is missing
    FOR v_rec IN EXECUTE format(
        $q$
        SELECT
            s.user_id,
            NULLIF(BTRIM(s.station_name), '') AS station_name,
            NULLIF(BTRIM(s.station_address), '') AS station_address,
            NULLIF(BTRIM(s.station_city), '') AS station_city,
            NULLIF(BTRIM(s.station_pin_code), '') AS station_pin_code,
            NULLIF(BTRIM(s.station_type), '') AS station_type,
            s.charger_count,
            NULLIF(BTRIM(s.charger_type), '') AS charger_type,
            s.charger_capacity_kw,
            NULLIF(BTRIM(s.operating_hours), '') AS operating_hours,
            NULLIF(BTRIM(s.contact_person), '') AS contact_person,
            NULLIF(BTRIM(s.station_phone), '') AS station_phone,
            %s AS station_latitude,
            %s AS station_longitude,
            s.updated_at,
            m.status AS marker_status
        FROM suppliers s
        LEFT JOIN data_migration_markers m
            ON m.migration_key = %L AND m.user_id = s.user_id
        ORDER BY s.user_id
        $q$,
        CASE WHEN v_has_lat THEN 's.station_latitude' ELSE 'NULL::DOUBLE PRECISION' END,
        CASE WHEN v_has_lon THEN 's.station_longitude' ELSE 'NULL::DOUBLE PRECISION' END,
        v_key
    )
    LOOP
        IF v_rec.marker_status = 'ambiguous' THEN
            v_ambiguous := ARRAY_APPEND(v_ambiguous, v_rec.user_id);
        END IF;

        v_lat := CASE
            WHEN v_rec.station_latitude IS NOT NULL AND v_rec.station_latitude BETWEEN -90.0 AND 90.0
            THEN v_rec.station_latitude ELSE NULL
        END;
        v_lon := CASE
            WHEN v_rec.station_longitude IS NOT NULL AND v_rec.station_longitude BETWEEN -180.0 AND 180.0
            THEN v_rec.station_longitude ELSE NULL
        END;
        v_has_legacy := (
            v_rec.station_name IS NOT NULL OR v_rec.station_address IS NOT NULL
            OR v_rec.station_city IS NOT NULL OR v_rec.station_pin_code IS NOT NULL
            OR v_rec.station_type IS NOT NULL OR v_rec.charger_count IS NOT NULL
            OR v_rec.charger_type IS NOT NULL OR v_rec.charger_capacity_kw IS NOT NULL
            OR v_rec.operating_hours IS NOT NULL OR v_rec.contact_person IS NOT NULL
            OR v_rec.station_phone IS NOT NULL
        );

        IF NOT v_has_legacy AND v_lat IS NULL AND v_lon IS NULL THEN
            CONTINUE;
        END IF;

        SELECT COUNT(*), MIN(st.id)
        INTO v_match_count, v_match_id
        FROM supplier_stations st
        WHERE st.user_id = v_rec.user_id
          AND (v_rec.station_name IS NULL OR NULLIF(BTRIM(st.station_name), '') = v_rec.station_name)
          AND (v_rec.station_address IS NULL OR NULLIF(BTRIM(st.station_address), '') = v_rec.station_address)
          AND (v_rec.station_city IS NULL OR NULLIF(BTRIM(st.station_city), '') = v_rec.station_city)
          AND (v_rec.station_pin_code IS NULL OR NULLIF(BTRIM(st.station_pin_code), '') = v_rec.station_pin_code)
          AND (v_rec.station_type IS NULL OR NULLIF(BTRIM(st.station_type), '') = v_rec.station_type)
          AND (v_rec.charger_count IS NULL OR st.charger_count = v_rec.charger_count)
          AND (v_rec.charger_type IS NULL OR NULLIF(BTRIM(st.charger_type), '') = v_rec.charger_type)
          AND (v_rec.charger_capacity_kw IS NULL OR ABS(st.charger_capacity_kw - v_rec.charger_capacity_kw) <= 1e-6)
          AND (v_rec.operating_hours IS NULL OR NULLIF(BTRIM(st.operating_hours), '') = v_rec.operating_hours)
          AND (v_rec.contact_person IS NULL OR NULLIF(BTRIM(st.contact_person), '') = v_rec.contact_person)
          AND (v_rec.station_phone IS NULL OR NULLIF(BTRIM(st.station_phone), '') = v_rec.station_phone);

        IF v_match_count = 1 AND v_has_legacy THEN
            IF EXISTS (
                SELECT 1 FROM supplier_stations st
                WHERE st.id = v_match_id
                  AND ((st.station_latitude IS NULL AND v_lat IS NOT NULL)
                    OR (st.station_longitude IS NULL AND v_lon IS NOT NULL))
            ) THEN
                v_unpreserved_coords := ARRAY_APPEND(v_unpreserved_coords, v_rec.user_id);
            END IF;
            CONTINUE;
        ELSIF v_match_count > 1 AND v_has_legacy THEN
            CONTINUE;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM supplier_stations st WHERE st.user_id = v_rec.user_id) THEN
            IF COALESCE(v_rec.marker_status, '') <> 'verified_deleted' THEN
                v_unresolved := ARRAY_APPEND(v_unresolved, v_rec.user_id);
            END IF;
        ELSIF NOT (
            v_rec.marker_status = 'completed'
            AND EXISTS (
                SELECT 1 FROM supplier_stations st
                WHERE st.user_id = v_rec.user_id AND st.updated_at > v_rec.updated_at
            )
        ) THEN
            v_conflicts := ARRAY_APPEND(v_conflicts, v_rec.user_id);
        END IF;
    END LOOP;

    IF v_ambiguous IS NOT NULL OR v_unresolved IS NOT NULL OR v_conflicts IS NOT NULL OR v_unpreserved_coords IS NOT NULL THEN
        RAISE EXCEPTION 'Aborting Phase 2 drop: unresolved=%, ambiguous=%, conflicts=%, unpreserved_coords=%',
            v_unresolved, v_ambiguous, v_conflicts, v_unpreserved_coords;
    END IF;

    SELECT 'ALTER TABLE suppliers ' || STRING_AGG(format('DROP COLUMN IF EXISTS %I', c), ', ')
    INTO v_drop_sql
    FROM UNNEST(v_present_cols) AS c;

    EXECUTE v_drop_sql;
    RAISE NOTICE 'Phase 2 completed: dropped legacy columns from suppliers: %', v_present_cols;
END $$;
