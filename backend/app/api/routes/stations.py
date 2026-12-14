import uuid
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import text

from app.services.hybrid_station_search import (
    EXTERNAL_STATION_CACHE,
    build_station_payload,
    connect_postgres,
    ensure_ev_stations_table,
    search_nearby_hybrid_stations,
)

router = APIRouter(prefix="/stations", tags=["stations"])

MAPPED_EV_STATIONS_SELECT = r"""
SELECT
    ROW_NUMBER() OVER (ORDER BY "Station ID")::integer AS id,
    NULL::integer AS supplier_id,
    COALESCE(NULLIF(TRIM("Area / Locality"), ''), NULLIF(TRIM("Station Operator"), ''), "Station ID") AS station_name,
    COALESCE(NULLIF(TRIM("Station Operator"), ''), 'EV Operator') AS owner_name,
    NULL::text AS contact_phone,
    COALESCE("Full Address", '') AS address,
    COALESCE(NULLIF(TRIM("City or Village"), ''), NULLIF(TRIM("District"), ''), '') AS city,
    COALESCE("State", '') AS state,
    NULL::text AS pincode,
    CASE
        WHEN TRIM("Latitude"::text) ~ '^-?[0-9]+(\.[0-9]+)?$'
        THEN TRIM("Latitude"::text)::double precision
        ELSE NULL
    END AS latitude,
    CASE
        WHEN TRIM("Longitude"::text) ~ '^-?[0-9]+(\.[0-9]+)?$'
        THEN TRIM("Longitude"::text)::double precision
        ELSE NULL
    END AS longitude,
    COALESCE(NULLIF(TRIM("Connector Types"), ''), NULLIF(TRIM("AC or DC"), ''), 'CCS2 / Type 2') AS charger_type,
    COALESCE(
        substring("Maximum Single-Port Power (kW)"::text FROM '[0-9]+(?:\.[0-9]+)?')::double precision,
        30.0
    ) AS power_kw,
    15.0::double precision AS price_per_kwh,
    COALESCE(
        substring("Total Ports / Guns"::text FROM '[0-9]+')::integer,
        4
    ) AS total_slots,
    COALESCE(
        substring("Total Ports / Guns"::text FROM '[0-9]+')::integer,
        4
    ) AS available_slots,
    'rds_ev_stations'::text AS source,
    'active'::text AS status
FROM ev_stations
"""


class AttrDict(dict):
    def __getattr__(self, key: str) -> Any:
        return self.get(key)

    def __setattr__(self, key: str, value: Any) -> None:
        self[key] = value


class RatingResult(dict):
    def __init__(self, avg: float = 0.0, count: int = 0):
        super().__init__(
            rating=avg,
            average_rating=avg,
            avg_rating=avg,
            count=count,
            review_count=count,
            reviews_count=count,
        )
        self._tuple = (avg, count)

    def __iter__(self):
        return iter(self._tuple)


def get_db_conn():
    try:
        conn = connect_postgres()
        ensure_ev_stations_table(conn)
        return conn
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Database connection error: {exc}")


def _extract_db_and_id(args: tuple, kwargs: dict):
    db = kwargs.get("db")
    station_id = kwargs.get("station_id") or kwargs.get("id")

    for arg in args:
        if hasattr(arg, "execute") or hasattr(arg, "query"):
            db = arg
        elif station_id is None:
            station_id = arg

    return db, station_id


def _row_to_attr_dict(row: Dict[str, Any]) -> AttrDict:
    item = AttrDict(dict(row))
    raw_id = item.get("id")
    if isinstance(raw_id, str) and raw_id.startswith("db_") and raw_id[3:].isdigit():
        item["id"] = int(raw_id[3:])
    name = item.get("station_name") or item.get("name") or "EV Charging Station"
    item["name"] = name
    item["station_name"] = name
    item.setdefault("address", "")
    item.setdefault("city", "")
    item.setdefault("state", "")
    item.setdefault("pincode", "")
    item.setdefault("charger_type", "CCS2 / Type 2")
    item.setdefault("power_kw", 30.0)
    item.setdefault("price_per_kwh", 15.0)
    item.setdefault("total_slots", 4)
    item.setdefault("available_slots", 4)
    item.setdefault("status", "active")
    item.setdefault("data_source", "own_db")
    item.setdefault("is_bookable", True)
    item["is_visible"] = True
    return item


