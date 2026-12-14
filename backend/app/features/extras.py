"""Offers, premium status, referrals, FAQs and support tickets."""

import secrets
import time

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import Boolean, Float, ForeignKey, Integer, String, Text, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Mapped, Session, mapped_column

from app.api.deps import require_ev_user
from app.db import Base, User, get_session
from app.features.common import reference

router = APIRouter(tags=["EV extras"])


class Offer(Base):
    __tablename__ = "ev_offers"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    category: Mapped[str] = mapped_column(String(32))
    eyebrow: Mapped[str] = mapped_column(String(64))
    title: Mapped[str] = mapped_column(String(150))
    description: Mapped[str] = mapped_column(Text)
    benefit: Mapped[str] = mapped_column(String(64))
    code: Mapped[str] = mapped_column(String(32))
    validity: Mapped[str] = mapped_column(Text)
    eligibility: Mapped[str] = mapped_column(Text)
    accent: Mapped[str] = mapped_column(String(16))
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class PremiumMembership(Base):
    """Written only once payments exist; until then everyone reads as not premium."""

    __tablename__ = "ev_premium_memberships"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    plan: Mapped[str] = mapped_column(String(32))
    expires_at: Mapped[float] = mapped_column(Float)


class ReferralCode(Base):
    __tablename__ = "ev_referral_codes"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    code: Mapped[str] = mapped_column(String(16), unique=True)


class Referral(Base):
    __tablename__ = "ev_referrals"

    referred_user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )  # a user can be referred only once
    referrer_user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


class Faq(Base):
    __tablename__ = "support_faqs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    category: Mapped[str] = mapped_column(String(32))
    question: Mapped[str] = mapped_column(Text)
    answer: Mapped[str] = mapped_column(Text)


class SupportTicket(Base):
    __tablename__ = "support_tickets"

    id: Mapped[int] = mapped_column(primary_key=True)
    ticket_reference: Mapped[str] = mapped_column(String(32), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(150))
    description: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(16), default="open")
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


class ApplyCode(BaseModel):
    code: str = Field(min_length=4, max_length=16)


class TicketRequest(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    description: str = Field(min_length=10, max_length=4000)


def ticket_out(t: SupportTicket) -> dict:
    return {"id": t.id, "ticketId": t.ticket_reference, "title": t.title,
            "description": t.description, "status": t.status, "createdAt": t.created_at}


@router.get("/offers")
def list_offers(category: str | None = None, session: Session = Depends(get_session)):
    query = select(Offer).where(Offer.active.is_(True)).order_by(Offer.id)
    if category:
        query = query.where(Offer.category == category)
    fields = ("id", "category", "eyebrow", "title", "description", "benefit", "code",
              "validity", "eligibility", "accent")
    return {"offers": [{f: getattr(o, f) for f in fields} for o in session.scalars(query)]}


@router.get("/ev-users/premium")
def premium_status(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    row = session.get(PremiumMembership, user.id)
    active = row is not None and row.expires_at > time.time()
    return {"isPremium": active, "plan": row.plan if active else None,
            "expiresAt": row.expires_at if active else None}


def referral_code(session: Session, user_id: int) -> str:
    row = session.get(ReferralCode, user_id)
    if row is None:
        row = ReferralCode(user_id=user_id, code=f"EV{secrets.token_hex(4).upper()}")
        session.add(row)
        session.commit()
    return row.code


@router.get("/ev-users/referral")
def my_referral(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    joined = session.scalar(
        select(func.count()).select_from(Referral).where(Referral.referrer_user_id == user.id)
    )
    return {"code": referral_code(session, user.id), "referred": joined}


# Records who referred whom. Rewards need the wallet, which does not exist yet.
@router.post("/ev-users/referral/apply")
def apply_referral(
    body: ApplyCode, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    owner = session.scalar(select(ReferralCode).where(ReferralCode.code == body.code.strip().upper()))
    if owner is None:
        raise HTTPException(404, "That referral code does not exist.")
    if owner.user_id == user.id:
        raise HTTPException(409, "You cannot use your own code.")
    session.add(Referral(referred_user_id=user.id, referrer_user_id=owner.user_id))
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(409, "You have already used a referral code.")
    return {"ok": True}


@router.get("/support/faqs")
def list_faqs(session: Session = Depends(get_session)):
    rows = session.scalars(select(Faq).order_by(Faq.id))
    return {"faqs": [{"id": f.id, "category": f.category, "question": f.question, "answer": f.answer}
                     for f in rows]}


@router.post("/ev-users/support-tickets", status_code=201)
def create_ticket(
    body: TicketRequest, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    ticket = SupportTicket(ticket_reference=reference("EVS"), user_id=user.id,
                           title=body.title, description=body.description)
    session.add(ticket)
    session.commit()
    session.refresh(ticket)
    return ticket_out(ticket)


@router.get("/ev-users/support-tickets")
def list_tickets(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    rows = session.scalars(
        select(SupportTicket).where(SupportTicket.user_id == user.id).order_by(SupportTicket.id.desc())
    )
    return {"tickets": [ticket_out(t) for t in rows]}
