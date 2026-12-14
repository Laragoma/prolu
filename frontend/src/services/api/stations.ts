import * as clientModule from './client';

export interface HybridEVStation {
  id: number | string;
  station_id?: number;
  external_uid?: string;
  db_id?: number | null;
  supplier_id?: number | null;
  name?: string;
  station_name: string;
  owner_name?: string | null;
  contact_phone?: string | null;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  lat?: number;
  lng?: number;
  charger_type: string;
  connectors?: string[];
  power_kw?: number | null;
  price_per_kwh?: number | null;
  total_slots?: number | null;
  available_slots?: number | null;
  rating?: number;
  status: string;
  data_source: 'own_db' | 'external_map';
  db_origin: 'excel_import' | 'supplier_registration' | 'osm_overpass' | 'google_places';
  is_bookable: boolean;
  map_verified?: boolean;
  distance_meters?: number;
  distance_km?: number;
}

export interface HybridNearbyResponse {
  count: number;
  own_db_count: number;
  external_discovered_count: number;
  radius_km: number;
  stations: HybridEVStation[];
}

const RAW_BASE =
  (clientModule as any).API_BASE_URL ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  'http://localhost:8000';

const BASE_URL = RAW_BASE.replace(/\/$/, '').replace(/\/api\/v1$/, '');

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}/api/v1${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchAllStations(): Promise<HybridEVStation[]> {
  const res = await requestJson<{ count: number; stations: HybridEVStation[] }>('/stations');
  return res.stations || [];
}

export async function fetchNearbyHybridStations(
  lat: number,
  lng: number,
  radiusKm = 10
): Promise<HybridNearbyResponse> {
  return requestJson<HybridNearbyResponse>(
    `/stations/nearby?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&radius_km=${encodeURIComponent(radiusKm)}`
  );
}

export async function registerNewEVStation(payload: {
  supplier_id?: number;
  station_name: string;
  owner_name?: string;
  contact_phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  latitude: number;
  longitude: number;
  charger_type?: string;
  power_kw?: number;
  price_per_kwh?: number;
  total_slots?: number;
}) {
  return requestJson('/stations/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
