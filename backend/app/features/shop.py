"""Charger shop: products, cart and orders. Payment is not handled yet."""

import time

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import JSON, Boolean, Float, ForeignKey, Integer, String, Text, delete, select
from sqlalchemy.orm import Mapped, Session, mapped_column

from app.api.deps import require_ev_user
from app.db import Base, User, get_session
from app.features.common import owned, reference
from app.features.notifications import notify

router = APIRouter(tags=["Shop"])


class Product(Base):
    __tablename__ = "shop_products"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)  # same ids as the app's catalogue
    name: Mapped[str] = mapped_column(String(150))
    category: Mapped[str] = mapped_column(String(64))
    model: Mapped[str] = mapped_column(String(64))
    power: Mapped[str] = mapped_column(String(16))
    price_paise: Mapped[int] = mapped_column(Integer)
    original_price_paise: Mapped[int] = mapped_column(Integer)
    available: Mapped[bool] = mapped_column(Boolean, default=True)
    details: Mapped[dict] = mapped_column(JSON, default=dict)  # delivery, specs, offers, FAQs


class CartItem(Base):
    __tablename__ = "ev_cart_items"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    product_id: Mapped[str] = mapped_column(
        ForeignKey("shop_products.id", ondelete="CASCADE"), primary_key=True
    )
    color: Mapped[str] = mapped_column(String(64), primary_key=True, default="")
    quantity: Mapped[int] = mapped_column(Integer)


class Order(Base):
    __tablename__ = "ev_orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    order_reference: Mapped[str] = mapped_column(String(32), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    status: Mapped[str] = mapped_column(String(16), default="Placed")  # Placed ... Delivered, Cancelled
    customer_name: Mapped[str] = mapped_column(String(100))
    phone: Mapped[str] = mapped_column(String(16))
    address: Mapped[str] = mapped_column(Text)
    city: Mapped[str] = mapped_column(String(100))
    pincode: Mapped[str] = mapped_column(String(6))
    total_paise: Mapped[int] = mapped_column(Integer)
    payment_status: Mapped[str] = mapped_column(String(16), default="pending")
    created_at: Mapped[float] = mapped_column(Float, default=time.time)


class OrderItem(Base):
    __tablename__ = "ev_order_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("ev_orders.id", ondelete="CASCADE"), index=True)
    product_id: Mapped[str] = mapped_column(String(32))
    product_name: Mapped[str] = mapped_column(String(150))  # copied, so old orders never change
    price_paise: Mapped[int] = mapped_column(Integer)
    quantity: Mapped[int] = mapped_column(Integer)
    color: Mapped[str] = mapped_column(String(64))


class CartRequest(BaseModel):
    productId: str = Field(max_length=32)
    quantity: int = Field(ge=0, le=20)  # 0 removes the item
    color: str = Field(default="", max_length=64)


class OrderRequest(BaseModel):
    customerName: str = Field(min_length=2, max_length=100)
    phone: str = Field(pattern=r"^\+?\d{10,15}$")
    address: str = Field(min_length=5, max_length=500)
    city: str = Field(min_length=2, max_length=100)
    pincode: str = Field(pattern=r"^\d{6}$")


def product_out(p: Product) -> dict:
    return {**(p.details or {}), "id": p.id, "name": p.name, "category": p.category, "model": p.model,
            "power": p.power, "price": p.price_paise / 100,
            "originalPrice": p.original_price_paise / 100, "availability": p.available}


def cart_out(session: Session, user_id: int) -> dict:
    rows = session.execute(
        select(CartItem, Product).join(Product, Product.id == CartItem.product_id)
        .where(CartItem.user_id == user_id).order_by(CartItem.product_id)
    ).all()
    items = [{"productId": p.id, "name": p.name, "price": p.price_paise / 100, "quantity": i.quantity,
              "color": i.color, "available": p.available} for i, p in rows]
    return {"items": items, "total": sum(p.price_paise * i.quantity for i, p in rows) / 100}