def visible_stations(*args, **kwargs) -> List[AttrDict]:
    db = kwargs.get("db")
    for arg in args:
        if hasattr(arg, "execute") or hasattr(arg, "query"):
            db = arg

    stations: List[AttrDict] = []
    try:
        conn = connect_postgres()
        try:
            ensure_ev_stations_table(conn)
            cur = conn.cursor()
            cur.execute(
                f"""
                SELECT *
                FROM ({MAPPED_EV_STATIONS_SELECT}) AS mapped
                WHERE latitude IS NOT NULL AND longitude IS NOT NULL
                LIMIT 200;
                """
            )
            rows = cur.fetchall()
            cur.close()
            for r in rows:
                stations.append(_row_to_attr_dict(dict(r)))
        finally:
            conn.close()
    except Exception:
        pass

    if not stations and db is not None:
        try:
            rows = db.execute(
                text(
                    f"""
                    SELECT *
                    FROM ({MAPPED_EV_STATIONS_SELECT}) AS mapped
                    WHERE latitude IS NOT NULL AND longitude IS NOT NULL
                    LIMIT 200
                    """
                )
            ).mappings().all()
            for r in rows:
                stations.append(_row_to_attr_dict(dict(r)))
        except Exception:
            pass

    return stations


def get_visible(*args, **kwargs) -> AttrDict:
    db, station_id = _extract_db_and_id(args, kwargs)
    if station_id is None:
        raise HTTPException(status_code=404, detail="Station not found")

    raw_str = str(station_id).replace("db_", "").strip()
    numeric_id = int(raw_str) if raw_str.isdigit() else None

    if numeric_id is not None and numeric_id in EXTERNAL_STATION_CACHE:
        return _row_to_attr_dict(EXTERNAL_STATION_CACHE[numeric_id])

    if numeric_id is not None:
        try:
            conn = connect_postgres()
            try:
                ensure_ev_stations_table(conn)
                cur = conn.cursor()
                cur.execute(
                    f"""
                    SELECT *
                    FROM ({MAPPED_EV_STATIONS_SELECT}) AS mapped
                    WHERE id = %s;
                    """,
                    (numeric_id,),
                )
                row = cur.fetchone()
                cur.close()
                if row:
                    return _row_to_attr_dict(dict(row))
            finally:
                conn.close()
        except Exception:
            pass

    if db is not None and numeric_id is not None:
        try:
            res = db.execute(
                text(
                    f"""
                    SELECT *
                    FROM ({MAPPED_EV_STATIONS_SELECT}) AS mapped
                    WHERE id = :sid
                    LIMIT 1
                    """
                ),
                {"sid": numeric_id},
            ).mappings().first()
            if res:
                return _row_to_attr_dict(dict(res))
        except Exception:
            pass

    raise HTTPException(status_code=404, detail="Station not found or unavailable")


def ratings_for(*args, **kwargs):
    db, station_id = _extract_db_and_id(args, kwargs)

    if isinstance(station_id, (list, tuple, set)):
        return {sid: ratings_for(db, sid) for sid in station_id}

    raw_str = str(station_id or "").replace("db_", "").strip()
    numeric_id = int(raw_str) if raw_str.isdigit() else None

    if db is not None and numeric_id is not None:
        try:
            row = db.execute(
                text(
                    """
                    SELECT
                        COALESCE(AVG(rating), 0) AS avg_rating,
                        COUNT(*) AS review_count
                    FROM station_reviews
                    WHERE station_id = :sid
                    """
                ),
                {"sid": numeric_id},
            ).mappings().first()
            if row:
                return RatingResult(
                    round(float(row["avg_rating"] or 0.0), 1),
                    int(row["review_count"] or 0),
                )
        except Exception:
            pass

    return RatingResult(0.0, 0)


