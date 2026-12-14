// frontend/src/hooks/useStations.ts
import { useState, useCallback } from 'react';
import {
  HybridEVStation,
  fetchAllStations,
  fetchNearbyHybridStations,
} from '../services/api/stations';
import { getCurrentUserLocation } from '../utils/location';

export function useStations() {
  const [stations, setStations] = useState<HybridEVStation[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [stats, setStats] = useState<{ ownDbCount: number; externalCount: number }>({
    ownDbCount: 0,
    externalCount: 0,
  });

  const loadAllStations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAllStations();
      setStations(list);
      setStats({ ownDbCount: list.length, externalCount: 0 });
    } catch (err: any) {
      setError(err?.message || 'Failed to load EV stations');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadNearbyStations = useCallback(async (radiusKm = 10) => {
    setLoading(true);
    setError(null);
    try {
      const coords = await getCurrentUserLocation();
      setUserCoords(coords);
      const data = await fetchNearbyHybridStations(coords.latitude, coords.longitude, radiusKm);
      setStations(data.stations || []);
      setStats({
        ownDbCount: data.own_db_count || 0,
        externalCount: data.external_discovered_count || 0,
      });
    } catch (err: any) {
      setError(err?.message || 'Unable to fetch nearby stations');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    stations,
    loading,
    error,
    userCoords,
    stats,
    loadAllStations,
    loadNearbyStations,
  };
}
