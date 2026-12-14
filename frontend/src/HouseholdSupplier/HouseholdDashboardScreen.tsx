import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  Bell,
  UserRound,
  MapPin,
  CalendarDays,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  ChevronDown,
  ChevronUp,
  Home,
  Wallet,
  BarChart3,
  Zap,
  ChevronRight,
} from "lucide-react-native";

import { router } from "expo-router";
import styles from "./HouseholdDashboardScreen.styles";

const GREEN = "#00A653";
const DARK_GREEN = "#064E32";
const MUTED = "#718078";

// --------------------------------------------------
// RECENT BOOKINGS
// --------------------------------------------------

const recentBookings = [
  {
    id: "BK001",
    name: "Rahul Kumar",
    vehicle: "Electric Car",
    date: "Today, 2:00 PM",
    time: "2:00 PM - 3:30 PM",
    duration: "1 hr 30 min",
    units: "18.5 kWh",
    amount: "₹250",
    status: "Completed",
    payment: "Paid",
  },
  {
    id: "BK002",
    name: "Suresh Reddy",
    vehicle: "Electric Scooter",
    date: "Yesterday, 5:00 PM",
    time: "5:00 PM - 6:00 PM",
    duration: "1 hour",
    units: "5.2 kWh",
    amount: "₹85",
    status: "Completed",
    payment: "Paid",
  },
  {
    id: "BK003",
    name: "Priya Sharma",
    vehicle: "Electric Car",
    date: "Yesterday, 10:00 AM",
    time: "10:00 AM - 11:30 AM",
    duration: "1 hr 30 min",
    units: "16 kWh",
    amount: "₹220",
    status: "Completed",
    payment: "Paid",
  },
];

// --------------------------------------------------
// UPCOMING BOOKINGS
// --------------------------------------------------

const upcomingBookings = [
  {
    id: "BK010",
    name: "Rahul Kumar",
    vehicle: "Electric Car",
    date: "Today",
    time: "4:00 PM - 5:00 PM",
    duration: "1 hour",
    units: "18 kWh",
    amount: "₹240",
    phone: "9876543210",
    status: "Upcoming",
  },
  {
    id: "BK013",
    name: "Arjun Reddy",
    vehicle: "Electric Scooter",
    date: "Tomorrow",
    time: "10:00 AM - 11:00 AM",
    duration: "1 hour",
    units: "5 kWh",
    amount: "₹90",
    phone: "9876543212",
    status: "Upcoming",
  },
];

// --------------------------------------------------
// PENDING REQUESTS
// --------------------------------------------------

const initialPendingRequests = [
  {
    id: "BK011",
    name: "Vijay Kumar",
    vehicle: "Electric Car",
    date: "Today",
    time: "4:00 PM - 5:00 PM",
    duration: "1 hour",
    units: "18 kWh",
    amount: "₹230",
    phone: "9876543213",
    payment: "Online Payment",
    status: "Pending",
  },
  {
    id: "BK012",
    name: "Pooja Reddy",
    vehicle: "Electric Scooter",
    date: "Today",
    time: "6:00 PM - 7:00 PM",
    duration: "1 hour",
    units: "5 kWh",
    amount: "₹85",
    phone: "9876543214",
    payment: "UPI",
    status: "Pending",
  },
];

// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

