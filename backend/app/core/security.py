import base64
import binascii
import hashlib
import hmac
import os
import secrets
import time
from typing import Any

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import jwt

from app.core import config
from app.core.config import settings

if not settings.secret_key and settings.environment != "development":
    raise RuntimeError("SECRET_KEY must be set outside development")

SECRET_KEY = settings.secret_key or secrets.token_urlsafe(48)
SCRYPT = {"n": 2**14, "r": 8, "p": 1}


class EncryptionConfigError(RuntimeError):
    """Raised when persistent bank encryption or HMAC keys are missing or invalid."""


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, **SCRYPT)
    return f"{salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    salt, digest = stored.split("$")
    candidate = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), **SCRYPT)
    return hmac.compare_digest(candidate.hex(), digest)


def hash_otp(contact: str, code: str) -> str:
    return hmac.new(SECRET_KEY.encode(), f"{contact}:{code}".encode(), hashlib.sha256).hexdigest()


def create_token(
    subject: str,
    purpose: str,
    minutes: int,
    extra_claims: dict[str, Any] | None = None,
) -> str:
    payload: dict[str, Any] = {
        "sub": subject,
        "purpose": purpose,
        "exp": int(time.time()) + minutes * 60,
    }
    if extra_claims:
        for key, value in extra_claims.items():
            if key not in {"sub", "purpose", "exp"} and value is not None:
                payload[key] = value
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


def read_token_payload(token: str, purpose: str) -> dict[str, Any] | None:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        return None
    if not isinstance(payload, dict):
        return None
    if payload.get("purpose") != purpose or not payload.get("sub"):
        return None
    return payload


def read_token(token: str, purpose: str) -> str | None:
    payload = read_token_payload(token, purpose)
    return str(payload["sub"]) if payload else None


def _decode_key_bytes(raw_key: str, key_name: str, exact_length: int | None = None) -> bytes:
    cleaned = raw_key.strip()
    if not cleaned:
        raise EncryptionConfigError(f"{key_name} is not configured.")

    if len(cleaned) == 64:
        try:
            decoded = bytes.fromhex(cleaned)
            if exact_length is None or len(decoded) == exact_length:
                return decoded
        except ValueError:
            pass

    for decoder in (base64.urlsafe_b64decode, base64.b64decode):
        try:
            padded = cleaned + "=" * (-len(cleaned) % 4)
            decoded = decoder(padded.encode("ascii"))
            if exact_length is None or len(decoded) == exact_length:
                return decoded
        except (ValueError, binascii.Error):
            continue

    if exact_length is None:
        return cleaned.encode("utf-8")
    raise EncryptionConfigError(f"{key_name} must decode to {exact_length} bytes (64 hex chars or base64).")


def _get_bank_keys() -> tuple[bytes, bytes]:
    enc_raw = config.settings.bank_encryption_key.strip()
    hmac_raw = config.settings.bank_hmac_key.strip()
    if not enc_raw or not hmac_raw:
        raise EncryptionConfigError(
            "Sensitive bank submission rejected: BANK_ENCRYPTION_KEY and BANK_HMAC_KEY must both be configured."
        )
    if enc_raw == hmac_raw:
        raise EncryptionConfigError(
            "Sensitive bank submission rejected: BANK_ENCRYPTION_KEY and BANK_HMAC_KEY must be separate keys."
        )
    enc_key = _decode_key_bytes(enc_raw, "BANK_ENCRYPTION_KEY", exact_length=32)
    hmac_key = _decode_key_bytes(hmac_raw, "BANK_HMAC_KEY", exact_length=None)
    if len(hmac_key) < 16:
        raise EncryptionConfigError("BANK_HMAC_KEY must be at least 16 bytes.")
    if enc_key == hmac_key:
        raise EncryptionConfigError("BANK_ENCRYPTION_KEY and BANK_HMAC_KEY must be separate keys.")
    return enc_key, hmac_key


def encrypt_bank_field(plaintext: str, user_id: int, field_name: str) -> str:
    """Encrypt sensitive bank data using AES-256-GCM bound to user_id and field_name."""
    enc_key, _ = _get_bank_keys()
    nonce = os.urandom(12)
    aad = f"supplier_bank:{user_id}:{field_name}".encode("utf-8")
    ciphertext = AESGCM(enc_key).encrypt(nonce, plaintext.encode("utf-8"), aad)
    return "v1:" + base64.urlsafe_b64encode(nonce + ciphertext).decode("ascii")


def decrypt_bank_field(token: str, user_id: int, field_name: str) -> str:
    """Decrypt and verify AES-256-GCM bank data bound to user_id and field_name."""
    if not token.startswith("v1:"):
        raise ValueError("Unsupported encrypted field format.")
    enc_key, _ = _get_bank_keys()
    raw = base64.urlsafe_b64decode(token[3:].encode("ascii"))
    if len(raw) <= 12:
        raise ValueError("Invalid encrypted field payload.")
    nonce, ciphertext = raw[:12], raw[12:]
    aad = f"supplier_bank:{user_id}:{field_name}".encode("utf-8")
    return AESGCM(enc_key).decrypt(nonce, ciphertext, aad).decode("utf-8")


def hmac_bank_field(value: str, field_name: str) -> str:
    """Compute keyed HMAC-SHA256 using the dedicated BANK_HMAC_KEY."""
    _, hmac_key = _get_bank_keys()
    return hmac.new(hmac_key, f"{field_name}:{value}".encode("utf-8"), hashlib.sha256).hexdigest()


def mask_account_number(account_number: str) -> str:
    last4 = account_number[-4:]
    return ("X" * max(0, len(account_number) - 4)) + last4


def mask_pan(pan_number: str) -> str:
    if len(pan_number) <= 4:
        return "X" * len(pan_number)
    return ("X" * (len(pan_number) - 4)) + pan_number[-4:]
