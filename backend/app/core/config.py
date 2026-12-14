from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import make_url


def get_database_host(database_url: str) -> str:
    """Extract the normalized database hostname from a SQLAlchemy URL."""
    try:
        parsed = make_url(database_url)
    except Exception:
        return ""
    return (parsed.host or "").strip().lower()


def is_isolated_dev_database(database_url: str) -> bool:
    """Return True only for local SQLite or loopback PostgreSQL databases."""
    try:
        parsed = make_url(database_url)
    except Exception:
        return False

    if parsed.drivername.startswith("sqlite"):
        return True

    host = (parsed.host or "").lower()
    if "rds.amazonaws.com" in host:
        return False
    return host in {"localhost", "127.0.0.1", "::1"}


def is_approved_aws_dev_database(database_url: str, approved_host: str) -> bool:
    """Return True only when database_url host exactly matches the configured dev host."""
    expected = approved_host.strip().lower()
    if not expected or "*" in expected:
        return False
    actual = get_database_host(database_url)
    return bool(actual) and actual == expected


class Settings(BaseSettings):
    app_name: str = "EV Charging API"
    environment: str = "development"
    cors_origins: str = (
        "http://localhost:8081,"
        "http://127.0.0.1:8081,"
        "http://localhost:5173,"
        "http://127.0.0.1:5173"
    )

    database_url: str = "sqlite:///./app.db"
    secret_key: str = ""
    admin_email: str = ""
    admin_password: str = ""
    bank_encryption_key: str = ""
    bank_hmac_key: str = ""
    store_raw_otp: bool = False
    raw_otp_dev_db_approved: bool = False
    allow_raw_otp_aws_dev_db: bool = False
    raw_otp_approved_db_host: str = ""
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_from_number: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def can_store_raw_otp(self) -> bool:
        """Allow raw OTP storage only in development with explicit approval for an isolated or approved dev DB."""
        if self.environment.lower() != "development":
            return False
        if not (self.store_raw_otp and self.raw_otp_dev_db_approved):
            return False
        if is_isolated_dev_database(self.database_url):
            return True
        return self.allow_raw_otp_aws_dev_db and is_approved_aws_dev_database(
            self.database_url, self.raw_otp_approved_db_host
        )


settings = Settings()