export default function HouseholdDashboardScreen() {
  const [isActive, setIsActive] = useState(true);

  const [expandedBooking, setExpandedBooking] =
    useState<string | null>("BK001");

  const [pendingRequests, setPendingRequests] =
    useState(initialPendingRequests);

  const [expandedRequest, setExpandedRequest] =
    useState<string | null>(null);

  const pendingCount = pendingRequests.filter(
    (item) => item.status === "Pending"
  ).length;

  const acceptedCount = pendingRequests.filter(
    (item) => item.status === "Accepted"
  ).length;

  const rejectedCount = pendingRequests.filter(
    (item) => item.status === "Rejected"
  ).length;

  // --------------------------------------------------
  // CHARGING POINT STATUS
  // --------------------------------------------------

  const handleToggle = () => {
    setIsActive((previous) => !previous);
  };

  // --------------------------------------------------
  // NOTIFICATIONS
  // --------------------------------------------------

  const openNotifications = () => {
    Alert.alert(
      "Notifications",
      "You will receive new booking requests and charging updates here."
    );
  };

  // --------------------------------------------------
  // PROFILE NAVIGATION
  // --------------------------------------------------

  const openProfile = () => {
    router.push("/HouseholdSupplier/Profile" as any);
  };

  // --------------------------------------------------
  // BOTTOM NAVIGATION
  // --------------------------------------------------

  const openTab = (tab: string) => {
    if (tab === "Home") {
      router.replace("/HouseholdSupplier" as any);
    } else {
      router.push(
        `/HouseholdSupplier/${tab.toLowerCase()}` as any
      );
    }
  };

  // --------------------------------------------------
  // UPCOMING BOOKING DETAILS
  // --------------------------------------------------

  const openUpcomingDetails = () => {
    const details = upcomingBookings
      .map(
        (booking) =>
          `Name: ${booking.name}\n` +
          `Booking ID: ${booking.id}\n` +
          `Vehicle: ${booking.vehicle}\n` +
          `Date: ${booking.date}\n` +
          `Time: ${booking.time}\n` +
          `Amount: ${booking.amount}`
      )
      .join("\n\n----------------\n\n");

    Alert.alert("Upcoming Bookings", details);
  };

  // --------------------------------------------------
  // TOTAL BOOKINGS
  // --------------------------------------------------

  const openTotalBookings = () => {
    Alert.alert(
      "Total Bookings",
      "Total Bookings: 12\n\n" +
        "Completed: 07\n" +
        `Upcoming: ${upcomingBookings.length.toString().padStart(2, "0")}\n` +
        `Pending Requests: ${pendingCount.toString().padStart(2, "0")}\n` +
        `Accepted Requests: ${acceptedCount}\n` +
        `Rejected Requests: ${rejectedCount}\n\n` +
        "These are sample dashboard statistics."
    );
  };

  // --------------------------------------------------
  // COMPLETED BOOKINGS
  // --------------------------------------------------

  const openCompletedBookings = () => {
    const completed = recentBookings.filter(
      (booking) => booking.status === "Completed"
    );

    const details = completed
      .map(
        (booking) =>
          `${booking.name}\n` +
          `ID: ${booking.id}\n` +
          `Vehicle: ${booking.vehicle}\n` +
          `Date: ${booking.date}\n` +
          `Amount: ${booking.amount}\n` +
          `Payment: ${booking.payment}`
      )
      .join("\n\n----------------\n\n");

    Alert.alert("Completed Bookings", details);
  };

  // --------------------------------------------------
  // PENDING REQUEST SUMMARY
  // --------------------------------------------------

  const openPendingSummary = () => {
    const details = pendingRequests
      .filter((item) => item.status === "Pending")
      .map(
        (item) =>
          `${item.name}\n` +
          `Booking ID: ${item.id}\n` +
          `Vehicle: ${item.vehicle}\n` +
          `Amount: ${item.amount}`
      )
      .join("\n\n");

    Alert.alert(
      "Pending Requests",
      details || "No pending booking requests."
    );
  };

  // --------------------------------------------------
  // ACCEPT REQUEST
  // --------------------------------------------------

  const handleAccept = (id: string) => {
    Alert.alert(
      "Accept Booking",
      "Are you sure you want to accept this booking request?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Accept",
          onPress: () => {
            setPendingRequests((previous) =>
              previous.map((item) =>
                item.id === id
                  ? { ...item, status: "Accepted" }
                  : item
              )
            );

            Alert.alert(
              "Booking Accepted",
              `Booking ${id} has been accepted successfully.`
            );
          },
        },
      ]
    );
  };

  // --------------------------------------------------
  // REJECT REQUEST
  // --------------------------------------------------

  const handleReject = (id: string) => {
    Alert.alert(
      "Reject Booking",
      "Are you sure you want to reject this booking request?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Reject",
          style: "destructive",
          onPress: () => {
            setPendingRequests((previous) =>
              previous.map((item) =>
                item.id === id
                  ? { ...item, status: "Rejected" }
                  : item
              )
            );

            Alert.alert(
              "Booking Rejected",
              `Booking ${id} has been rejected.`
            );
          },
        },
      ]
    );
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>EVCONNECT</Text>

            <Text style={styles.welcome}>
              Hello, Supplier! 👋
            </Text>

            <Text style={styles.subtitle}>
              Manage your home charging point
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerIcon}
              onPress={openNotifications}
            >
              <Bell size={23} color={DARK_GREEN} />
              <View style={styles.notificationDot} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.headerIcon}
              onPress={openProfile}
            >
              <UserRound size={23} color={DARK_GREEN} />
            </TouchableOpacity>
          </View>
        </View>

        {/* LOCATION */}

        <View style={styles.locationRow}>
          <MapPin size={16} color={GREEN} />

          <Text style={styles.locationText}>
            My Home Charging Station
          </Text>

          <ChevronRight size={17} color={MUTED} />
        </View>

        {/* CHARGING STATUS CARD */}

        <View style={styles.statusCard}>
          <View style={styles.statusTop}>
            <View>
              <Text style={styles.statusHeading}>
                Charging Point Status
              </Text>

              <Text style={styles.statusDescription}>
                Control your charging availability
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                isActive
                  ? styles.activeBadge
                  : styles.inactiveBadge,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isActive
                      ? GREEN
                      : "#D9534F",
                  },
                ]}
              />

              <Text
                style={[
                  styles.statusBadgeText,
                  {
                    color: isActive
                      ? GREEN
                      : "#D9534F",
                  },
                ]}
              >
                {isActive ? "ACTIVE" : "INACTIVE"}
              </Text>
            </View>
          </View>

          <View style={styles.statusBottom}>
            <View style={styles.statusInfo}>
              <Text style={styles.statusMainText}>
                {isActive
                  ? "Available for bookings"
                  : "Not accepting bookings"}
              </Text>

              <Text style={styles.statusSmallText}>
                {isActive
                  ? "Users can book your charging point"
                  : "Your charging point is currently unavailable"}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleToggle}
              style={[
                styles.toggleTrack,
                {
                  backgroundColor: isActive
                    ? GREEN
                    : "#B8C2BD",
                },
              ]}
              accessibilityRole="switch"
              accessibilityState={{ checked: isActive }}
              accessibilityLabel="Charging point availability"
            >
              <View
                style={[
                  styles.toggleCircle,
                  isActive
                    ? styles.toggleOn
                    : styles.toggleOff,
                ]}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* BOOKING OVERVIEW */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Booking Overview
          </Text>

          <TouchableOpacity onPress={openTotalBookings}>
            <Text style={styles.sectionLink}>
              View Summary
            </Text>
          </TouchableOpacity>
        </View>

        {/* STATISTICS GRID */}

        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={openUpcomingDetails}
          >
            <View style={styles.statIconGreen}>
              <CalendarDays size={21} color={GREEN} />
            </View>

            <Text style={styles.statNumber}>
              {String(upcomingBookings.length).padStart(2, "0")}
            </Text>

            <Text style={styles.statLabel}>
              Upcoming Bookings
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={openTotalBookings}
          >
            <View style={styles.statIconBlue}>
              <CalendarCheck size={21} color="#2785CF" />
            </View>

            <Text style={styles.statNumber}>12</Text>

            <Text style={styles.statLabel}>
              Total Bookings
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={openCompletedBookings}
          >
            <View style={styles.statIconGreen}>
              <CheckCircle2 size={21} color={GREEN} />
            </View>

            <Text style={styles.statNumber}>07</Text>

            <Text style={styles.statLabel}>
              Completed
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={openPendingSummary}
          >
            <View style={styles.statIconOrange}>
              <Clock3 size={21} color="#E99A27" />
            </View>

            <Text style={styles.statNumber}>
              {String(pendingCount).padStart(2, "0")}
            </Text>

            <Text style={styles.statLabel}>
              Pending Requests
            </Text>
          </TouchableOpacity>
        </View>

        {/* UPCOMING BOOKINGS */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Upcoming Bookings
          </Text>

          <TouchableOpacity
            onPress={() => openTab("Bookings")}
          >
            <Text style={styles.sectionLink}>
              View All
            </Text>
          </TouchableOpacity>
        </View>

        {upcomingBookings.map((booking) => (
          <TouchableOpacity
            key={booking.id}
            style={styles.upcomingCard}
            activeOpacity={0.85}
            onPress={() =>
              Alert.alert(
                "Upcoming Booking Details",
                `Customer: ${booking.name}\n` +
                  `Booking ID: ${booking.id}\n` +
                  `Vehicle: ${booking.vehicle}\n` +
                  `Phone: ${booking.phone}\n` +
                  `Date: ${booking.date}\n` +
                  `Time: ${booking.time}\n` +
                  `Duration: ${booking.duration}\n` +
                  `Units: ${booking.units}\n` +
                  `Expected Amount: ${booking.amount}\n` +
                  `Status: ${booking.status}`
              )
            }
          >
            <View style={styles.bookingUserRow}>
              <View style={styles.avatar}>
                <UserRound size={21} color={GREEN} />
              </View>

              <View style={styles.bookingUserInfo}>
                <Text style={styles.userName}>
                  {booking.name}
                </Text>

                <Text style={styles.vehicleName}>
                  {booking.vehicle}
                </Text>
              </View>

              <View style={styles.upcomingBadge}>
                <Text style={styles.upcomingBadgeText}>
                  Upcoming
                </Text>
              </View>
            </View>

            <View style={styles.bookingDivider} />

            <View style={styles.bookingDetailRow}>
              <Text style={styles.detailLabel}>
                Date & Time
              </Text>

              <Text style={styles.detailValue}>
                {booking.date} · {booking.time}
              </Text>
            </View>

            <View style={styles.bookingDetailRow}>
              <Text style={styles.detailLabel}>
                Expected Amount
              </Text>

              <Text style={styles.amountText}>
                {booking.amount}
              </Text>
            </View>

            <Text
              style={{
                color: GREEN,
                fontSize: 11,
                fontWeight: "700",
                textAlign: "right",
                marginTop: 8,
              }}
            >
              View Details →
            </Text>
          </TouchableOpacity>
        ))}

        {/* RECENT BOOKINGS */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Recent Bookings
          </Text>

          <TouchableOpacity
            onPress={() => openTab("Bookings")}
          >
            <Text style={styles.sectionLink}>
              View All
            </Text>
          </TouchableOpacity>
        </View>

        {recentBookings.map((booking) => {
          const isExpanded =
            expandedBooking === booking.id;

          return (
            <View
              key={booking.id}
              style={styles.recentCard}
            >
              <TouchableOpacity
                style={styles.recentHeader}
                activeOpacity={0.8}
                onPress={() =>
                  setExpandedBooking(
                    isExpanded ? null : booking.id
                  )
                }
              >
                <View style={styles.avatar}>
                  <UserRound size={21} color={GREEN} />
                </View>

                <View style={styles.bookingUserInfo}>
                  <Text style={styles.userName}>
                    {booking.name}
                  </Text>

                  <Text style={styles.vehicleName}>
                    {booking.vehicle} · {booking.date}
                  </Text>
                </View>

                {isExpanded ? (
                  <ChevronUp size={22} color={GREEN} />
                ) : (
                  <ChevronDown size={22} color={GREEN} />
                )}
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.expandedDetails}>
                  <View style={styles.bookingDivider} />

                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.detailLabel}>
                      Booking ID
                    </Text>

                    <Text style={styles.detailValue}>
                      {booking.id}
                    </Text>
                  </View>

                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.detailLabel}>
                      Booking Status
                    </Text>

                    <Text style={styles.completedText}>
                      {booking.status}
                    </Text>
                  </View>

                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.detailLabel}>
                      Charging Time
                    </Text>

                    <Text style={styles.detailValue}>
                      {booking.time}
                    </Text>
                  </View>

                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.detailLabel}>
                      Duration
                    </Text>

                    <Text style={styles.detailValue}>
                      {booking.duration}
                    </Text>
                  </View>

                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.detailLabel}>
                      Units Used
                    </Text>

                    <Text style={styles.detailValue}>
                      {booking.units}
                    </Text>
                  </View>

                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.detailLabel}>
                      Amount
                    </Text>

                    <Text style={styles.amountText}>
                      {booking.amount}
                    </Text>
                  </View>

                  <View style={styles.bookingDetailRow}>
                    <Text style={styles.detailLabel}>
                      Payment
                    </Text>

                    <Text style={styles.completedText}>
                      {booking.payment}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          );
        })}

        {/* PENDING REQUESTS DROPDOWN */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Pending Requests
          </Text>

          <TouchableOpacity onPress={openPendingSummary}>
            <Text style={styles.sectionLink}>
              View All ({pendingCount})
            </Text>
          </TouchableOpacity>
        </View>

        {pendingRequests.length === 0 ? (
          <View style={styles.recentCard}>
            <Text style={styles.detailValue}>
              No booking requests available.
            </Text>
          </View>
        ) : (
          pendingRequests.map((request) => {
            const isExpanded =
              expandedRequest === request.id;

            return (
              <View
                key={request.id}
                style={styles.recentCard}
              >
                <TouchableOpacity
                  style={styles.recentHeader}
                  activeOpacity={0.8}
                  onPress={() =>
                    setExpandedRequest(
                      isExpanded ? null : request.id
                    )
                  }
                >
                  <View style={styles.avatar}>
                    <UserRound size={21} color={GREEN} />
                  </View>

                  <View style={styles.bookingUserInfo}>
                    <Text style={styles.userName}>
                      {request.name}
                    </Text>

                    <Text style={styles.vehicleName}>
                      {request.id} · {request.vehicle}
                    </Text>

                    <Text style={styles.amountText}>
                      {request.amount}
                    </Text>
                  </View>

                  <View
                    style={{
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color:
                          request.status === "Pending"
                            ? "#E99A27"
                            : request.status === "Accepted"
                              ? GREEN
                              : "#D9534F",
                      }}
                    >
                      {request.status}
                    </Text>

                    {isExpanded ? (
                      <ChevronUp size={22} color={GREEN} />
                    ) : (
                      <ChevronDown size={22} color={GREEN} />
                    )}
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.expandedDetails}>
                    <View style={styles.bookingDivider} />

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Booking ID
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.id}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Customer Name
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.name}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Phone Number
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.phone}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Vehicle
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.vehicle}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Date
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.date}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Charging Time
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.time}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Duration
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.duration}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Expected Units
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.units}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Expected Amount
                      </Text>

                      <Text style={styles.amountText}>
                        {request.amount}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Payment Method
                      </Text>

                      <Text style={styles.detailValue}>
                        {request.payment}
                      </Text>
                    </View>

                    <View style={styles.bookingDetailRow}>
                      <Text style={styles.detailLabel}>
                        Request Status
                      </Text>

                      <Text
                        style={{
                          fontWeight: "700",
                          color:
                            request.status === "Pending"
                              ? "#E99A27"
                              : request.status === "Accepted"
                                ? GREEN
                                : "#D9534F",
                        }}
                      >
                        {request.status}
                      </Text>
                    </View>

                    {request.status === "Pending" && (
                      <View
                        style={{
                          flexDirection: "row",
                          gap: 12,
                          marginTop: 18,
                        }}
                      >
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() =>
                            handleAccept(request.id)
                          }
                          style={{
                            flex: 1,
                            backgroundColor: GREEN,
                            paddingVertical: 13,
                            borderRadius: 10,
                            alignItems: "center",
                          }}
                        >
                          <Text
                            style={{
                              color: "#FFFFFF",
                              fontWeight: "700",
                              fontSize: 14,
                            }}
                          >
                            Accept
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() =>
                            handleReject(request.id)
                          }
                          style={{
                            flex: 1,
                            backgroundColor: "#FCEBEC",
                            paddingVertical: 13,
                            borderRadius: 10,
                            alignItems: "center",
                          }}
                        >
                          <Text
                            style={{
                              color: "#D9534F",
                              fontWeight: "700",
                              fontSize: 14,
                            }}
                          >
                            Reject
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}

                    {request.status !== "Pending" && (
                      <View
                        style={{
                          marginTop: 15,
                          padding: 12,
                          borderRadius: 10,
                          backgroundColor:
                            request.status === "Accepted"
                              ? "#EAF7EC"
                              : "#FCEBEC",
                        }}
                      >
                        <Text
                          style={{
                            textAlign: "center",
                            fontWeight: "700",
                            color:
                              request.status === "Accepted"
                                ? GREEN
                                : "#D9534F",
                          }}
                        >
                          {request.status === "Accepted"
                            ? "✓ Booking Accepted"
                            : "✕ Booking Rejected"}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}

        {/* CHARGING POINT INFORMATION */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            My Charging Point
          </Text>
        </View>

        <TouchableOpacity
          style={styles.stationCard}
          activeOpacity={0.8}
          onPress={() =>
            Alert.alert(
              "My Charging Point",
              "Station: Home EV Charging Point\n" +
                "Type: Household Charging Station\n" +
                "Power: 7.4 kW\n" +
                "Charger: AC Charger\n" +
                `Availability: ${isActive ? "Active" : "Inactive"}`
            )
          }
        >
          <View style={styles.stationIcon}>
            <Zap size={25} color={GREEN} />
          </View>

          <View style={styles.stationInfo}>
            <Text style={styles.stationName}>
              Home EV Charging Point
            </Text>

            <Text style={styles.stationDescription}>
              Household Charging Station
            </Text>

            <Text style={styles.stationPower}>
              7.4 kW · AC Charger
            </Text>
          </View>

          <ChevronRight size={20} color={MUTED} />
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* BOTTOM NAVIGATION */}

      <View style={styles.bottomNavigation}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => openTab("Home")}
        >
          <Home size={22} color={GREEN} />

          <Text
            style={[
              styles.navText,
              styles.activeNavText,
            ]}
          >
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => openTab("Bookings")}
        >
          <CalendarDays size={22} color="#87958D" />

          <Text style={styles.navText}>
            Bookings
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => openTab("Earnings")}
        >
          <Wallet size={22} color="#87958D" />

          <Text style={styles.navText}>
            Earnings
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => openTab("Analytics")}
        >
          <BarChart3 size={22} color="#87958D" />

          <Text style={styles.navText}>
            Analytics
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}