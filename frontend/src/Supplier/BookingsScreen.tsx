
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  listSupplierBookings,
  type SupplierBooking,
} from "../services/api/supplier";
import { router, useFocusEffect } from "expo-router";
import { styles } from "./BookingsScreen.styles";

// --------------------------------------------------
// SUPPLIER THEME
// --------------------------------------------------

const C = {
  green: "#55B96B",
  greenDark: "#3F8F50",
  greenSoft: "#EAF7EC",
  background: "#F6FBF6",
  white: "#FFFFFF",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  orange: "#E99A3D",
  blue: "#4388D1",
  blueSoft: "#EDF5FF",
  red: "#D65B5B",
  redSoft: "#FFF0F0",
  greySoft: "#F0F3F0",
};

type BookingStatus =
  | "Upcoming"
  | "Charging"
  | "Completed"
  | "Cancelled";

type Booking = {
  id: string;
  ownerName: string;
  vehicle: string;
  vehicleNumber: string;
  connector: string;
  battery: string;
  date: string;
  startTime: string;
  duration: string;
  station: string;
  charger: string;
  energy: string;
  rate: number;
  estimatedAmount: number;
  status: BookingStatus;
};

type CustomerReview = {
  bookingId: string;
  customerName: string;
  rating: number;
  review: string;
  createdAt: string;
};

// --------------------------------------------------
// SERVER BOOKINGS
// --------------------------------------------------

const STATUS_NAMES: Record<string, BookingStatus> = {
  confirmed: "Upcoming",
  charging: "Charging",
  completed: "Completed",
  cancelled: "Cancelled",
};

const toBooking = (b: SupplierBooking): Booking => {
  const hours = b.durationMinutes / 60;
  const energy = (parseFloat(b.power) || 0) * hours;

  return {
    id: b.bookingId,
    ownerName: b.customerName,
    vehicle: "Vehicle not provided",
    vehicleNumber: "",
    connector: b.connectorType,
    battery: "Not provided",
    date: b.date,
    startTime: b.time.split(" - ")[0],
    duration: `${b.durationMinutes} minutes`,
    station: b.stationName,
    charger: b.power,
    energy: `Estimated ${energy.toFixed(1)} kWh`,
    rate: energy ? Number((b.amount / energy).toFixed(2)) : 0,
    estimatedAmount: b.amount,
    status: STATUS_NAMES[b.bookingStatus] ?? "Upcoming",
  };
};

// --------------------------------------------------
// DEMO REVIEW DATA
// Used only when backend is not configured.
// Remove this data when connecting real customer reviews.
// --------------------------------------------------

const demoReviews: Record<string, CustomerReview> = {
  "BKG-1004": {
    bookingId: "BKG-1004",
    customerName: "Sneha Rao",
    rating: 5,
    review:
      "Excellent charging experience. The station was clean and the charging process was smooth.",
    createdAt: "2026-12-03T11:30:00",
  },
};

// --------------------------------------------------
// FILTERS
// --------------------------------------------------

const STATUS_FILTERS: ("All" | BookingStatus)[] = [
  "All",
  "Upcoming",
  "Charging",
  "Completed",
  "Cancelled",
];

const DATE_FILTERS = [
  "All",
  "Today",
  "Yesterday",
  "This Week",
  "This Month",
];

// --------------------------------------------------
// DATE HELPERS
// --------------------------------------------------

const formatDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDateRange = (filter: string) => {
  const today = new Date();
  const start = new Date(today);
  const end = new Date(today);

  if (filter === "Yesterday") {
    start.setDate(start.getDate() - 1);
    end.setDate(end.getDate() - 1);
  } else if (filter === "This Week") {
    const day = today.getDay();
    start.setDate(today.getDate() - day);
    end.setDate(start.getDate() + 6);
  } else if (filter === "This Month") {
    start.setDate(1);
    end.setMonth(end.getMonth() + 1, 0);
  }

  const toISO = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  if (filter === "All") return null;

  return {
    start: toISO(start),
    end: toISO(end),
  };
};

