// EV user features beyond booking. All use the login helper from bookings.ts.
import { authed, type Station } from "./bookings";
import { apiRequest } from "./client";

const send = (method: string, body?: unknown): RequestInit => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

// Saved stations
export const listSavedStations = async () =>
  (await authed<{ stations: Station[] }>("/ev-users/saved-stations")).stations;
export const setStationSaved = (stationId: number, saved: boolean) =>
  authed(`/ev-users/saved-stations/${stationId}`, send(saved ? "PUT" : "DELETE"));

// Charging sessions
export type ChargingSessionRow = {
  id: number;
  bookingId: number;
  powerKw: number;
  pricePerUnit: number;
  startedAt: number;
  endedAt: number | null;
  energyKwh: number | null;
  cost: number | null;
  status: string;
};
export const listChargingSessions = async () =>
  (await authed<{ sessions: ChargingSessionRow[] }>("/ev-users/charging-sessions")).sessions;
export const startChargingSession = (bookingId: number) =>
  authed<ChargingSessionRow>("/ev-users/charging-sessions", send("POST", { bookingId }));
export const stopChargingSession = (sessionId: number) =>
  authed<ChargingSessionRow>(`/ev-users/charging-sessions/${sessionId}/stop`, send("POST"));

// Notifications
export type AppNotification = {
  id: number;
  title: string;
  message: string;
  category: "Bookings" | "Charging" | "Orders" | "Offers";
  read: boolean;
  createdAt: number;
};
export const listNotifications = async () =>
  (await authed<{ notifications: AppNotification[] }>("/ev-users/notifications")).notifications;
export const readNotification = (id: number) =>
  authed(`/ev-users/notifications/${id}/read`, send("PATCH"));
export const readAllNotifications = () => authed("/ev-users/notifications/read-all", send("POST"));
export const deleteNotificationById = (id: number) =>
  authed(`/ev-users/notifications/${id}`, send("DELETE"));

// Trips
export type TripRow = {
  id: number;
  from: string;
  to: string;
  date: string;
  distance: number;
  cost: number;
  energy: number;
  status: "Completed" | "Cancelled" | "In Progress";
  vehicle: string;
  battery: number;
  endBattery: number;
  duration: string;
};
export const listTrips = async () => (await authed<{ trips: TripRow[] }>("/ev-users/trips")).trips;
export const saveTrip = (body: Omit<TripRow, "id">, id?: number) =>
  authed<TripRow>(id ? `/ev-users/trips/${id}` : "/ev-users/trips", send(id ? "PUT" : "POST", body));
export const deleteTripById = (id: number) => authed(`/ev-users/trips/${id}`, send("DELETE"));

// Referral, premium, help
export const getReferral = () => authed<{ code: string; referred: number }>("/ev-users/referral");
export const applyReferral = (code: string) =>
  authed("/ev-users/referral/apply", send("POST", { code }));
export const getPremium = () =>
  authed<{ isPremium: boolean; plan: string | null; expiresAt: number | null }>("/ev-users/premium");
export type Faq = { id: number; category: string; question: string; answer: string };
export const listFaqs = async () => (await apiRequest<{ faqs: Faq[] }>("/support/faqs")).faqs;
export type Ticket = { id: number; ticketId: string; title: string; status: string; createdAt: number };
export const listTickets = async () =>
  (await authed<{ tickets: Ticket[] }>("/ev-users/support-tickets")).tickets;
export const createTicket = (body: { title: string; description: string }) =>
  authed<Ticket>("/ev-users/support-tickets", send("POST", body));

// Offers and shop
export type Offer = {
  id: string;
  category: string;
  eyebrow: string;
  title: string;
  description: string;
  benefit: string;
  code: string;
  validity: string;
  eligibility: string;
  accent: string;
};
export const listOffers = async () => (await apiRequest<{ offers: Offer[] }>("/offers")).offers;
export const listProducts = async () =>
  (await apiRequest<{ products: any[] }>("/shop/products")).products;
export const getProduct = (id: string) => apiRequest<any>(`/shop/products/${id}`);

export type Cart = {
  items: { productId: string; name: string; price: number; quantity: number; color: string }[];
  total: number;
};
export const getCart = () => authed<Cart>("/ev-users/cart");
export const setCartItem = (productId: string, quantity: number, color: string) =>
  authed<Cart>("/ev-users/cart", send("PUT", { productId, quantity, color }));

export type OrderRow = {
  id: number;
  orderId: string;
  status: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  total: number;
  paymentStatus: string;
  createdAt: number;
  items: { productId: string; productName: string; price: number; quantity: number; color: string }[];
};
export const listOrders = async () =>
  (await authed<{ orders: OrderRow[] }>("/ev-users/orders")).orders;
export const getOrder = (id: number) => authed<OrderRow>(`/ev-users/orders/${id}`);
export const placeOrderFromCart = (body: {
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
}) => authed<OrderRow>("/ev-users/orders", send("POST", body));
export const cancelOrderById = (id: number) =>
  authed<OrderRow>(`/ev-users/orders/${id}/cancel`, send("POST"));

// Vehicles
export type VehicleRow = {
  id: number;
  vehicleType: string | null;
  vehicleBrand: string | null;
  vehicleModel: string | null;
  registrationNumber: string | null;
  evType: string | null;
  batteryCapacityKwh: number | null;
  connectorType: string | null;
};
export const listVehicles = async () =>
  (await authed<{ vehicles: VehicleRow[] }>("/ev-users/vehicles")).vehicles;
export const addVehicle = (body: Omit<VehicleRow, "id">) =>
  authed("/ev-users/vehicles", send("POST", body));
export const deleteVehicleById = (id: number) => authed(`/ev-users/vehicles/${id}`, send("DELETE"));
