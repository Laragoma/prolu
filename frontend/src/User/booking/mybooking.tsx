
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import {
  cancelBooking,
  listBookings,
  type Booking,
} from "../../services/api/bookings";
import {
  Leaf,
  Bell,
  MapPin,
  Navigation,
  Zap,
  ArrowRight,
  CalendarDays,
  Clock3,
  CheckCircle2,
  Plug,
  IndianRupee,
  CreditCard,
  Hash,
  Timer,
  ChevronDown,
  ChevronUp,
  History,
  CalendarCheck,
  BatteryCharging,
} from "lucide-react-native";

import S from "./mybooking.styles";


type BookingDetails = {
  bookingId?: string;
  stationName?: string;
  stationLocation?: string;
  stationAddress?: string;
  stationRating?: string;
  stationDistance?: string;
  date?: string;
  time?: string;
  duration?: string;
  connectorType?: string;
  connector?: string;
  power?: string;
  chargingAmount?: string | number;
  totalAmount?: string | number;
  amount?: string | number;
  total?: string | number;
  paymentMethod?: string;
  paymentStatus?: string;
  bookingStatus?: string;
  vehicleName?: string;
  energyConsumed?: string;
  endTime?: string;
};

type BookingFilter = "present" | "past";

function getBookingStatus(booking: BookingDetails) {
  return (booking.bookingStatus || "").toUpperCase();
}

function isCompletedOrCancelled(booking: BookingDetails) {
  const status = getBookingStatus(booking);

  return (
    status.includes("COMPLETED") ||
    status.includes("CANCELLED") ||
    status.includes("CANCELED") ||
    status.includes("EXPIRED")
  );
}

// Supports common formats: DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD.
function parseBookingDate(value?: string): Date | null {
  if (!value) return null;

  const text = value.trim();

  const match = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);

  if (match) {
    const day = Number(match[1]);
    const month = Number(match[2]) - 1;
    const year = Number(match[3]);

    const date = new Date(year, month, day);

    if (
      date.getFullYear() === year &&
      date.getMonth() === month &&
      date.getDate() === day
    ) {
      return date;
    }

    return null;
  }

  const isoMatch = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);

  if (isoMatch) {
    return new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
  }

  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isPastBooking(booking: BookingDetails) {
  if (isCompletedOrCancelled(booking)) return true;

  const bookingDate = parseBookingDate(booking.date);

  if (!bookingDate) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  bookingDate.setHours(0, 0, 0, 0);

  return bookingDate < today;
}

function getBookingLabel(booking: BookingDetails) {
  if (isCompletedOrCancelled(booking)) {
    return getBookingStatus(booking) || "COMPLETED";
  }

  if (isPastBooking(booking)) return "PAST";

  return getBookingStatus(booking) || "CONFIRMED";
}

function getAmount(booking: BookingDetails) {
  return (
    booking.totalAmount ??
    booking.total ??
    booking.amount ??
    booking.chargingAmount
  );
}

function formatAmount(value: string | number | undefined) {
  if (value === undefined || value === null || value === "") {
    return "Not provided";
  }

  const amount = Number(value);

  return Number.isFinite(amount)
    ? `₹${amount.toFixed(2)}`
    : `₹${value}`;
}

function toDetails(b: Booking): BookingDetails & { dbId: number } {
  return {
    ...b,
    dbId: b.id,
    stationRating: b.stationRating ?? "",
    duration: String(b.durationMinutes),
  };
}

