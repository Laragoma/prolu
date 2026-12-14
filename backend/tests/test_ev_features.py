"""EV user features: bookings, charging, notifications and more. Local SQLite only."""

from __future__ import annotations

import os
from pathlib import Path
import socket
import sys
import tempfile
import threading
import time
import unittest
import json
import urllib.error
import urllib.request
from datetime import timedelta

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Set BEFORE importing app modules so the database in .env is never touched.
_TEMP_DIR = tempfile.TemporaryDirectory()
if "app.db" not in sys.modules:
    os.environ["DATABASE_URL"] = f"sqlite:///{(Path(_TEMP_DIR.name) / 'ev.db').as_posix()}"
    os.environ["ENVIRONMENT"] = "development"
    os.environ["SECRET_KEY"] = "isolated-test-secret-key-at-least-32-chars"

from fastapi import FastAPI  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402
import uvicorn  # noqa: E402

from app.core.security import create_token  # noqa: E402
from app.db import Base, ChargingStation, Supplier, User, UserSession, engine  # noqa: E402
from app.features import bookings, extras, notifications, saved_stations, shop, trips  # noqa: E402
from app.features.common import now_ist  # noqa: E402

if engine.url.get_backend_name() != "sqlite":
    raise RuntimeError("These tests only run on SQLite.")

FEATURES = [notifications, bookings, saved_stations, trips, shop, extras]


class EvFeatureCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app = FastAPI()
        for module in FEATURES:
            app.include_router(module.router, prefix="/api/v1")
        app.include_router(bookings.supplier_router, prefix="/api/v1")
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        Path(engine.url.database).parent.mkdir(parents=True, exist_ok=True)  # another test module may remove it
        cls.base = f"http://127.0.0.1:{port}/api/v1"
        cls.server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error"))
        threading.Thread(target=cls.server.run, daemon=True).start()
        deadline = time.time() + 10
        while not cls.server.started and time.time() < deadline:
            time.sleep(0.02)

    @classmethod
    def tearDownClass(cls):
        cls.server.should_exit = True

    def setUp(self):
        Base.metadata.drop_all(engine)
        Base.metadata.create_all(engine)
        self.token = self.make_user(1, "EV User")
        self.other = self.make_user(2, "EV User")
        self.supplier_token = self.make_user(3, "Supplier")
        with Session(engine) as db:
            db.add(Supplier(user_id=3, approval_status="verified"))
            db.add(ChargingStation(id=1, user_id=3, name="Hub", location="Gachibowli", contact="9000000000",
                                   charger_type="AC", capacity_kw=10, total_chargers=1,
                                   available_chargers=1, price_per_unit=20, status="Active"))
            db.commit()

    def make_user(self, user_id: int, account_type: str) -> str:
        with Session(engine) as db:
            db.add(User(id=user_id, account_type=account_type, name=f"User {user_id}",
                        email=f"u{user_id}@example.test", mobile=f"900000000{user_id}",
                        password_hash="x", verified_contact_type="email"))
            db.add(UserSession(session_id=f"s{user_id}", user_id=user_id, installation_id=f"i{user_id}",
                               device_name="test", device_platform="test", created_at=time.time(),
                               last_active_at=time.time(), expires_at=time.time() + 3600))
            db.commit()
        return create_token(str(user_id), "access", 60, extra_claims={"sid": f"s{user_id}"})

    def call(self, method: str, path: str, body=None, token: str | None = "default", expect: int = 200):
        token = self.token if token == "default" else token
        request = urllib.request.Request(
            self.base + path, method=method,
            data=None if body is None else json.dumps(body).encode(),
            headers={"Content-Type": "application/json",
                     **({"Authorization": f"Bearer {token}"} if token else {})},
        )
        try:
            with urllib.request.urlopen(request, timeout=10) as response:
                status, payload = response.status, response.read()
        except urllib.error.HTTPError as error:
            status, payload = error.code, error.read()
        self.assertEqual(status, expect, payload)
        return json.loads(payload)

    def slot(self, **changes):
        tomorrow = f"{now_ist() + timedelta(days=1):%Y-%m-%d}"
        return {"stationId": 1, "date": tomorrow, "startTime": "10:00", "durationMinutes": 60,
                "connectorType": "Type 2", **changes}