def public_station(*args, **kwargs) -> AttrDict:
    db = kwargs.get("db")
    station_obj = kwargs.get("station")
    ratings_arg = kwargs.get("ratings") or kwargs.get("rating")

    for arg in args:
        if hasattr(arg, "execute") or hasattr(arg, "query"):
            db = arg
        elif station_obj is None and (
            isinstance(arg, AttrDict)
            or (isinstance(arg, dict) and ("station_name" in arg or "name" in arg or "latitude" in arg))
            or hasattr(arg, "station_name")
            or hasattr(arg, "latitude")
        ):
            station_obj = arg
        elif ratings_arg is None:
            ratings_arg = arg

    if station_obj is None:
        return AttrDict()

    if isinstance(station_obj, dict):
        base = _row_to_attr_dict(station_obj)
    elif hasattr(station_obj, "_mapping"):
        base = _row_to_attr_dict(dict(station_obj._mapping))
    else:
        base = _row_to_attr_dict(
            {k: v for k, v in vars(station_obj).items() if not k.startswith("_")}
        )

    sid = base.get("id")
    avg_rating = 0.0
    review_count = 0

    if isinstance(ratings_arg, RatingResult):
        avg_rating = float(ratings_arg.get("rating", 0.0))
        review_count = int(ratings_arg.get("count", 0))
    elif isinstance(ratings_arg, (tuple, list)) and len(ratings_arg) >= 2:
        avg_rating = float(ratings_arg[0] or 0.0)
        review_count = int(ratings_arg[1] or 0)
    elif isinstance(ratings_arg, dict):
        matched = ratings_arg.get(sid) or ratings_arg.get(str(sid))
        if isinstance(matched, RatingResult):
            avg_rating = float(matched.get("rating", 0.0))
            review_count = int(matched.get("count", 0))
        elif isinstance(matched, (tuple, list)) and len(matched) >= 2:
            avg_rating = float(matched[0] or 0.0)
            review_count = int(matched[1] or 0)
        elif isinstance(matched, dict):
            avg_rating = float(matched.get("rating", matched.get("avg_rating", 0.0)) or 0.0)
            review_count = int(matched.get("count", matched.get("review_count", 0)) or 0)
    elif db is not None and sid is not None:
        r_res = ratings_for(db, sid)
        avg_rating = float(r_res.get("rating", 0.0))
        review_count = int(r_res.get("count", 0))

    base["rating"] = avg_rating
    base["average_rating"] = avg_rating
    base["reviews_count"] = review_count
    base["review_count"] = review_count
    return base


class StationRegisterRequest(BaseModel):
    supplier_id: Optional[int] = None
    station_name: str
    owner_name: Optional[str] = None
    contact_phone: Optional[str] = None
    address: Optional[str] = ""
    city: Optional[str] = ""
    state: Optional[str] = ""
    pincode: Optional[str] = ""
    latitude: float
    longitude: float
    charger_type: Optional[str] = "CCS2 / Type 2"
    power_kw: Optional[float] = 30.0
    price_per_kwh: Optional[float] = 15.0
    total_slots: Optional[int] = 4


