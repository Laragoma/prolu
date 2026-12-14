import * as Location from 'expo-location';
import { Platform } from 'react-native';

export async function getCurrentUserLocation(): Promise<{
  latitude: number;
  longitude: number;
}> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission denied');
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}

export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number
): Promise<string> {
  // 1. Native Android / iOS: use Expo Location reverseGeocodeAsync
  if (Platform.OS !== 'web') {
    try {
      const results = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (results && results.length > 0) {
        const place = results[0];
        const parts = [
          place.district || place.subregion || place.street,
          place.city || place.region,
        ].filter(Boolean);
        if (parts.length > 0) {
          return parts.join(', ');
        }
      }
    } catch {
      // Fall through to HTTP reverse geocoding
    }
  }

  // 2. Web & Fallback: OpenStreetMap Nominatim reverse geocoding
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      latitude
    )}&lon=${encodeURIComponent(longitude)}`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (response.ok) {
      const data = await response.json();
      const addr = data?.address || {};
      const locality =
        addr.suburb ||
        addr.neighbourhood ||
        addr.village ||
        addr.town ||
        addr.city ||
        addr.county;
      const state = addr.state;
      const formatted = [locality, state].filter(Boolean).join(', ');
      if (formatted) {
        return formatted;
      }
      if (data?.display_name) {
        return String(data.display_name).split(',').slice(0, 2).join(',').trim();
      }
    }
  } catch {
    // Fall through to coordinate display
  }

  return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
}
