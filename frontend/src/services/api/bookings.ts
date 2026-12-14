import { getStoredAuthSession } from "./auth";
import { apiRequest } from "./client";

export type Station = {
  dbId: number;
  name: string;
  location: string;
  type: string;
  capacity: number;
  total: number;
  price: number;
  rating: number;
  reviewCount: number;
  status: string;
  hours: string;
  contact: string;
  latitude: number | null;
  longitude: number | null;
  distanceKm?: number | null;
};

export type Slot = { time: string; free: number; past: boolean };

export type Booking = {
  id: number;
  stationId: string | number | null;
  bookingId: string;
  stationName: string;
  stationAddress: string;
  stationRating: string | null;
  date: string;
  time: string;
  durationMinutes: number;
  connectorType: string;
  power: string;
  chargingAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  bookingStatus: string;
};

export async function authed<T>(path: string, options: RequestInit = {}) {
  const session = await getStoredAuthSession();
  if (!session) throw { message: "Please log in again.", status: 401 };
  return apiRequest<T>(path, {
    ...options,
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });
}

export const listStations = async (near?: { lat: number; lng: number }) =>
  (
    await apiRequest<{ stations: Station[] }>(
      near ? `/stations?lat=${near.lat}&lng=${near.lng}` : "/stations"
    )
  ).stations;

export const getStation = (stationId: number) =>
  apiRequest<Station & { ratingBreakdown: Record<string, number> }>(`/stations/${stationId}`);

export const getSlots = async (stationId: number, date: string) =>
  (await authed<{ slots: Slot[] }>(`/ev-users/stations/${stationId}/slots?date=${date}`)).slots;

export const createBooking = (body: {
  stationId: number;
  date: string;
  startTime: string;
  durationMinutes: number;
  connectorType: string;
}) => authed<Booking>("/ev-users/bookings", { method: "POST", body: JSON.stringify(body) });

export const listBookings = async () =>
  (await authed<{ bookings: Booking[] }>("/ev-users/bookings")).bookings;

export const cancelBooking = (id: number) =>
  authed<Booking>(`/ev-users/bookings/${id}/cancel`, { method: "POST" });

export type StationReview = {
  id: number;
  reviewer: string;
  rating: number;
  comment: string | null;
  reply: string | null;
  createdAt: number;
};

export const listReviews = async (stationId: number) =>
  (await apiRequest<{ reviews: StationReview[] }>(`/stations/${stationId}/reviews?limit=100`)).reviews;

export const getMyReview = async (stationId: number) =>
  (await authed<{ review: StationReview | null }>(`/stations/${stationId}/reviews/mine`)).review;

// The first review is created; after that the same one is edited.
export const saveMyReview = (
  stationId: number,
  body: { rating: number; comment: string },
  exists: boolean
) =>
  authed<StationReview>(`/stations/${stationId}/reviews${exists ? "/mine" : ""}`, {
    method: exists ? "PUT" : "POST",
    body: JSON.stringify(body),
  });