export default function MyBooking() {
  const [bookings, setBookings] = useState<BookingDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] =
    useState<BookingFilter>("present");
  const [expandedBookingId, setExpandedBookingId] =
    useState<string | null>(null);

  const [message, setMessage] = useState("");

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      setBookings((await listBookings()).map(toDetails));
      setMessage("");
    } catch (error: any) {
      setBookings([]);
      setMessage(error?.message ?? "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCancel = (booking: BookingDetails) => {
    const run = () =>
      cancelBooking((booking as BookingDetails & { dbId: number }).dbId)
        .then(loadBookings)
        .catch((error) => setMessage(error?.message ?? "Unable to cancel."));
    const question = `Cancel your booking at ${booking.stationName}?`;

    if (Platform.OS === "web") {
      if ((globalThis as any).confirm(question)) run();
      return;
    }
    Alert.alert("Cancel booking", question, [
      { text: "Keep" },
      { text: "Cancel booking", style: "destructive", onPress: run },
    ]);
  };

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  const presentBookings = bookings.filter(
    (item) => !isPastBooking(item)
  );

  const pastBookings = bookings.filter(
    (item) => isPastBooking(item)
  );

  const displayedBookings =
    activeFilter === "present"
      ? presentBookings
      : pastBookings;

  const handleFindStation = () => {
    router.push("/Users/(tabs)/book-slot" as any);
  };

  // Payment is not built yet, so a confirmed booking can be charged on its day
  const canStartCharging = (booking: BookingDetails) => {
    const today = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
    const status = getBookingStatus(booking);
    return status === "CHARGING" || (status === "CONFIRMED" && booking.date === today);
  };

  const handleChargeNow = (booking: BookingDetails) => {
    if (!canStartCharging(booking)) return;

    router.push({
      pathname: "/Users/booking/charging-session" as any,
      params: {
        bookingId: String((booking as BookingDetails & { dbId: number }).dbId),
        stationId: String((booking as any).stationId ?? ""),
        stationName: booking.stationName || "",
        stationLocation:
          booking.stationAddress || booking.stationLocation || "",
        stationAddress:
          booking.stationAddress || booking.stationLocation || "",
        stationRating: booking.stationRating || "",
        stationDistance: booking.stationDistance || "",
        date: booking.date || "",
        time: booking.time || "",
        duration: booking.duration || "",
        connector:
          booking.connectorType || booking.connector || "",
        power: booking.power || "",
        amount: String(getAmount(booking) ?? ""),
        paymentMethod: booking.paymentMethod || "",
        paymentStatus: booking.paymentStatus || "",
        bookingStatus: booking.bookingStatus || "",
      },
    });
  };

  const renderBookingCard = (booking: BookingDetails, index: number) => {
    const id = booking.bookingId || `booking-${index}`;
    const expanded = expandedBookingId === id;
    const past = isPastBooking(booking);
    const status = getBookingLabel(booking);

    const amount = getAmount(booking);
    const connector =
      booking.connectorType || booking.connector || "Not provided";

    const canCharge = canStartCharging(booking);

    return (
      <View key={id} style={S.bookingCard}>
        <Pressable
          style={({ pressed }) => [
            S.bookingCardTop,
            pressed && S.cardPressed,
          ]}
          onPress={() =>
            setExpandedBookingId(expanded ? null : id)
          }
        >
          <View style={S.bookingIcon}>
            <Zap size={24} color="#00E995" />
          </View>

          <View style={S.bookingMain}>
            <Text style={S.bookingStation} numberOfLines={1}>
              {booking.stationName || "Charging station"}
            </Text>

            <View style={S.cardLocationRow}>
              <MapPin size={13} color="#8BA99A" />
              <Text style={S.cardLocation} numberOfLines={1}>
                {booking.stationAddress ||
                  booking.stationLocation ||
                  "Location not provided"}
              </Text>
            </View>

            <View style={S.cardDateRow}>
              <CalendarDays size={13} color="#00C982" />
              <Text style={S.cardDate}>
                {booking.date || "Date not provided"}
              </Text>
              <Clock3 size={13} color="#00C982" />
              <Text style={S.cardDate}>
                {booking.time || "Time not provided"}
              </Text>
            </View>
          </View>

          <View style={S.cardArrow}>
            {expanded ? (
              <ChevronUp size={21} color="#00E995" />
            ) : (
              <ChevronDown size={21} color="#00E995" />
            )}
          </View>
        </Pressable>

        <View style={S.cardDivider} />

        <View style={S.cardBottom}>
          <View
            style={[
              S.statusBadge,
              past ? S.pastBadge : S.presentBadge,
            ]}
          >
            <View
              style={[
                S.statusDot,
                past ? S.pastDot : S.presentDot,
              ]}
            />
            <Text
              style={[
                S.statusBadgeText,
                past ? S.pastBadgeText : S.presentBadgeText,
              ]}
            >
              {status}
            </Text>
          </View>

          <Text style={S.cardAmount}>
            {formatAmount(amount)}
          </Text>
        </View>

        {expanded && (
          <View style={S.expandedDetails}>
            <Text style={S.expandedTitle}>Complete Booking Details</Text>

            <View style={S.detailSection}>
              <Text style={S.detailSectionTitle}>
                STATION INFORMATION
              </Text>

              <InfoRow
                icon={<MapPin size={17} color="#00A86B" />}
                label="Station"
                value={booking.stationName || "Not provided"}
              />
              <InfoRow
                icon={<Navigation size={17} color="#00A86B" />}
                label="Address"
                value={
                  booking.stationAddress ||
                  booking.stationLocation ||
                  "Not provided"
                }
              />
              {!!booking.stationRating && (
                <InfoRow
                  icon={<Text style={S.starIcon}>★</Text>}
                  label="Rating"
                  value={booking.stationRating}
                />
              )}
              {!!booking.stationDistance && (
                <InfoRow
                  icon={<Navigation size={17} color="#00A86B" />}
                  label="Distance"
                  value={booking.stationDistance}
                />
              )}
            </View>

            <View style={S.detailSection}>
              <Text style={S.detailSectionTitle}>
                RESERVATION INFORMATION
              </Text>

              <InfoRow
                icon={<Hash size={17} color="#00A86B" />}
                label="Booking ID"
                value={booking.bookingId || "Not provided"}
              />
              <InfoRow
                icon={<CalendarDays size={17} color="#00A86B" />}
                label="Booking date"
                value={booking.date || "Not provided"}
              />
              <InfoRow
                icon={<Clock3 size={17} color="#00A86B" />}
                label="Start time"
                value={booking.time || "Not provided"}
              />
              {!!booking.endTime && (
                <InfoRow
                  icon={<Clock3 size={17} color="#00A86B" />}
                  label="End time"
                  value={booking.endTime}
                />
              )}
              <InfoRow
                icon={<Timer size={17} color="#00A86B" />}
                label="Duration"
                value={
                  booking.duration
                    ? `${booking.duration} minutes`
                    : "Not provided"
                }
              />
            </View>

            <View style={S.detailSection}>
              <Text style={S.detailSectionTitle}>
                CHARGER INFORMATION
              </Text>

              <InfoRow
                icon={<Plug size={17} color="#00A86B" />}
                label="Connector type"
                value={connector}
              />
              <InfoRow
                icon={<BatteryCharging size={17} color="#00A86B" />}
                label="Power"
                value={booking.power || "Not provided"}
              />
              {!!booking.vehicleName && (
                <InfoRow
                  icon={<Zap size={17} color="#00A86B" />}
                  label="Vehicle"
                  value={booking.vehicleName}
                />
              )}
              {!!booking.energyConsumed && (
                <InfoRow
                  icon={<BatteryCharging size={17} color="#00A86B" />}
                  label="Energy consumed"
                  value={`${booking.energyConsumed} kWh`}
                />
              )}
            </View>

            <View style={S.detailSection}>
              <Text style={S.detailSectionTitle}>
                PAYMENT INFORMATION
              </Text>

              <InfoRow
                icon={<CreditCard size={17} color="#00A86B" />}
                label="Payment method"
                value={booking.paymentMethod || "Not provided"}
              />
              <InfoRow
                icon={<CheckCircle2 size={17} color="#00A86B" />}
                label="Payment status"
                value={booking.paymentStatus || "Not provided"}
              />
              <InfoRow
                icon={<IndianRupee size={17} color="#00A86B" />}
                label="Total amount"
                value={formatAmount(amount)}
                last
              />
            </View>

            <Pressable
              style={S.navigationButton}
              onPress={() => router.push("/Users/map" as any)}
            >
              <Navigation size={17} color="#00A86B" />
              <Text style={S.navigationText}>
                View station location
              </Text>
              <ArrowRight size={17} color="#00A86B" />
            </Pressable>

            {getBookingStatus(booking) === "CONFIRMED" && (
              <Pressable
                style={({ pressed }) => [
                  S.navigationButton,
                  pressed && S.cardPressed,
                ]}
                onPress={() => handleCancel(booking)}
              >
                <Text style={S.navigationText}>Cancel booking</Text>
              </Pressable>
            )}

            {canCharge && (
              <Pressable
                style={({ pressed }) => [
                  S.chargeButton,
                  pressed && S.cardPressed,
                ]}
                onPress={() => handleChargeNow(booking)}
              >
                <Zap size={19} color="#003B27" fill="#003B27" />
                <Text style={S.chargeButtonText}>
                  {getBookingStatus(booking) === "CHARGING" ? "Continue charging" : "Charge Now"}
                </Text>
                <ArrowRight size={19} color="#003B27" />
              </Pressable>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={S.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#041B12" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={S.scrollContent}
      >
        {/* HEADER */}
        <View style={S.header}>
          <View style={S.logoRow}>
            <Leaf size={31} color="#00E995" strokeWidth={2.5} />
            <Text style={S.logoText}>
              <Text style={S.logoEV}>EV</Text>CONNECT
            </Text>
          </View>

          <Pressable
            style={S.notification}
            onPress={() =>
              router.push("/Users/user_profile/notification" as any)
            }
          >
            <Bell size={22} color="#FFFFFF" />
            <View style={S.notificationDot} />
          </Pressable>
        </View>

        {/* TITLE */}
        <View style={S.pageHeading}>
          <Text style={S.heading}>My Bookings</Text>
          <Text style={S.subtitle}>
            View and manage your charging reservations.
          </Text>
        </View>

        {/* SUMMARY */}
        {!loading && (
          <View style={S.statsRow}>
            <View style={S.statCard}>
              <View style={S.statIcon}>
                <CalendarCheck size={20} color="#00E995" />
              </View>
              <Text style={S.statNumber}>
                {presentBookings.length}
              </Text>
              <Text style={S.statLabel}>Present</Text>
            </View>

            <View style={S.statCard}>
              <View style={S.statIcon}>
                <History size={20} color="#00E995" />
              </View>
              <Text style={S.statNumber}>
                {pastBookings.length}
              </Text>
              <Text style={S.statLabel}>Past</Text>
            </View>

            <View style={S.statCard}>
              <View style={S.statIcon}>
                <Zap size={20} color="#00E995" />
              </View>
              <Text style={S.statNumber}>{bookings.length}</Text>
              <Text style={S.statLabel}>Total</Text>
            </View>
          </View>
        )}

        {/* FILTERS */}
        <View style={S.filterContainer}>
          <Pressable
            style={[
              S.filterButton,
              activeFilter === "present" && S.activeFilter,
            ]}
            onPress={() => setActiveFilter("present")}
          >
            <CalendarCheck
              size={17}
              color={activeFilter === "present" ? "#003B27" : "#B8D2C5"}
            />
            <Text
              style={[
                S.filterText,
                activeFilter === "present" && S.activeFilterText,
              ]}
            >
              Present ({presentBookings.length})
            </Text>
          </Pressable>

          <Pressable
            style={[
              S.filterButton,
              activeFilter === "past" && S.activeFilter,
            ]}
            onPress={() => setActiveFilter("past")}
          >
            <History
              size={17}
              color={activeFilter === "past" ? "#003B27" : "#B8D2C5"}
            />
            <Text
              style={[
                S.filterText,
                activeFilter === "past" && S.activeFilterText,
              ]}
            >
              Past ({pastBookings.length})
            </Text>
          </Pressable>
        </View>

        {message ? <Text style={S.footerText}>{message}</Text> : null}

        {/* BOOKING LIST */}
        {loading ? (
          <View style={S.loadingCard}>
            <ActivityIndicator size="large" color="#00E995" />
            <Text style={S.loadingText}>
              Loading your bookings...
            </Text>
          </View>
        ) : displayedBookings.length === 0 ? (
          <View style={S.emptyCard}>
            <View style={S.emptyIcon}>
              {activeFilter === "present" ? (
                <CalendarDays size={37} color="#00E995" />
              ) : (
                <History size={37} color="#00E995" />
              )}
            </View>

            <Text style={S.emptyTitle}>
              {activeFilter === "present"
                ? "No present bookings"
                : "No past bookings"}
            </Text>

            <Text style={S.emptyDescription}>
              {activeFilter === "present"
                ? "Your current and upcoming charging reservations will appear here."
                : "Your completed or previous charging reservations will appear here."}
            </Text>

            {activeFilter === "present" && (
              <Pressable
                style={({ pressed }) => [
                  S.primaryButton,
                  pressed && S.cardPressed,
                ]}
                onPress={handleFindStation}
              >
                <Zap size={20} color="#003B27" />
                <Text style={S.primaryButtonText}>Find a Station</Text>
                <ArrowRight size={19} color="#003B27" />
              </Pressable>
            )}
          </View>
        ) : (
          <View style={S.bookingList}>
            <View style={S.listHeading}>
              <Text style={S.listTitle}>
                {activeFilter === "present"
                  ? "Current & Upcoming"
                  : "Booking History"}
              </Text>
              <Text style={S.listCount}>
                {displayedBookings.length} booking
                {displayedBookings.length !== 1 ? "s" : ""}
              </Text>
            </View>

            {displayedBookings.map(renderBookingCard)}
          </View>
        )}

        <Text style={S.footerText}>
          Power your journey with EVConnect
        </Text>
      </ScrollView>
    </View>
  );
}

type InfoRowProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  last?: boolean;
};

function InfoRow({ icon, label, value, last }: InfoRowProps) {
  return (
    <View style={[S.infoRow, last && S.infoRowLast]}>
      <View style={S.infoIcon}>{icon}</View>
      <View style={S.infoTextContainer}>
        <Text style={S.infoLabel}>{label}</Text>
        <Text style={S.infoValue}>{value}</Text>
      </View>
    </View>
  );
}
