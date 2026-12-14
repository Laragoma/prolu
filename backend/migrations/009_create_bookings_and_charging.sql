-- Bookings, charging sessions and EV notifications. Safe to run again.
BEGIN;

CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    booking_reference VARCHAR(32) NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    station_id VARCHAR(64),
    station_name VARCHAR(150) NOT NULL,
    station_address TEXT NOT NULL,
    station_rating VARCHAR(16),
    station_distance VARCHAR(32),
    booking_date VARCHAR(32) NOT NULL,
    time_slot VARCHAR(64) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    connector_type VARCHAR(32) NOT NULL,
    power VARCHAR(32) NOT NULL,
    amount_paise INTEGER NOT NULL,
    fee_paise INTEGER NOT NULL,
    total_paise INTEGER NOT NULL,
    payment_method VARCHAR(16) NOT NULL,
    payment_status VARCHAR(32) NOT NULL DEFAULT 'development_simulated',
    payment_provider VARCHAR(32) NOT NULL DEFAULT 'development',
    booking_status VARCHAR(20) NOT NULL DEFAULT 'confirmed',
    created_at DOUBLE PRECISION NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS ix_bookings_booking_reference ON bookings (booking_reference);
CREATE INDEX IF NOT EXISTS ix_bookings_user_id ON bookings (user_id);

CREATE TABLE IF NOT EXISTS charging_sessions (
    id SERIAL PRIMARY KEY,
    booking_id INTEGER NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    power_kw DOUBLE PRECISION NOT NULL,
    price_per_unit DOUBLE PRECISION NOT NULL,
    started_at DOUBLE PRECISION NOT NULL,
    ended_at DOUBLE PRECISION,
    energy_kwh DOUBLE PRECISION,
    cost_paise INTEGER,
    status VARCHAR(16) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_charging_sessions_user_id ON charging_sessions (user_id);

CREATE TABLE IF NOT EXISTS ev_notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    category VARCHAR(20) NOT NULL,
    is_read BOOLEAN NOT NULL,
    created_at DOUBLE PRECISION NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_ev_notifications_user_id ON ev_notifications (user_id);

COMMIT;