class BookingTests(EvFeatureCase):
    def test_booking_price_capacity_and_ownership(self):
        made = self.call("POST", "/ev-users/bookings", self.slot(), expect=201)
        self.assertEqual((made["chargingAmount"], made["totalAmount"]), (200.0, 210.0))
        self.assertEqual((made["time"], made["paymentStatus"]), ("10:00 - 11:00", "pending"))
        self.call("POST", "/ev-users/bookings", self.slot(startTime="10:30"), token=self.other, expect=409)
        self.call("POST", "/ev-users/bookings", self.slot(startTime="11:00"), token=self.other, expect=201)
        self.call("GET", f"/ev-users/bookings/{made['id']}", token=self.other, expect=404)
        self.call("GET", "/ev-users/bookings", token=None, expect=401)
        self.call("GET", "/ev-users/bookings", token=self.supplier_token, expect=403)
        self.call("POST", f"/ev-users/bookings/{made['id']}/cancel")
        self.call("POST", f"/ev-users/bookings/{made['id']}/cancel", expect=409)
        self.call("POST", "/ev-users/bookings", self.slot(), token=self.other, expect=201)  # cancelled slot is free again
        self.assertEqual(len(self.call("GET", "/ev-users/bookings")["bookings"]), 1)

    def test_supplier_sees_only_own_station_bookings(self):
        self.call("POST", "/ev-users/bookings", self.slot(), expect=201)
        mine = self.call("GET", "/suppliers/me/bookings", token=self.supplier_token)["bookings"]
        self.assertEqual([(b["customerName"], b["stationName"], b["amount"]) for b in mine], [("User 1", "Hub", 200.0)])
        rival = self.make_user(4, "Supplier")
        with Session(engine) as db:
            db.add(Supplier(user_id=4, approval_status="verified"))
            db.commit()
        self.assertEqual(self.call("GET", "/suppliers/me/bookings", token=rival)["bookings"], [])
        self.call("GET", "/suppliers/me/bookings", expect=403)

    def test_free_slots(self):
        day = self.slot()["date"]
        self.call("POST", "/ev-users/bookings", self.slot(), expect=201)
        got = self.call("GET", f"/ev-users/stations/1/slots?date={day}", token=self.other)
        free = {s["time"]: s["free"] for s in got["slots"]}
        self.assertEqual((got["total"], len(free)), (1, 48))
        self.assertEqual([free[x] for x in ("09:30", "10:00", "10:30", "11:00")], [1, 0, 0, 1])
        old = self.call("GET", "/ev-users/stations/1/slots?date=2020-01-01")
        self.assertTrue(all(s["past"] and s["free"] == 0 for s in old["slots"]))

    def test_past_and_midnight_slots_are_rejected(self):
        self.call("POST", "/ev-users/bookings", self.slot(date="2020-01-01"), expect=422)
        self.call("POST", "/ev-users/bookings", self.slot(startTime="23:30"), expect=422)

    def test_charging_session_and_notifications(self):
        made = self.call("POST", "/ev-users/bookings", self.slot(), expect=201)
        self.call("POST", "/ev-users/charging-sessions", {"bookingId": made["id"]}, expect=409)  # tomorrow
        with Session(engine) as db:
            db.get(bookings.Booking, made["id"]).booking_date = f"{now_ist():%Y-%m-%d}"
            db.commit()
        started = self.call("POST", "/ev-users/charging-sessions", {"bookingId": made["id"]}, expect=201)
        # a charger in use is not free (moved to tomorrow so the slot is not in the past)
        day = self.slot()["date"]
        with Session(engine) as db:
            db.get(bookings.Booking, made["id"]).booking_date = day
            db.commit()
        slots = self.call("GET", f"/ev-users/stations/1/slots?date={day}")["slots"]
        self.assertEqual({x["time"]: x["free"] for x in slots}["10:00"], 0)
        self.call("POST", "/ev-users/bookings", self.slot(), token=self.other, expect=409)
        with Session(engine) as db:
            db.get(bookings.ChargingSession, started["id"]).started_at -= 1800
            db.commit()
        done = self.call("POST", f"/ev-users/charging-sessions/{started['id']}/stop")
        self.assertAlmostEqual(done["energyKwh"], 5.0, places=1)
        self.assertAlmostEqual(done["cost"], 100.0, delta=1)
        self.call("POST", f"/ev-users/charging-sessions/{started['id']}/stop", expect=409)
        inbox = self.call("GET", "/ev-users/notifications")
        self.assertEqual(inbox["unread"], 2)
        first = inbox["notifications"][0]["id"]
        self.call("PATCH", f"/ev-users/notifications/{first}/read", token=self.other, expect=404)
        self.call("POST", "/ev-users/notifications/read-all")
        self.assertEqual(self.call("GET", "/ev-users/notifications")["unread"], 0)


