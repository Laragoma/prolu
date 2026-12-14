"""Supplier document upload. Files are stored in the database."""

import re

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import read_token
from app.db import User, UserDocument, get_session, is_account_deleted

router = APIRouter(prefix="/suppliers", tags=["Supplier documents"])

MAX_BYTES = 10 * 1024 * 1024
KINDS = re.compile(r"aadhaar|station_license|profile_photo|pan_[1-9]")


def bearer(authorization: str, purpose: str) -> str:
    scheme, _, token = authorization.partition(" ")
    subject = read_token(token, purpose) if scheme.lower() == "bearer" else None
    if not subject:
        raise HTTPException(401, "Session expired. Please log in again.")
    return subject


def detect_type(data: bytes) -> str | None:
    """Trust the file's bytes, not the type the sender claims."""
    if data.startswith(b"%PDF"):
        return "application/pdf"
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


@router.post("/me/documents", status_code=201)
def upload_document(
    kind: str = Form(),
    file: UploadFile = File(),
    authorization: str = Header(""),
    session: Session = Depends(get_session),
):
    try:
        user_id = int(bearer(authorization, "upload"))
    except ValueError:
        raise HTTPException(401, "Session expired. Please log in again.")
    user = session.get(User, user_id)
    if not user or user.account_type != "Supplier":
        raise HTTPException(403, "Only suppliers can upload these documents.")
    if is_account_deleted(session, user.id):
        raise HTTPException(403, "This account has been deleted by an administrator.")
    if not KINDS.fullmatch(kind):
        raise HTTPException(422, "Unknown document type.")

    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Each file must be 10 MB or smaller.")
    content_type = detect_type(data)
    if not content_type:
        raise HTTPException(415, "Only PDF, JPG, PNG or WEBP files are allowed.")

    document = session.scalar(
        select(UserDocument).where(UserDocument.user_id == user.id, UserDocument.kind == kind)
    ) or UserDocument(user_id=user.id, kind=kind)
    document.filename = (file.filename or kind)[:200]
    document.content_type = content_type
    document.size_bytes = len(data)
    document.content = data
    session.add(document)
    session.commit()
    return {"id": document.id, "kind": kind}
