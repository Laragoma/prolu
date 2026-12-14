import math
import os
import re
from difflib import SequenceMatcher
from typing import Any, Dict, List

import httpx

try:
    import psycopg
    from psycopg.rows import dict_row
    HAS_PSYCOPG3 = True
except ImportError:
    HAS_PSYCOPG3 = False

try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
    HAS_PSYCOPG2 = True
except ImportError:
    HAS_PSYCOPG2 = False

# External map stations ని station-details పేజీ కోసం తాత్కాలికంగా క్యాష్ చేస్తుంది
EXTERNAL_STATION_CACHE: Dict[int, Dict[str, Any]] = {}


def get_database_url() -> str:
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        try:
            from dotenv import load_dotenv
            load_dotenv()
            db_url = os.getenv("DATABASE_URL")
        except Exception:
            pass
    if not db_url:
        try:
            from app.core.config import settings
            db_url = getattr(settings, "DATABASE_URL", None)
        except Exception:
            pass
    if not db_url:
        raise RuntimeError("DATABASE_URL is not set in backend/.env")

    db_url = db_url.replace("postgresql+psycopg://", "postgresql://")
    db_url = db_url.replace("postgresql+psycopg2://", "postgresql://")
    return db_url


def connect_postgres():
    db_url = get_database_url()
    if HAS_PSYCOPG3:
        return psycopg.connect(db_url, row_factory=dict_row)
    if HAS_PSYCOPG2:
        return psycopg2.connect(db_url, cursor_factory=RealDictCursor)
    raise RuntimeError("Neither psycopg nor psycopg2 is installed in virtual environment")


def ensure_ev_stations_table(conn) -> None:
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS ev_stations (
            id SERIAL PRIMARY KEY,
            supplier_id INTEGER NULL,
            station_name VARCHAR(255) NOT NULL,
            owner_name VARCHAR(255) NULL,
            contact_phone VARCHAR(50) NULL,
            address TEXT NULL,
            city VARCHAR(120) NULL,
            state VARCHAR(120) NULL,
            pincode VARCHAR(20) NULL,
            latitude DOUBLE PRECISION NOT NULL,
            longitude DOUBLE PRECISION NOT NULL,
            charger_type VARCHAR(100) DEFAULT 'CCS2 / Type 2',
            power_kw DOUBLE PRECISION DEFAULT 30.0,
            price_per_kwh DOUBLE PRECISION DEFAULT 15.0,
            total_slots INTEGER DEFAULT 4,
            available_slots INTEGER DEFAULT 4,
            source VARCHAR(50) DEFAULT 'excel_import',
            status VARCHAR(30) DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
    )
    conn.commit()
    cur.close()


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371000.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2.0) ** 2
    return r * 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))


def normalize_name(name: str) -> str:
    cleaned = re.sub(r"[^a-z0-9\s]", " ", (name or "").lower())
    stop_words = {"ev", "charging", "station", "charger", "hub", "point", "pvt", "ltd"}
    tokens = [t for t in cleaned.split() if t not in stop_words]
    return " ".join(tokens).strip()


def name_similarity(name_a: str, name_b: str) -> float:
    na, nb = normalize_name(name_a), normalize_name(name_b)
    if not na or not nb:
        return 0.0
    if na in nb or nb in na:
        return 0.90
    return SequenceMatcher(None, na, nb).ratio()