class OtherFeatureTests(EvFeatureCase):
    def test_saved_stations(self):
        self.call("PUT", "/ev-users/saved-stations/1")
        self.call("PUT", "/ev-users/saved-stations/1")
        self.call("PUT", "/ev-users/saved-stations/99", expect=404)
        self.assertEqual(len(self.call("GET", "/ev-users/saved-stations")["stations"]), 1)
        self.assertEqual(self.call("GET", "/ev-users/saved-stations", token=self.other)["stations"], [])
        self.call("DELETE", "/ev-users/saved-stations/1")
        self.assertEqual(self.call("GET", "/ev-users/saved-stations")["stations"], [])

    def test_trips(self):
        body = {"from": "Hyderabad", "to": "Warangal", "date": "2026-11-14", "distance": 145}
        trip = self.call("POST", "/ev-users/trips", body, expect=201)
        self.assertEqual((trip["from"], trip["status"]), ("Hyderabad", "Completed"))
        self.call("PUT", f"/ev-users/trips/{trip['id']}", {**body, "distance": 150}, token=self.other, expect=404)
        self.assertEqual(self.call("PUT", f"/ev-users/trips/{trip['id']}", {**body, "distance": 150})["distance"], 150)
        self.call("POST", "/ev-users/trips", {**body, "date": "14-11-2026"}, expect=422)
        self.call("DELETE", f"/ev-users/trips/{trip['id']}")
        self.assertEqual(self.call("GET", "/ev-users/trips")["trips"], [])

    def test_cart_and_order(self):
        with Session(engine) as db:
            for pid, available in (("Home1", True), ("Home2", False)):
                db.add(shop.Product(id=pid, name=pid, category="Household Charge Points", model=pid,
                                    power="7.4kW", price_paise=3599900, original_price_paise=5000000,
                                    available=available))
            db.commit()
        address = {"customerName": "Asha", "phone": "9000000001", "address": "1 Main Road",
                   "city": "Hyderabad", "pincode": "500032"}
        self.call("POST", "/ev-users/orders", address, expect=409)
        self.call("PUT", "/ev-users/cart", {"productId": "Home2", "quantity": 1}, expect=409)
        cart = self.call("PUT", "/ev-users/cart", {"productId": "Home1", "quantity": 2})
        self.assertEqual(cart["total"], 71998.0)
        order = self.call("POST", "/ev-users/orders", address, expect=201)
        self.assertEqual((order["total"], order["paymentStatus"]), (71998.0, "pending"))
        self.assertEqual(self.call("GET", "/ev-users/cart")["items"], [])
        self.call("GET", f"/ev-users/orders/{order['id']}", token=self.other, expect=404)
        self.assertEqual(self.call("POST", f"/ev-users/orders/{order['id']}/cancel")["status"], "Cancelled")
        self.call("POST", f"/ev-users/orders/{order['id']}/cancel", expect=409)

    def test_referral_premium_and_support(self):
        code = self.call("GET", "/ev-users/referral")["code"]
        self.call("POST", "/ev-users/referral/apply", {"code": code}, expect=409)
        self.call("POST", "/ev-users/referral/apply", {"code": code}, token=self.other)
        self.call("POST", "/ev-users/referral/apply", {"code": code}, token=self.other, expect=409)
        self.assertEqual(self.call("GET", "/ev-users/referral")["referred"], 1)
        self.assertFalse(self.call("GET", "/ev-users/premium")["isPremium"])
        self.call("POST", "/ev-users/support-tickets",
                  {"title": "Charger", "description": "The charger did not start."}, expect=201)
        self.assertEqual(self.call("GET", "/ev-users/support-tickets", token=self.other)["tickets"], [])
        self.assertEqual(self.call("GET", "/offers", token=None)["offers"], [])


if __name__ == "__main__":
    unittest.main()
