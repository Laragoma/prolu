-- 005_create_ev_user_saved_addresses.sql
-- Additive, idempotent migration to create ev_user_saved_addresses for EV User saved/delivery addresses.
-- Keeps registration permanent_address and current_address in ev_users separate and intact.

CREATE TABLE IF NOT EXISTS ev_user_saved_addresses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(16) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    pincode VARCHAR(6) NOT NULL,
    label VARCHAR(32),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DOUBLE PRECISION NOT NULL,
    updated_at DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_ev_user_saved_addresses_user_id
    ON ev_user_saved_addresses (user_id);

CREATE UNIQUE INDEX IF NOT EXISTS ix_ev_user_saved_addresses_single_default
    ON ev_user_saved_addresses (user_id)
    WHERE is_default IS TRUE;
