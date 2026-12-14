import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest } from "./client";

// Calls that need the supplier to be logged in.
async function authed<T>(path: string, options: RequestInit = {}) {
  const token = await AsyncStorage.getItem("accessToken");
  return apiRequest<T>(path, {
    ...options,
    headers: { Authorization: `Bearer ${token ?? ""}` },
  });
}

export type ApprovalStatus = "pending" | "approved" | "rejected" | "suspended";

export const getMyStatus = () =>
  authed<{ id: number; name: string; approvalStatus: ApprovalStatus }>("/suppliers/me");

export type StationPayload = {
  name: string;
  location: string;
  contact: string;
  latitude: number | null;
  longitude: number | null;
  type: string;
  capacity: number;
  total: number;
  available: number;
  price: number;
  hours: string;
  status: string;
};

export const listMyStations = () => authed<any[]>("/suppliers/me/stations");

export const addMyStation = (body: StationPayload) =>
  authed<any>("/suppliers/me/stations", { method: "POST", body: JSON.stringify(body) });

export const editMyStation = (dbId: number, body: StationPayload) =>
  authed<any>(`/suppliers/me/stations/${dbId}`, { method: "PUT", body: JSON.stringify(body) });

export const removeMyStation = (dbId: number) =>
  authed<{ ok: boolean }>(`/suppliers/me/stations/${dbId}`, { method: "DELETE" });

export type SupplierProfile = {
  supplierId: string;
  name: string;
  email: string | null;
  mobile: string | null;
  approvalStatus: ApprovalStatus;
  currentAddress: string | null;
  permanentAddress: string | null;
  city: string | null;
  registeredAt: number;
};

export type SupplierBooking = {
  id: number;
  bookingId: string;
  customerName: string;
  stationName: string;
  date: string;
  time: string;
  durationMinutes: number;
  connectorType: string;
  power: string;
  amount: number;
  paymentStatus: string;
  bookingStatus: string;
};

export type BankDetail = {
  bankName: string;
  accountNumberMasked: string;
  ifscCode: string;
  verificationStatus: string;
};

export const getMyProfile = () => authed<SupplierProfile>("/suppliers/me/profile");

export const listSupplierBookings = async () =>
  (await authed<{ bookings: SupplierBooking[] }>("/suppliers/me/bookings")).bookings;

export const listMyBankDetails = async () =>
  (await authed<{ bankDetails: BankDetail[] }>("/suppliers/bank-details")).bankDetails;

export const getReviewSummary = async () =>
  (await authed<{ summary: { average: number; total: number } }>("/suppliers/me/reviews")).summary;
