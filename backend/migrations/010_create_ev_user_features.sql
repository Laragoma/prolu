-- Saved stations, trips, shop, offers, premium, referrals and support. Safe to run again.

BEGIN;

CREATE TABLE IF NOT EXISTS ev_offers (
    id VARCHAR(32) NOT NULL, 
    category VARCHAR(32) NOT NULL, 
    eyebrow VARCHAR(64) NOT NULL, 
    title VARCHAR(150) NOT NULL, 
    description TEXT NOT NULL, 
    benefit VARCHAR(64) NOT NULL, 
    code VARCHAR(32) NOT NULL, 
    validity TEXT NOT NULL, 
    eligibility TEXT NOT NULL, 
    accent VARCHAR(16) NOT NULL, 
    active BOOLEAN NOT NULL, 
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS shop_products (
    id VARCHAR(32) NOT NULL, 
    name VARCHAR(150) NOT NULL, 
    category VARCHAR(64) NOT NULL, 
    model VARCHAR(64) NOT NULL, 
    power VARCHAR(16) NOT NULL, 
    price_paise INTEGER NOT NULL, 
    original_price_paise INTEGER NOT NULL, 
    available BOOLEAN NOT NULL, 
    details JSON NOT NULL, 
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS support_faqs (
    id SERIAL NOT NULL, 
    category VARCHAR(32) NOT NULL, 
    question TEXT NOT NULL, 
    answer TEXT NOT NULL, 
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS ev_cart_items (
    user_id INTEGER NOT NULL, 
    product_id VARCHAR(32) NOT NULL, 
    color VARCHAR(64) NOT NULL, 
    quantity INTEGER NOT NULL, 
    PRIMARY KEY (user_id, product_id, color), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(product_id) REFERENCES shop_products (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ev_orders (
    id SERIAL NOT NULL, 
    order_reference VARCHAR(32) NOT NULL, 
    user_id INTEGER NOT NULL, 
    status VARCHAR(16) NOT NULL, 
    customer_name VARCHAR(100) NOT NULL, 
    phone VARCHAR(16) NOT NULL, 
    address TEXT NOT NULL, 
    city VARCHAR(100) NOT NULL, 
    pincode VARCHAR(6) NOT NULL, 
    total_paise INTEGER NOT NULL, 
    payment_status VARCHAR(16) NOT NULL, 
    created_at FLOAT NOT NULL, 
    PRIMARY KEY (id), 
    UNIQUE (order_reference), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_ev_orders_user_id ON ev_orders (user_id);

CREATE TABLE IF NOT EXISTS ev_premium_memberships (
    user_id INTEGER NOT NULL, 
    plan VARCHAR(32) NOT NULL, 
    expires_at FLOAT NOT NULL, 
    PRIMARY KEY (user_id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ev_referral_codes (
    user_id INTEGER NOT NULL, 
    code VARCHAR(16) NOT NULL, 
    PRIMARY KEY (user_id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS ev_referrals (
    referred_user_id INTEGER NOT NULL, 
    referrer_user_id INTEGER NOT NULL, 
    created_at FLOAT NOT NULL, 
    PRIMARY KEY (referred_user_id), 
    FOREIGN KEY(referred_user_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(referrer_user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_ev_referrals_referrer_user_id ON ev_referrals (referrer_user_id);

CREATE TABLE IF NOT EXISTS ev_trips (
    id SERIAL NOT NULL, 
    user_id INTEGER NOT NULL, 
    origin VARCHAR(150) NOT NULL, 
    destination VARCHAR(150) NOT NULL, 
    trip_date VARCHAR(10) NOT NULL, 
    distance_km FLOAT NOT NULL, 
    cost FLOAT NOT NULL, 
    energy_kwh FLOAT NOT NULL, 
    status VARCHAR(16) NOT NULL, 
    vehicle VARCHAR(100) NOT NULL, 
    battery_start INTEGER NOT NULL, 
    battery_end INTEGER NOT NULL, 
    duration VARCHAR(32) NOT NULL, 
    created_at FLOAT NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_ev_trips_user_id ON ev_trips (user_id);

CREATE TABLE IF NOT EXISTS support_tickets (
    id SERIAL NOT NULL, 
    ticket_reference VARCHAR(32) NOT NULL, 
    user_id INTEGER NOT NULL, 
    title VARCHAR(150) NOT NULL, 
    description TEXT NOT NULL, 
    status VARCHAR(16) NOT NULL, 
    created_at FLOAT NOT NULL, 
    PRIMARY KEY (id), 
    UNIQUE (ticket_reference), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_support_tickets_user_id ON support_tickets (user_id);

CREATE TABLE IF NOT EXISTS ev_order_items (
    id SERIAL NOT NULL, 
    order_id INTEGER NOT NULL, 
    product_id VARCHAR(32) NOT NULL, 
    product_name VARCHAR(150) NOT NULL, 
    price_paise INTEGER NOT NULL, 
    quantity INTEGER NOT NULL, 
    color VARCHAR(64) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(order_id) REFERENCES ev_orders (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_ev_order_items_order_id ON ev_order_items (order_id);

CREATE TABLE IF NOT EXISTS ev_saved_stations (
    user_id INTEGER NOT NULL, 
    station_id INTEGER NOT NULL, 
    created_at FLOAT NOT NULL, 
    PRIMARY KEY (user_id, station_id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(station_id) REFERENCES charging_stations (id) ON DELETE CASCADE
);

COMMIT;