// --------------------------------------------------
// REVIEW FETCHING
// Expected API response:
// {
//   bookingId, customerName, rating, review, createdAt
// }
// --------------------------------------------------

const fetchCustomerReview = async (
  bookingId: string,
): Promise<CustomerReview | null> => {
  const API_URL = process.env.EXPO_PUBLIC_API_URL;

  // Demo mode: show sample review without a backend.
  if (!API_URL) {
    return demoReviews[bookingId] ?? null;
  }

  const response = await fetch(
    `${API_URL}/supplier/bookings/${bookingId}/review`,
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Unable to fetch review (${response.status}).`);
  }

  const data = await response.json();
  const review = data.review ?? data;

  return {
    bookingId: review.bookingId ?? review.booking_id ?? bookingId,
    customerName:
      review.customerName ?? review.customer_name ?? "",
    rating: Number(review.rating),
    review: review.review ?? review.comment ?? "",
    createdAt: review.createdAt ?? review.created_at ?? "",
  };
};

// --------------------------------------------------
// STATUS BADGE
// --------------------------------------------------

function StatusBadge({ status }: { status: BookingStatus }) {
  const statusStyles: Record<
    BookingStatus,
    { backgroundColor: string; color: string; borderColor: string }
  > = {
    Upcoming: {
      backgroundColor: C.blueSoft,
      color: C.blue,
      borderColor: "#C9DDF5",
    },
    Charging: {
      backgroundColor: C.greenSoft,
      color: C.greenDark,
      borderColor: "#BCE3C3",
    },
    Completed: {
      backgroundColor: C.greySoft,
      color: "#536457",
      borderColor: "#D7DFD8",
    },
    Cancelled: {
      backgroundColor: C.redSoft,
      color: C.red,
      borderColor: "#F0CACA",
    },
  };

  const style = statusStyles[status];

  return (
    <View
      style={[
        styles.statusBadge,
        {
          backgroundColor: style.backgroundColor,
          borderColor: style.borderColor,
        },
      ]}
    >
      <View
        style={[
          styles.statusDot,
          { backgroundColor: style.color },
        ]}
      />
      <Text style={[styles.statusText, { color: style.color }]}>
        {status}
      </Text>
    </View>
  );
}

// --------------------------------------------------
// SUMMARY CARD
// --------------------------------------------------

function SummaryCard({
  label,
  value,
  subtitle,
  color,
}: {
  label: string;
  value: number;
  subtitle: string;
  color: string;
}) {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryTop}>
        <Text style={styles.summaryLabel}>{label}</Text>
        <View
          style={[
            styles.summaryDot,
            { backgroundColor: color },
          ]}
        />
      </View>

      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summarySubtitle}>{subtitle}</Text>
    </View>
  );
}

// --------------------------------------------------
// CUSTOMER REVIEW SECTION
// --------------------------------------------------

function CustomerReviewSection({
  booking,
}: {
  booking: Booking;
}) {
  const [review, setReview] = useState<CustomerReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadReview = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await fetchCustomerReview(booking.id);

        if (active) {
          setReview(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load customer review.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadReview();

    return () => {
      active = false;
    };
  }, [booking.id]);

  return (
    <View style={styles.reviewContainer}>
      <Text style={styles.reviewTitle}>
        Customer Feedback
      </Text>

      {loading ? (
        <View style={styles.reviewLoading}>
          <ActivityIndicator color={C.green} />
          <Text style={styles.reviewMuted}>
            Loading customer review...
          </Text>
        </View>
      ) : error ? (
        <Text style={styles.reviewError}>{error}</Text>
      ) : review ? (
        <View>
          <Text style={styles.reviewCustomer}>
            {review.customerName || booking.ownerName}
          </Text>

          <Text style={styles.reviewStars}>
            {"★".repeat(Math.max(0, Math.min(5, review.rating)))}
            {"☆".repeat(
              5 - Math.max(0, Math.min(5, review.rating)),
            )}
          </Text>

          <Text style={styles.reviewRating}>
            {review.rating}/5
          </Text>

          <Text style={styles.reviewText}>
            {review.review || "No written comment provided."}
          </Text>

          {review.createdAt ? (
            <Text style={styles.reviewDate}>
              Submitted:{" "}
              {new Date(review.createdAt).toLocaleDateString("en-IN")}
            </Text>
          ) : null}

          <Text style={styles.reviewSubmitted}>
            ✓ Customer review received
          </Text>
        </View>
      ) : (
        <View>
          <Text style={styles.reviewMuted}>
            This charging session has been completed, but the
            customer has not submitted a review yet.
          </Text>
          <Text style={styles.reviewPending}>
            Review pending
          </Text>
        </View>
      )}
    </View>
  );
}

// --------------------------------------------------
// BOOKING CARD
// --------------------------------------------------

function BookingCard({ booking }: { booking: Booking }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.bookingCard}>
      <Pressable
        onPress={() => setExpanded(!expanded)}
        style={styles.bookingHeader}
      >
        <View style={styles.bookingMain}>
          <Text style={styles.vehicleName}>
            {booking.vehicle}
          </Text>

          <Text style={styles.vehicleNumber}>
            {booking.vehicleNumber}
          </Text>

          <Text style={styles.customerName}>
            {booking.ownerName}
          </Text>

          <Text style={styles.bookingStation}>
            {booking.station} · {booking.charger}
          </Text>
        </View>

        <View style={styles.bookingRight}>
          <StatusBadge status={booking.status} />

          <Text style={styles.expandIcon}>
            {expanded ? "−" : "+"}
          </Text>
        </View>
      </Pressable>

      <View style={styles.quickInfo}>
        <View style={styles.quickItem}>
          <Text style={styles.quickLabel}>Date</Text>
          <Text style={styles.quickValue}>
            {formatDate(booking.date)}
          </Text>
        </View>

        <View style={styles.quickItem}>
          <Text style={styles.quickLabel}>Time</Text>
          <Text style={styles.quickValue}>
            {booking.startTime}
          </Text>
        </View>

        <View style={styles.quickItem}>
          <Text style={styles.quickLabel}>Amount</Text>
          <Text style={styles.quickAmount}>
            ₹{booking.estimatedAmount.toFixed(2)}
          </Text>
        </View>
      </View>

      {expanded && (
        <View>
          <View style={styles.divider} />

          <Text style={styles.bookingId}>
            {booking.id}
          </Text>

          <Text style={styles.detailHeading}>
            Customer and vehicle
          </Text>

          <Text style={styles.detailValue}>
            {booking.ownerName}
          </Text>

          <Text style={styles.detailMuted}>
            {booking.vehicle} · {booking.vehicleNumber}
          </Text>

          <Text style={styles.detailMuted}>
            {booking.battery} · {booking.connector}
          </Text>

          <Text style={styles.detailHeading}>
            Station and charger
          </Text>

          <Text style={styles.detailValue}>
            {booking.station}
          </Text>

          <Text style={styles.detailMuted}>
            {booking.charger}
          </Text>

          <Text style={styles.detailHeading}>
            Reservation schedule
          </Text>

          <Text style={styles.detailValue}>
            {formatDate(booking.date)} · {booking.startTime}
          </Text>

          <Text style={styles.detailMuted}>
            Duration: {booking.duration}
          </Text>

          <Text style={styles.detailHeading}>
            Energy and billing
          </Text>

          <Text style={styles.detailValue}>
            {booking.energy}
          </Text>

          <View style={styles.priceRow}>
            <View>
              <Text style={styles.detailMuted}>Rate</Text>
              <Text style={styles.detailValue}>
                ₹{booking.rate}/kWh
              </Text>
            </View>

            <View style={styles.amountBox}>
              <Text style={styles.detailMuted}>
                Estimated amount
              </Text>
              <Text style={styles.amount}>
                ₹{booking.estimatedAmount.toFixed(2)}
              </Text>
            </View>
          </View>

          <Text style={styles.disclaimer}>
            Estimated amount only. Final billing depends on actual
            energy delivered.
          </Text>

          {booking.status === "Upcoming" && (
            <View style={styles.infoMessage}>
              <Text style={styles.infoMessageText}>
                This booking is confirmed and scheduled.
              </Text>
            </View>
          )}

          {booking.status === "Charging" && (
            <View style={styles.infoMessage}>
              <Text style={styles.infoMessageText}>
                Charging session is currently in progress.
              </Text>
            </View>
          )}

          {booking.status === "Completed" && (
            <CustomerReviewSection booking={booking} />
          )}

          {booking.status === "Cancelled" && (
            <View style={styles.cancelMessage}>
              <Text style={styles.cancelMessageText}>
                This reservation was cancelled.
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function SupplierBookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [loadError, setLoadError] = useState("");

  // Reload each time the tab is opened, so new bookings appear
  useFocusEffect(
    useCallback(() => {
      listSupplierBookings()
        .then((data) => {
          setBookings(data.map(toBooking));
          setLoadError("");
        })
        .catch((error) =>
          setLoadError(error?.message ?? "Unable to load bookings.")
        );
    }, [])
  );

  const [activeStatus, setActiveStatus] =
    useState<"All" | BookingStatus>("All");

  const [activeDate, setActiveDate] = useState("All");
  const [activeStation, setActiveStation] =
    useState("All Stations");
  const [searchQuery, setSearchQuery] = useState("");

  const stations = useMemo(
    () => [
      "All Stations",
      ...Array.from(new Set(bookings.map((b) => b.station))),
    ],
    [bookings],
  );

  const countFor = (status: "All" | BookingStatus) =>
    status === "All"
      ? bookings.length
      : bookings.filter((b) => b.status === status).length;

  const filteredBookings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const range = getDateRange(activeDate);

    return bookings
      .filter((booking) => {
        const matchesStatus =
          activeStatus === "All" ||
          booking.status === activeStatus;

        const matchesStation =
          activeStation === "All Stations" ||
          booking.station === activeStation;

        const matchesDate =
          !range ||
          (booking.date >= range.start &&
            booking.date <= range.end);

        const matchesSearch =
          !query ||
          booking.id.toLowerCase().includes(query) ||
          booking.ownerName.toLowerCase().includes(query) ||
          booking.vehicle.toLowerCase().includes(query) ||
          booking.vehicleNumber.toLowerCase().includes(query) ||
          booking.station.toLowerCase().includes(query) ||
          booking.charger.toLowerCase().includes(query);

        return (
          matchesStatus &&
          matchesStation &&
          matchesDate &&
          matchesSearch
        );
      })
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);

        if (dateCompare !== 0) return dateCompare;

        return a.startTime.localeCompare(b.startTime);
      });
  }, [
    bookings,
    activeStatus,
    activeDate,
    activeStation,
    searchQuery,
  ]);

  const stationSummary = stations
    .filter((station) => station !== "All Stations")
    .map((station) => {
      const stationBookings = bookings.filter(
        (b) => b.station === station,
      );

      return {
        station,
        total: stationBookings.length,
        charging: stationBookings.filter(
          (b) => b.status === "Charging",
        ).length,
        upcoming: stationBookings.filter(
          (b) => b.status === "Upcoming",
        ).length,
        completed: stationBookings.filter(
          (b) => b.status === "Completed",
        ).length,
      };
    });

  const today = new Date().toISOString().slice(0, 10);

  const todayBookings = bookings.filter(
    (booking) => booking.date === today,
  );

  // --------------------------------------------------
  // HEADER AND FILTERS
  // --------------------------------------------------

  const renderSectionHeader = () => (
    <View>
      {loadError ? (
        <Text style={{ color: C.red, textAlign: "center", padding: 8 }}>
          {loadError}
        </Text>
      ) : null}
      <View style={styles.pageHeader}>
        <View style={styles.titleRow}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backArrow}>‹</Text>
          </Pressable>

          <Text style={styles.title}>Bookings</Text>
        </View>

        <Text style={styles.subtitle}>
          Monitor reservations, schedules and customer feedback.
        </Text>
      </View>

      <View style={styles.headingRow}>
        <Text style={styles.sectionTitle}>
          Booking Overview
        </Text>

        <Text style={styles.smallDate}>
          {formatDate(today)}
        </Text>
      </View>

      <View style={styles.summaryGrid}>
        <SummaryCard
          label="Total"
          value={todayBookings.length}
          subtitle="Today's bookings"
          color={C.green}
        />

        <SummaryCard
          label="Upcoming"
          value={
            todayBookings.filter(
              (b) => b.status === "Upcoming",
            ).length
          }
          subtitle="Confirmed sessions"
          color={C.blue}
        />

        <SummaryCard
          label="Charging"
          value={
            todayBookings.filter(
              (b) => b.status === "Charging",
            ).length
          }
          subtitle="Active sessions"
          color={C.greenDark}
        />

        <SummaryCard
          label="Completed"
          value={
            todayBookings.filter(
              (b) => b.status === "Completed",
            ).length
          }
          subtitle="Finished sessions"
          color="#718174"
        />
      </View>

      <Text style={styles.sectionTitle}>
        Booking Schedule
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalFilters}
      >
        {DATE_FILTERS.map((filter) => {
          const selected = activeDate === filter;

          return (
            <Pressable
              key={filter}
              onPress={() => setActiveDate(filter)}
              style={[
                styles.filterChip,
                selected && styles.selectedChip,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selected && styles.selectedChipText,
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.filterLabel}>
        Select station
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalFilters}
      >
        {stations.map((station) => {
          const selected = activeStation === station;

          return (
            <Pressable
              key={station}
              onPress={() => setActiveStation(station)}
              style={[
                styles.filterChip,
                selected && styles.selectedChip,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selected && styles.selectedChipText,
                ]}
              >
                {station}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search customer, booking or vehicle..."
          placeholderTextColor="#9AA99C"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery("")}>
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.filterLabel}>
        Booking status
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalFilters}
      >
        {STATUS_FILTERS.map((filter) => {
          const selected = activeStatus === filter;

          return (
            <Pressable
              key={filter}
              onPress={() => setActiveStatus(filter)}
              style={[
                styles.filterChip,
                selected && styles.selectedChip,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selected && styles.selectedChipText,
                ]}
              >
                {filter} ({countFor(filter)})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.headingRow}>
        <Text style={styles.sectionTitle}>
          Reservations
        </Text>

        <Text style={styles.resultText}>
          {filteredBookings.length} results
        </Text>
      </View>
    </View>
  );

  // --------------------------------------------------
  // MAIN RETURN
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BookingCard booking={item} />
        )}
        ListHeaderComponent={renderSectionHeader}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>
              No bookings found
            </Text>

            <Text style={styles.emptyText}>
              Try another date, station or status filter.
            </Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={styles.sectionTitle}>
              Station-wise Summary
            </Text>

            {stationSummary.map((item) => (
              <View
                key={item.station}
                style={styles.stationCard}
              >
                <Text style={styles.stationName}>
                  {item.station}
                </Text>

                <View style={styles.stationStats}>
                  <View style={styles.stationStat}>
                    <Text style={styles.stationStatValue}>
                      {item.total}
                    </Text>
                    <Text style={styles.stationStatLabel}>
                      Total
                    </Text>
                  </View>

                  <View style={styles.stationStat}>
                    <Text style={styles.stationStatValue}>
                      {item.upcoming}
                    </Text>
                    <Text style={styles.stationStatLabel}>
                      Upcoming
                    </Text>
                  </View>

                  <View style={styles.stationStat}>
                    <Text style={styles.stationStatValue}>
                      {item.charging}
                    </Text>
                    <Text style={styles.stationStatLabel}>
                      Charging
                    </Text>
                  </View>

                  <View style={styles.stationStat}>
                    <Text style={styles.stationStatValue}>
                      {item.completed}
                    </Text>
                    <Text style={styles.stationStatLabel}>
                      Completed
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        }
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />
    </SafeAreaView>
  );
}
