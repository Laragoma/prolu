-- 008_create_user_sessions.sql
-- Additive, idempotent migration to create user_sessions for multi-device session tracking and revocation.
-- Never stores raw JWT access tokens; binds tokens via unique session_id.

CREATE TABLE IF NOT EXISTS user_sessions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    installation_id VARCHAR(64) NOT NULL,
    device_name VARCHAR(120) NOT NULL,
    device_platform VARCHAR(32) NOT NULL,
    os_version VARCHAR(64),
    app_version VARCHAR(32),
    created_at DOUBLE PRECISION NOT NULL,
    last_active_at DOUBLE PRECISION NOT NULL,
    expires_at DOUBLE PRECISION NOT NULL,
    revoked_at DOUBLE PRECISION
);

CREATE INDEX IF NOT EXISTS ix_user_sessions_user_id
    ON user_sessions (user_id);

CREATE INDEX IF NOT EXISTS ix_user_sessions_user_active
    ON user_sessions (user_id, revoked_at, expires_at);

CREATE UNIQUE INDEX IF NOT EXISTS ix_user_sessions_active_install
    ON user_sessions (user_id, installation_id)
    WHERE revoked_at IS NULL;