def order_out(session: Session, o: Order) -> dict:
    items = session.scalars(select(OrderItem).where(OrderItem.order_id == o.id).order_by(OrderItem.id))
    return {
        "id": o.id, "orderId": o.order_reference, "status": o.status, "customerName": o.customer_name,
        "phone": o.phone, "address": o.address, "city": o.city, "pincode": o.pincode,
        "total": o.total_paise / 100, "paymentStatus": o.payment_status, "createdAt": o.created_at,
        "items": [{"productId": i.product_id, "productName": i.product_name,
                   "price": i.price_paise / 100, "quantity": i.quantity, "color": i.color} for i in items],
    }


@router.get("/shop/products")
def list_products(category: str | None = None, session: Session = Depends(get_session)):
    query = select(Product).order_by(Product.id)
    if category:
        query = query.where(Product.category == category)
    return {"products": [product_out(p) for p in session.scalars(query)]}


@router.get("/shop/products/{product_id}")
def get_product(product_id: str, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if product is None:
        raise HTTPException(404, "Product not found.")
    return product_out(product)


@router.get("/ev-users/cart")
def get_cart(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    return cart_out(session, user.id)


@router.put("/ev-users/cart")
def set_cart_item(
    body: CartRequest, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    row = session.get(CartItem, (user.id, body.productId, body.color))
    if body.quantity == 0:
        if row:
            session.delete(row)
    else:
        product = session.get(Product, body.productId)
        if product is None:
            raise HTTPException(404, "Product not found.")
        if not product.available:
            raise HTTPException(409, "This product is not available.")
        if row:
            row.quantity = body.quantity
        else:
            session.add(CartItem(user_id=user.id, product_id=body.productId,
                                 color=body.color, quantity=body.quantity))
    session.commit()
    return cart_out(session, user.id)


@router.post("/ev-users/orders", status_code=201)
def place_order(
    body: OrderRequest, user: User = Depends(require_ev_user), session: Session = Depends(get_session)
):
    """Turn the cart into an order. Prices come from the database, never from the app."""
    rows = session.execute(
        select(CartItem, Product).join(Product, Product.id == CartItem.product_id)
        .where(CartItem.user_id == user.id).with_for_update(of=CartItem)
    ).all()
    if not rows:
        raise HTTPException(409, "Your cart is empty.")
    if any(not p.available for _, p in rows):
        raise HTTPException(409, "An item in your cart is no longer available.")
    order = Order(
        order_reference=reference("EVO"), user_id=user.id, customer_name=body.customerName,
        phone=body.phone, address=body.address, city=body.city, pincode=body.pincode,
        total_paise=sum(p.price_paise * i.quantity for i, p in rows),
    )
    session.add(order)
    session.flush()
    session.add_all(OrderItem(order_id=order.id, product_id=p.id, product_name=p.name,
                              price_paise=p.price_paise, quantity=i.quantity, color=i.color)
                    for i, p in rows)
    session.execute(delete(CartItem).where(CartItem.user_id == user.id))
    notify(session, user.id, "Orders", "Order placed", f"Order {order.order_reference} was placed.")
    session.commit()
    session.refresh(order)
    return order_out(session, order)


@router.get("/ev-users/orders")
def list_orders(user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    rows = list(session.scalars(select(Order).where(Order.user_id == user.id).order_by(Order.id.desc())))
    return {"orders": [order_out(session, o) for o in rows]}


@router.get("/ev-users/orders/{order_id}")
def get_order(order_id: int, user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    return order_out(session, owned(session, Order, order_id, user.id, "Order"))


@router.post("/ev-users/orders/{order_id}/cancel")
def cancel_order(order_id: int, user: User = Depends(require_ev_user), session: Session = Depends(get_session)):
    order = owned(session, Order, order_id, user.id, "Order")
    if order.status not in ("Placed", "Processing"):
        raise HTTPException(409, "This order can no longer be cancelled.")
    order.status = "Cancelled"
    notify(session, user.id, "Orders", "Order cancelled", f"Order {order.order_reference} was cancelled.")
    session.commit()
    return order_out(session, order)