def build_station_payload(
    *,
    numeric_id: int,
    external_uid: str,
    db_id: Any,
    supplier_id: Any,
    station_name: str,
    owner_name: Any,
    contact_phone: Any,
    address: str,
    city: str,
    state: str,
    pincode: str,
    latitude: float,
    longitude: float,
    charger_type: str,
    power_kw: Any,
    price_per_kwh: Any,
    total_slots: Any,
    available_slots: Any,
    status: str,
    data_source: str,
    db_origin: str,
    is_bookable: bool,
    map_verified: bool,
    distance_meters: float,
) -> Dict[str, Any]:
    dist_km = round(distance_meters / 1000.0, 2)
    c_type = charger_type or "CCS2 / Type 2"
    connectors = [c.strip() for c in c_type.split("/") if c.strip()] or ["CCS2"]
    p_kw = float(power_kw) if power_kw is not None else 30.0
    price = float(price_per_kwh) if price_per_kwh is not None else 15.0
    t_slots = int(total_slots) if total_slots is not None else 4
    a_slots = int(available_slots) if available_slots is not None else t_slots

    return {
        "id": numeric_id,
        "station_id": numeric_id,
        "external_uid": external_uid,
        "db_id": db_id,
        "supplier_id": supplier_id,
        "name": station_name,
        "station_name": station_name,
        "owner_name": owner_name,
        "contact_phone": contact_phone,
        "address": address or "EV Charging Location",
        "city": city or "",
        "state": state or "",
        "pincode": pincode or "",
        "latitude": latitude,
        "longitude": longitude,
        "lat": latitude,
        "lng": longitude,
        "charger_type": c_type,
        "charger_types": connectors,
        "connectors": connectors,
        "power_kw": p_kw,
        "capacity_kw": p_kw,
        "price_per_kwh": price,
        "price_per_hour": price,
        "price": price,
        "total_slots": t_slots,
        "available_slots": a_slots,
        "rating": 4.5,
        "average_rating": 4.5,
        "reviews_count": 0,
        "operating_hours": "24 Hours",
        "is_open": True,
        "status": status,
        "data_source": data_source,
        "db_origin": db_origin,
        "is_bookable": is_bookable,
        "map_verified": map_verified,
        "distance_meters": round(distance_meters, 1),
        "distance_km": dist_km,
        "distance": dist_km,
    }


def fetch_own_db_stations(lat: float, lng: float, radius_km: float) -> List[Dict[str, Any]]:
    conn = connect_postgres()
    try:
        ensure_ev_stations_table(conn)
        cur = conn.cursor()
        lat_delta = radius_km / 111.0
        lng_delta = radius_km / max(111.0 * math.cos(math.radians(lat)), 1.0)

        cur.execute(
            """
            WITH mapped_stations AS (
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
                        WHEN TRIM("Latitude"::text) ~ '^-?[0-9]+(\\.[0-9]+)?$'
                        THEN TRIM("Latitude"::text)::double precision
                        ELSE NULL
                    END AS latitude,
                    CASE
                        WHEN TRIM("Longitude"::text) ~ '^-?[0-9]+(\\.[0-9]+)?$'
                        THEN TRIM("Longitude"::text)::double precision
                        ELSE NULL
                    END AS longitude,
                    COALESCE(NULLIF(TRIM("Connector Types"), ''), NULLIF(TRIM("AC or DC"), ''), 'CCS2 / Type 2') AS charger_type,
                    COALESCE(
                        substring("Maximum Single-Port Power (kW)"::text FROM '[0-9]+(?:\\.[0-9]+)?')::double precision,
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
            )
            SELECT *
            FROM mapped_stations
            WHERE latitude IS NOT NULL
              AND longitude IS NOT NULL
              AND latitude BETWEEN %s AND %s
              AND longitude BETWEEN %s AND %s;
            """,
            (lat - lat_delta, lat + lat_delta, lng - lng_delta, lng + lng_delta),
        )
        rows = cur.fetchall()
        cur.close()

        radius_m = radius_km * 1000.0
        results: List[Dict[str, Any]] = []
        for r in rows:
            dist_m = haversine_meters(lat, lng, float(r["latitude"]), float(r["longitude"]))
            if dist_m <= radius_m:
                results.append(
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
                        distance_meters=dist_m,
                    )
                )
        results.sort(key=lambda x: x["distance_meters"])
        return results
    finally:
        conn.close()



