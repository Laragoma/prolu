-- Station reviews left by EV users; the station's supplier can reply once.
-- Safe and repeatable: only creates the table and indexes if missing.

BEGIN;

CREATE TABLE IF NOT EXISTS station_reviews (
    id SERIAL PRIMARY KEY,
    station_id INTEGER NOT NULL REFERENCES charging_stations(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NULL,
    supplier_reply TEXT NULL,
    replied_at DOUBLE PRECISION NULL,
    created_at DOUBLE PRECISION NOT NULL,
    CONSTRAINT uq_station_reviews_station_user UNIQUE (station_id, user_id)
);

CREATE INDEX IF NOT EXISTS ix_station_reviews_station_id ON station_reviews (station_id);
CREATE INDEX IF NOT EXISTS ix_station_reviews_user_id ON station_reviews (user_id);

COMMIT;
