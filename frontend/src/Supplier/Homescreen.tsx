
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Modal,
  Pressable,
  Alert,
} from "react-native";
import {MessageSquare} from "lucide-react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Circle, Line } from "react-native-svg";

import {
  Bell,
  UserRound,
  MapPin,
  ChevronRight,
  ChevronLeft,
  CalendarDays,
  Wallet,
  Star,
  TrendingUp,
  CarFront,
  Plus,
  Zap,
  BatteryCharging,
  User,
  BarChart3,
  Fuel,
  Settings,
  Building2,
  ClipboardList,
} from "lucide-react-native";

import { styles } from "./HomeScreen.styles";
import {
  getMyProfile,
  getReviewSummary,
  listMyStations,
  listSupplierBookings,
  type SupplierBooking,
  type SupplierProfile,
} from "../services/api/supplier";

// --------------------------------------------------
// COLORS
// --------------------------------------------------

const COLORS = {
  background: "#F6FBF6",
  card: "#FFFFFF",
  cardLight: "#EAF7EC",
  green: "#55B96B",
  greenDark: "#3F8F50",
  white: "#FFFFFF",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  orange: "#E99A3D",
};

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function SupplierDashboard() {
  return (
    <SafeAreaView style={styles.outerContainer}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
        translucent={false}
      />

      <View style={styles.pageContainer}>
        <SupplierHome />
      </View>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// NAVIGATION PATHS
// --------------------------------------------------

const SUPPLIER_ROUTES = {
  stations: "/Supplier/stations",
  bookings: "/Supplier/bookings",
  earnings: "/Supplier/earnings",
  addStation: "/Supplier/stations",
  profile: "/Supplier/profile",
  reviews: "/Supplier/reviews",
} as const;

// --------------------------------------------------
// HOME DASHBOARD
// --------------------------------------------------

function SupplierHome() {
  const router = useRouter();

  const [profile, setProfile] = useState<SupplierProfile | null>(null);
  const [stationCount, setStationCount] = useState(0);
  const [bookings, setBookings] = useState<SupplierBooking[]>([]);
  const [rating, setRating] = useState({ average: 0, total: 0 });

  useFocusEffect(
    useCallback(() => {
      // Each part loads on its own, so one failure does not blank the others.
      getMyProfile().then(setProfile).catch(() => {});
      listMyStations().then((data) => setStationCount(data.length)).catch(() => {});
      listSupplierBookings().then(setBookings).catch(() => {});
      getReviewSummary().then(setRating).catch(() => {});
    }, [])
  );

  const liveBookings = bookings.filter((b) => b.bookingStatus !== "cancelled");
  const bookedValue = `₹${liveBookings
    .reduce((total, b) => total + b.amount, 0)
    .toLocaleString("en-IN")}`;

  // --------------------------------------------------
  // NAVIGATION FUNCTIONS
  // --------------------------------------------------

  const openStations = () => {
    router.push(SUPPLIER_ROUTES.stations as any);
  };

  const openBookings = () => {
    router.push(SUPPLIER_ROUTES.bookings as any);
  };

  const openEarnings = () => {
    router.push(SUPPLIER_ROUTES.earnings as any);
  };

  const openAddStation = () => {
    router.push(SUPPLIER_ROUTES.addStation as any);
  };

  const openProfile = () => {
    router.push(SUPPLIER_ROUTES.profile as any);
  };

  const openReviews = () => {
  router.push(SUPPLIER_ROUTES.reviews as any);
};

  // --------------------------------------------------
  // HEADER ACTIONS
  // --------------------------------------------------

  const openNotifications = () => {
    Alert.alert(
      "Notifications",
      "You don't have any new notifications right now."
    );
  };

  // --------------------------------------------------
  // CALENDAR STATE
  // --------------------------------------------------

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [displayMonth, setDisplayMonth] = useState(new Date());
  const [calendarVisible, setCalendarVisible] = useState(false);

  const year = displayMonth.getFullYear();
  const month = displayMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = Array.from(
    {
      length: Math.ceil((firstDay + daysInMonth) / 7) * 7,
    },
    (_, index) => {
      const day = index - firstDay + 1;
      return day > 0 && day <= daysInMonth ? day : null;
    }
  );

  const today = new Date();

  const isSameDay = (a: Date, b: Date) =>
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear();

  const changeMonth = (amount: number) => {
    setDisplayMonth(new Date(year, month + amount, 1));
  };

  const selectDate = (day: number) => {
    setSelectedDate(new Date(year, month, day));
    setCalendarVisible(false);
  };

  const dateLabel = isSameDay(selectedDate, today)
    ? "Today"
    : selectedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });

  const openCalendar = () => {
    setDisplayMonth(
      new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        1
      )
    );
    setCalendarVisible(true);
  };

  const goToToday = () => {
    const currentDate = new Date();
    setSelectedDate(currentDate);
    setDisplayMonth(currentDate);
    setCalendarVisible(false);
  };

  // --------------------------------------------------
  // DASHBOARD UI
  // --------------------------------------------------

  return (
    <View style={styles.homeWrapper}>
      <ScrollView
        style={styles.homeScroll}
        contentContainerStyle={styles.homeContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logo}>
              <Zap size={20} color={COLORS.white} />
            </View>

            <View>
              <Text style={styles.brandName}>EV CONNECT</Text>
              <Text style={styles.brandSubtitle}>
                SUPPLIER PORTAL
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={openNotifications}
              activeOpacity={0.7}
            >
              <Bell size={19} color={COLORS.greenDark} />
              <View style={styles.notificationDot} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={openProfile}
              activeOpacity={0.7}
            >
              <UserRound size={19} color={COLORS.greenDark} />
            </TouchableOpacity>
          </View>
        </View>

        {/* SUPPLIER BUSINESS CARD */}

        <LinearGradient
          colors={["#FFFFFF", "#EAF7EC"]}
          style={styles.profileCard}
        >
          <View style={styles.profileTop}>
            <View style={styles.profileIcon}>
              <Building2 size={23} color={COLORS.greenDark} />
            </View>

            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>Active</Text>
            </View>
          </View>

          <Text style={styles.supplierName}>{profile?.name ?? "..."}</Text>

          <View style={styles.locationRow}>
            <MapPin size={13} color={COLORS.muted} />
            <Text style={styles.locationText}>
              {profile?.city || profile?.currentAddress || "Address not provided"}
            </Text>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.supplierIdRow}>
            <Text style={styles.supplierIdLabel}>SUPPLIER ID</Text>
            <Text style={styles.supplierIdValue}>{profile?.supplierId}</Text>
          </View>
        </LinearGradient>

        {/* WELCOME AND CALENDAR */}

        <View style={styles.welcomeSection}>
          <View>
            <Text style={styles.welcomeTitle}>Dashboard</Text>
            <Text style={styles.welcomeSubtitle}>
              Here's your business overview
            </Text>
          </View>

          <TouchableOpacity
            style={styles.dateBadge}
            activeOpacity={0.7}
            onPress={openCalendar}
          >
            <CalendarDays
              size={13}
              color={COLORS.greenDark}
            />
            <Text style={styles.dateText}>{dateLabel}</Text>
          </TouchableOpacity>
        </View>

        {/* CALENDAR MODAL */}

        <Modal
          visible={calendarVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setCalendarVisible(false)}
        >
          <Pressable
            style={styles.calendarOverlay}
            onPress={() => setCalendarVisible(false)}
          >
            <Pressable
              style={styles.calendarModal}
              onPress={(event) => event.stopPropagation()}
            >
              <View style={styles.calendarHeader}>
                <Text style={styles.calendarTitle}>
                  Select Date
                </Text>

                <TouchableOpacity
                  onPress={() => setCalendarVisible(false)}
                  style={styles.closeButton}
                >
                  <Text style={styles.calendarClose}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.monthNavigation}>
                <TouchableOpacity
                  style={styles.monthArrow}
                  onPress={() => changeMonth(-1)}
                >
                  <ChevronLeft
                    size={20}
                    color={COLORS.greenDark}
                  />
                </TouchableOpacity>

                <Text style={styles.monthTitle}>
                  {displayMonth.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </Text>

                <TouchableOpacity
                  style={styles.monthArrow}
                  onPress={() => changeMonth(1)}
                >
                  <ChevronRight
                    size={20}
                    color={COLORS.greenDark}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.calendarGrid}>
                {[
                  "Sun",
                  "Mon",
                  "Tue",
                  "Wed",
                  "Thu",
                  "Fri",
                  "Sat",
                ].map((day) => (
                  <View
                    key={day}
                    style={styles.calendarCell}
                  >
                    <Text style={styles.weekdayText}>
                      {day}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.calendarGrid}>
                {calendarDays.map((day, index) => {
                  const date = day
                    ? new Date(year, month, day)
                    : null;

                  const selected =
                    date !== null &&
                    isSameDay(date, selectedDate);

                  const isToday =
                    date !== null &&
                    isSameDay(date, today);

                  return (
                    <View
                      key={index}
                      style={styles.calendarCell}
                    >
                      {day !== null && (
                        <TouchableOpacity
                          style={[
                            styles.calendarDay,
                            selected &&
                              styles.selectedCalendarDay,
                            isToday &&
                              !selected &&
                              styles.todayCalendarDay,
                          ]}
                          onPress={() => selectDate(day)}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.calendarDayText,
                              selected &&
                                styles.selectedCalendarDayText,
                              isToday &&
                                !selected && {
                                  color: COLORS.greenDark,
                                },
                            ]}
                          >
                            {day}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  );
                })}
              </View>

              <TouchableOpacity
                style={styles.calendarTodayButton}
                onPress={goToToday}
              >
                <Text style={styles.calendarTodayButtonText}>
                  Go to Today
                </Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>

        {/* STATISTICS */}

        <View style={styles.statsGrid}>
          <StatCard
            title="Total Stations"
            value={String(stationCount)}
            subtitle="Added by you"
            icon={
              <Zap size={19} color={COLORS.greenDark} />
            }
          />

          <StatCard
            title="Total Bookings"
            value={String(liveBookings.length)}
            subtitle="Not cancelled"
            icon={
              <CarFront size={19} color={COLORS.greenDark} />
            }
          />

          <StatCard
            title="Booked Value"
            value={bookedValue}
            subtitle="Payment pending"
            icon={
              <Wallet size={19} color={COLORS.greenDark} />
            }
          />

          <StatCard
            title="Average Rating"
            value={rating.total ? String(rating.average) : "-"}
            subtitle={`${rating.total} reviews`}
            icon={
              <Star size={19} color={COLORS.orange} />
            }
          />
        </View>

        {/* EARNINGS OVERVIEW */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Earnings Overview
            </Text>
            <Text style={styles.sectionSubtitle}>
              Your revenue performance
            </Text>
          </View>

          <TouchableOpacity
            onPress={openEarnings}
            style={styles.viewAllButton}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ChevronRight
              size={14}
              color={COLORS.greenDark}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.chartCard}>
          <View style={styles.chartTop}>
            <View>
              <Text style={styles.chartAmount}>{bookedValue}</Text>
              <Text style={styles.chartLabel}>
                Booked, not yet paid. Earnings start when payments are added.
              </Text>
            </View>
          </View>
        </View>

        {/* QUICK ACTIONS */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Quick Actions
            </Text>
            <Text style={styles.sectionSubtitle}>
              Manage your business
            </Text>
          </View>
        </View>

        <View style={styles.quickActions}>
          <QuickAction
            title="Add Station"
            icon={
              <Plus size={20} color={COLORS.greenDark} />
            }
            onPress={openAddStation}
          />

          <QuickAction
            title="Bookings"
            icon={
              <ClipboardList
                size={20}
                color={COLORS.greenDark}
              />
            }
            onPress={openBookings}
          />

          <QuickAction
            title="Earnings"
            icon={
              <BarChart3
                size={20}
                color={COLORS.greenDark}
              />
            }
            onPress={openEarnings}
          />

          <QuickAction
            title="Manage"
            icon={
              <Settings
                size={20}
                color={COLORS.greenDark}
              />
            }
            onPress={openStations}
          />
          <QuickAction
  title="Reviews"
  icon={
    <MessageSquare
      size={20}
      color={COLORS.greenDark}
    />
  }
  onPress={openReviews}
/>
        </View>

        {/* RECENT BOOKINGS */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Recent Bookings
            </Text>
            <Text style={styles.sectionSubtitle}>
              Latest customer activity
            </Text>
          </View>

          <TouchableOpacity
            onPress={openBookings}
            style={styles.viewAllButton}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ChevronRight
              size={14}
              color={COLORS.greenDark}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.bookingsCard}>
          <BookingItem
            name="Rahul Sharma"
            station="MSR Charging Hub"
            time="Today, 10:30 AM"
            amount="₹250"
            status="Completed"
          />

          <View style={styles.bookingDivider} />

          <BookingItem
            name="Priya Reddy"
            station="MSR Cosmos Station"
            time="Today, 11:45 AM"
            amount="₹180"
            status="Active"
          />

          <View style={styles.bookingDivider} />

          <BookingItem
            name="Arjun Kumar"
            station="MSR Charging Hub"
            time="Today, 12:15 PM"
            amount="₹320"
            status="Pending"
          />
        </View>

        {/* STATION STATUS */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Station Status
            </Text>
            <Text style={styles.sectionSubtitle}>
              Current availability
            </Text>
          </View>
        </View>

        <View style={styles.stationStatusCard}>
          <View style={styles.stationStatusItem}>
            <View style={styles.stationStatusIcon}>
              <BatteryCharging
                size={19}
                color={COLORS.greenDark}
              />
            </View>

            <View style={styles.stationStatusInfo}>
              <Text style={styles.stationStatusTitle}>
                Available
              </Text>
              <Text style={styles.stationStatusSubtitle}>
                Ready for charging
              </Text>
            </View>

            <Text style={styles.stationStatusNumber}>
              08
            </Text>
          </View>

          <View style={styles.bookingDivider} />

          <View style={styles.stationStatusItem}>
            <View style={styles.stationStatusIcon}>
              <Fuel size={19} color={COLORS.orange} />
            </View>

            <View style={styles.stationStatusInfo}>
              <Text style={styles.stationStatusTitle}>
                Occupied
              </Text>
              <Text style={styles.stationStatusSubtitle}>
                Currently in use
              </Text>
            </View>

            <Text style={styles.stationStatusNumber}>
              04
            </Text>
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
}) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>{icon}</View>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statSubtitle}>{subtitle}</Text>
    </View>
  );
}

