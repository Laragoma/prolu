from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.admin import router as admin_router
from app.api.routes.auth import router as auth_router
from app.api.routes.documents import router as documents_router
from app.api.routes.ev_users import router as ev_users_router
from app.api.routes.health import router as health_router
from app.api.routes.stations import router as stations_router
from app.api.routes.supplier import router as supplier_router
from app.api.routes.suppliers import router as suppliers_router
from app.core.config import settings
from app.features import bookings, extras, notifications, saved_stations, shop, trips
from app.db import Base, engine

Base.metadata.create_all(engine)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(documents_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")
app.include_router(ev_users_router, prefix="/api/v1")
app.include_router(suppliers_router, prefix="/api/v1")
app.include_router(supplier_router, prefix="/api/v1")
app.include_router(stations_router, prefix="/api/v1")
app.include_router(bookings.supplier_router, prefix="/api/v1")

for feature in (bookings, notifications, saved_stations, trips, shop, extras):
    app.include_router(feature.router, prefix="/api/v1")
