"""Authentication and role authorization dependencies."""

import time

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.security import read_token_payload
from app.db import User, UserSession, get_session, is_account_deleted

bearer_scheme = HTTPBearer(auto_error=False)
_LAST_ACTIVE_TOUCH_INTERVAL_SECONDS = 60.0


def extract_bearer_token(authorization: str) -> str:
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return token.strip()


def authenticate_access_token(token: str, session: Session) -> tuple[User, UserSession]:
    """Validate an access JWT and verify an active, non-revoked server-side session."""
    payload = read_token_payload(token, "access")
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        user_id = int(payload["sub"])
    except (TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token subject.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    session_id = payload.get("sid")
    if not isinstance(session_id, str) or not session_id.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = session.get(User, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated user no longer exists.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if is_account_deleted(session, user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deleted by an administrator.",
        )

    now = time.time()
    user_session = session.scalar(
        select(UserSession).where(
            UserSession.session_id == session_id,
            UserSession.user_id == user.id,
        )
    )
    if (
        user_session is None
        or user_session.revoked_at is not None
        or user_session.expires_at <= now
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or logged out. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if now - user_session.last_active_at >= _LAST_ACTIVE_TOUCH_INTERVAL_SECONDS:
        session.execute(
            update(UserSession)
            .where(UserSession.id == user_session.id, UserSession.revoked_at.is_(None))
            .values(last_active_at=now)
        )
        session.commit()
        user_session.last_active_at = now

    return user, user_session


def get_current_auth_session(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    session: Session = Depends(get_session),
) -> tuple[User, UserSession]:
    """Authenticate an access JWT and return (User, UserSession)."""
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return authenticate_access_token(credentials.credentials, session)


def get_current_user(
    auth_ctx: tuple[User, UserSession] = Depends(get_current_auth_session),
) -> User:
    """Authenticate an access JWT and return the corresponding User row."""
    return auth_ctx[0]


def require_supplier(current_user: User = Depends(get_current_user)) -> User:
    """Ensure the authenticated user has a Supplier account."""
    if current_user.account_type != "Supplier":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Supplier accounts can access this resource.",
        )
    return current_user


def require_ev_user(current_user: User = Depends(get_current_user)) -> User:
    """Ensure the authenticated user has an EV User account."""
    if current_user.account_type != "EV User":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only EV User accounts can access this resource.",
        )
    return current_user


def require_ev_user_session(
    auth_ctx: tuple[User, UserSession] = Depends(get_current_auth_session),
) -> tuple[User, UserSession]:
    """Ensure the authenticated user has an EV User account and return (User, UserSession)."""
    user, user_session = auth_ctx
    if user.account_type != "EV User":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only EV User accounts can access this resource.",
        )
    return user, user_session