// --------------------------------------------------
// QUICK ACTION
// --------------------------------------------------

function QuickAction({
  title,
  icon,
  onPress,
}: {
  title: string;
  icon: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.quickAction}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.quickActionIcon}>{icon}</View>
      <Text style={styles.quickActionText}>{title}</Text>
    </TouchableOpacity>
  );
}

// --------------------------------------------------
// BOOKING ITEM
// --------------------------------------------------

function BookingItem({
  name,
  station,
  time,
  amount,
  status,
}: {
  name: string;
  station: string;
  time: string;
  amount: string;
  status: string;
}) {
  const statusColor =
    status === "Completed"
      ? COLORS.greenDark
      : status === "Active"
      ? "#3195C8"
      : COLORS.orange;

  return (
    <View style={styles.bookingItem}>
      <View style={styles.bookingAvatar}>
        <User size={18} color={COLORS.greenDark} />
      </View>

      <View style={styles.bookingInfo}>
        <Text style={styles.bookingName}>{name}</Text>
        <Text style={styles.bookingStation}>{station}</Text>
        <Text style={styles.bookingTime}>{time}</Text>

        <View
          style={[
            styles.bookingStatus,
            { borderColor: statusColor },
          ]}
        >
          <Text
            style={[
              styles.bookingStatusText,
              { color: statusColor },
            ]}
          >
            {status}
          </Text>
        </View>
      </View>

      <Text style={styles.bookingAmount}>{amount}</Text>
    </View>
  );
}