
-- 1. Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Create EV Stations Table
CREATE TABLE IF NOT EXISTS ev_stations (
    id SERIAL PRIMARY KEY,
    supplier_id INTEGER NULL,
    station_name VARCHAR(255) NOT NULL,
    owner_name VARCHAR(255),
    contact_phone VARCHAR(30),
    address TEXT,
    city VARCHAR(120),
    state VARCHAR(120),
    pincode VARCHAR(20),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    location GEOGRAPHY(Point, 4326),
    charger_type VARCHAR(100) DEFAULT 'CCS2 / Type 2',
    power_kw NUMERIC(10, 2) DEFAULT 30.0,
    price_per_kwh NUMERIC(10, 2) DEFAULT 15.0,
    total_slots INTEGER DEFAULT 4,
    available_slots INTEGER DEFAULT 4,
    source VARCHAR(50) DEFAULT 'excel_import',
    status VARCHAR(30) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Spatial GIST Index
CREATE INDEX IF NOT EXISTS idx_ev_stations_location_gist
ON ev_stations USING GIST (location);

CREATE INDEX IF NOT EXISTS idx_ev_stations_status
ON ev_stations (status);

-- 4. Create Geography Update Function
CREATE OR REPLACE FUNCTION update_ev_station_geography()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
        NEW.location :=
            ST_SetSRID(
                ST_MakePoint(NEW.longitude, NEW.latitude),
                4326
            )::geography;
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 5. Create Trigger
DROP TRIGGER IF EXISTS trg_ev_stations_set_geog
ON ev_stations;

CREATE TRIGGER trg_ev_stations_set_geog
BEFORE INSERT OR UPDATE OF latitude, longitude
ON ev_stations
FOR EACH ROW
EXECUTE FUNCTION update_ev_station_geography();