async def fetch_osm_overpass_stations(lat: float, lng: float, radius_km: float) -> List[Dict[str, Any]]:
    radius_m = int(min(radius_km, 25.0) * 1000)
    query = f"""
    [out:json][timeout:12];
    (
      node["amenity"="charging_station"](around:{radius_m},{lat},{lng});
      way["amenity"="charging_station"](around:{radius_m},{lat},{lng});
    );
    out center tags;
    """
    url = "https://overpass-api.de/api/interpreter"
    stations: List[Dict[str, Any]] = []
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.post(url, data={"data": query})
            if resp.status_code != 200:
                return []
            data = resp.json()

        for idx, el in enumerate(data.get("elements", []), start=1):
            el_lat = el.get("lat") or (el.get("center") or {}).get("lat")
            el_lng = el.get("lon") or (el.get("center") or {}).get("lon")
            if el_lat is None or el_lng is None:
                continue
            tags = el.get("tags", {})
            name = (
                tags.get("name")
                or tags.get("operator")
                or tags.get("brand")
                or f"Public EV Charging Station #{idx}"
            )
            addr_parts = [
                tags.get("addr:street", ""),
                tags.get("addr:suburb", ""),
                tags.get("addr:city", ""),
            ]
            address = ", ".join([p for p in addr_parts if p]).strip() or "Discovered via OpenStreetMap"
            dist_m = haversine_meters(lat, lng, float(el_lat), float(el_lng))
            numeric_id = 1000000 + idx

            item = build_station_payload(
                numeric_id=numeric_id,
                external_uid=f"osm_{el.get('id')}",
                db_id=None,
                supplier_id=None,
                station_name=name,
                owner_name=tags.get("operator"),
                contact_phone=tags.get("phone"),
                address=address,
                city=tags.get("addr:city", ""),
                state=tags.get("addr:state", ""),
                pincode=tags.get("addr:postcode", ""),
                latitude=float(el_lat),
                longitude=float(el_lng),
                charger_type="Type 2 / CCS2",
                power_kw=22.0,
                price_per_kwh=15.0,
                total_slots=2,
                available_slots=2,
                status="active",
                data_source="external_map",
                db_origin="osm_overpass",
                is_bookable=False,
                map_verified=True,
                distance_meters=dist_m,
            )
            EXTERNAL_STATION_CACHE[numeric_id] = item
            stations.append(item)
    except Exception:
        return []
    return stations


async def fetch_google_places_stations(lat: float, lng: float, radius_km: float) -> List[Dict[str, Any]]:
    api_key = os.getenv("GOOGLE_PLACES_API_KEY", "").strip()
    if not api_key:
        return []
    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "location": f"{lat},{lng}",
        "radius": int(min(radius_km, 25.0) * 1000),
        "type": "electric_vehicle_charging_station",
        "key": api_key,
    }
    stations: List[Dict[str, Any]] = []
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, params=params)
            if resp.status_code != 200:
                return []
            data = resp.json()

        for idx, place in enumerate(data.get("results", []), start=1):
            loc = (place.get("geometry") or {}).get("location") or {}
            p_lat, p_lng = loc.get("lat"), loc.get("lng")
            if p_lat is None or p_lng is None:
                continue
            dist_m = haversine_meters(lat, lng, float(p_lat), float(p_lng))
            numeric_id = 2000000 + idx

            item = build_station_payload(
                numeric_id=numeric_id,
                external_uid=f"gplace_{place.get('place_id')}",
                db_id=None,
                supplier_id=None,
                station_name=place.get("name", f"EV Charging Station #{idx}"),
                owner_name=None,
                contact_phone=None,
                address=place.get("vicinity", "Discovered via Google Maps"),
                city="",
                state="",
                pincode="",
                latitude=float(p_lat),
                longitude=float(p_lng),
                charger_type="CCS2 / Type 2",
                power_kw=30.0,
                price_per_kwh=15.0,
                total_slots=4,
                available_slots=4,
                status="active",
                data_source="external_map",
                db_origin="google_places",
                is_bookable=False,
                map_verified=True,
                distance_meters=dist_m,
            )
            EXTERNAL_STATION_CACHE[numeric_id] = item
            stations.append(item)
    except Exception:
        return []
    return stations


async def search_nearby_hybrid_stations(
    lat: float, lng: float, radius_km: float = 10.0
) -> Dict[str, Any]:
    own_stations = fetch_own_db_stations(lat, lng, radius_km)
    google_stations = await fetch_google_places_stations(lat, lng, radius_km)
    external_raw = google_stations if google_stations else await fetch_osm_overpass_stations(lat, lng, radius_km)

    merged: List[Dict[str, Any]] = list(own_stations)
    external_added = 0

    for ext in external_raw:
        is_duplicate = False
        for own in own_stations:
            dist_between = haversine_meters(
                own["latitude"], own["longitude"], ext["latitude"], ext["longitude"]
            )
            sim = name_similarity(own["station_name"], ext["station_name"])
            if dist_between < 50.0 or (dist_between < 150.0 and sim >= 0.70):
                own["map_verified"] = True
                is_duplicate = True
                break

        if not is_duplicate:
            merged.append(ext)
            external_added += 1

    merged.sort(key=lambda s: s["distance_meters"])

    return {
        "count": len(merged),
        "own_db_count": len(own_stations),
        "external_discovered_count": external_added,
        "radius_km": radius_km,
        "stations": merged,
    }