@router.get("")
async def list_or_nearby_stations(
    lat: Optional[float] = Query(None, description="User current latitude"),
    lng: Optional[float] = Query(None, description="User current longitude"),
    radius_km: float = Query(10.0, ge=1.0, le=50.0, description="Search radius in km"),
    limit: int = Query(100, ge=1, le=500),
):
    if lat is not None and lng is not None:
        try:
            return await search_nearby_hybrid_stations(lat=lat, lng=lng, radius_km=radius_km)
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Nearby search failed: {exc}")

    conn = get_db_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT *
            FROM ({MAPPED_EV_STATIONS_SELECT}) AS mapped
            WHERE latitude IS NOT NULL AND longitude IS NOT NULL
            LIMIT %s;
            """,
            (limit,),
        )
        rows = cur.fetchall()
        cur.close()

        stations = [
            build_station_payload(
                numeric_id=int(r["id"]),
                external_uid=f"db_{r['id']}",
                db_id=int(r["id"]),
                supplier_id=r["supplier_id"],
                station_name=r["station_name"],
                owner_name=r["owner_name"],
                contact_phone=r["contact_phone"],
                address=r["address"] or "",
                city=r["city"] or "",
                state=r["state"] or "",
                pincode=r["pincode"] or "",
                latitude=float(r["latitude"]),
                longitude=float(r["longitude"]),
                charger_type=r["charger_type"] or "CCS2 / Type 2",
                power_kw=r["power_kw"],
                price_per_kwh=r["price_per_kwh"],
                total_slots=r["total_slots"],
                available_slots=r["available_slots"],
                status=r["status"],
                data_source="own_db",
                db_origin=r["source"] or "rds_ev_stations",
                is_bookable=True,
                map_verified=False,
                distance_meters=0.0,
            )
            for r in rows
        ]

        return {"count": len(stations), "stations": stations}
    finally:
        conn.close()


@router.get("/nearby")
async def get_nearby_hybrid_stations(
    lat: float = Query(..., description="User current latitude"),
    lng: float = Query(..., description="User current longitude"),
    radius_km: float = Query(10.0, ge=1.0, le=50.0, description="Search radius in km"),
):
    try:
        return await search_nearby_hybrid_stations(lat=lat, lng=lng, radius_km=radius_km)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Nearby search failed: {exc}")


@router.post("/register")
def register_new_ev_station(payload: StationRegisterRequest):
    conn = get_db_conn()
    try:
        cur = conn.cursor()
        new_station_uid = f"SUP-{uuid.uuid4().hex[:8].upper()}"
        cur.execute(
            """
            INSERT INTO ev_stations (
                "Station ID",
                "Station Operator",
                "Ownership",
                "Area / Locality",
                "Full Address",
                "City or Village",
                "State",
                "Latitude",
                "Longitude",
                "Connector Types",
                "Maximum Single-Port Power (kW)",
                "Total Ports / Guns"
            )
            VALUES (%s, %s, 'Private', %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING
                "Station ID" AS station_uid,
                "Area / Locality" AS station_name,
                "Latitude" AS latitude,
                "Longitude" AS longitude;
            """,
            (
                new_station_uid,
                payload.owner_name or payload.station_name,
                payload.station_name,
                payload.address,
                payload.city,
                payload.state,
                str(payload.latitude),
                str(payload.longitude),
                payload.charger_type,
                str(payload.power_kw),
                str(payload.total_slots),
            ),
        )
        created = cur.fetchone()
        conn.commit()
        cur.close()
        return {
            "message": "EV Station registered and immediately live in Nearby Search",
            "station": dict(created) if created else None,
        }
    finally:
        conn.close()


@router.get("/{station_id}")
def get_station_by_id(station_id: str):
    raw_id = station_id.replace("db_", "").strip()
    if not raw_id.isdigit():
        raise HTTPException(status_code=404, detail="Station not found")

    numeric_id = int(raw_id)
    if numeric_id in EXTERNAL_STATION_CACHE:
        return EXTERNAL_STATION_CACHE[numeric_id]

    conn = get_db_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT *
            FROM ({MAPPED_EV_STATIONS_SELECT}) AS mapped
            WHERE id = %s;
            """,
            (numeric_id,),
        )
        row = cur.fetchone()
        cur.close()
        if not row:
            raise HTTPException(status_code=404, detail="Station not found")

        return build_station_payload(
            numeric_id=int(row["id"]),
            external_uid=f"db_{row['id']}",
            db_id=int(row["id"]),
            supplier_id=row["supplier_id"],
            station_name=row["station_name"],
            owner_name=row["owner_name"],
            contact_phone=row["contact_phone"],
            address=row["address"] or "",
            city=row["city"] or "",
            state=row["state"] or "",
            pincode=row["pincode"] or "",
            latitude=float(row["latitude"]),
            longitude=float(row["longitude"]),
            charger_type=row["charger_type"] or "CCS2 / Type 2",
            power_kw=row["power_kw"],
            price_per_kwh=row["price_per_kwh"],
            total_slots=row["total_slots"],
            available_slots=row["available_slots"],
            status=row["status"],
            data_source="own_db",
            db_origin=row["source"] or "rds_ev_stations",
            is_bookable=True,
            map_verified=False,
            distance_meters=0.0,
        )
    finally:
        conn.close()
