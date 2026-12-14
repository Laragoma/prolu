
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Modal,
  Pressable,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Circle, Line } from "react-native-svg";

import {
  Bell,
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
  Home,
  BatteryCharging,
  User,
  BarChart3,
  Fuel,
  Settings,
  Building2,
  ClipboardList,
} from "lucide-react-native";

// --------------------------------------------------
// COLORS
// --------------------------------------------------

const COLORS = {
  background: "#07130F",
  card: "#10221A",
  cardLight: "#142B20",
  green: "#A5F348",
  greenDark: "#72BD35",
  white: "#FFFFFF",
  text: "#EAF2EC",
  muted: "#82958A",
  border: "#243B2E",
  orange: "#F6A94B",
};

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type TabName =
  | "Home"
  | "Stations"
  | "Bookings"
  | "Earnings"
  | "Profile";

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function SupplierDashboard() {
  const [activeTab, setActiveTab] = useState<TabName>("Home");

  return (
    <SafeAreaView style={styles.outerContainer}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <View style={styles.pageContainer}>
        {activeTab === "Home" ? (
          <SupplierHome onNavigate={setActiveTab} />
        ) : (
          <View style={styles.blankPage} />
        )}

        {/* BOTTOM NAVIGATION */}
        <View style={styles.bottomNavigation}>
          <BottomTab
            label="Home"
            active={activeTab === "Home"}
            onPress={() => setActiveTab("Home")}
            icon={<Home size={20} />}
          />

          <BottomTab
            label="Stations"
            active={activeTab === "Stations"}
            onPress={() => setActiveTab("Stations")}
            icon={<Zap size={20} />}
          />

          <BottomTab
            label="Bookings"
            active={activeTab === "Bookings"}
            onPress={() => setActiveTab("Bookings")}
            icon={<CalendarDays size={20} />}
          />

          <BottomTab
            label="Earnings"
            active={activeTab === "Earnings"}
            onPress={() => setActiveTab("Earnings")}
            icon={<Wallet size={20} />}
          />

          <BottomTab
            label="Profile"
            active={activeTab === "Profile"}
            onPress={() => setActiveTab("Profile")}
            icon={<User size={20} />}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// HOME DASHBOARD
// --------------------------------------------------

function SupplierHome({
  onNavigate,
}: {
  onNavigate: (tab: TabName) => void;
}) {
  // CALENDAR STATE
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
              <Zap size={20} color={COLORS.background} />
            </View>

            <View>
              <Text style={styles.brandName}>EV CONNECT</Text>
              <Text style={styles.brandSubtitle}>SUPPLIER PORTAL</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.notificationButton}>
            <Bell size={19} color={COLORS.white} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* SUPPLIER PROFILE */}
        <LinearGradient
          colors={["#183C27", "#10251A"]}
          style={styles.profileCard}
        >
          <View style={styles.profileTop}>
            <View style={styles.profileIcon}>
              <Building2 size={23} color={COLORS.green} />
            </View>

            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>Active</Text>
            </View>
          </View>

          <Text style={styles.supplierName}>MSR Cosmos</Text>

          <View style={styles.locationRow}>
            <MapPin size={13} color={COLORS.muted} />
            <Text style={styles.locationText}>
              Hyderabad, Telangana
            </Text>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.supplierIdRow}>
            <Text style={styles.supplierIdLabel}>SUPPLIER ID</Text>
            <Text style={styles.supplierIdValue}>SUP-0027</Text>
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
            <CalendarDays size={13} color={COLORS.green} />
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
              {/* CALENDAR HEADER */}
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

              {/* MONTH NAVIGATION */}
              <View style={styles.monthNavigation}>
                <TouchableOpacity
                  style={styles.monthArrow}
                  onPress={() => changeMonth(-1)}
                >
                  <ChevronLeft
                    size={20}
                    color={COLORS.green}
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
                    color={COLORS.green}
                  />
                </TouchableOpacity>
              </View>

              {/* WEEKDAYS */}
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

              {/* CALENDAR DATES */}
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
                                  color: COLORS.green,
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

              {/* CALENDAR FOOTER */}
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
            value="12"
            subtitle="Across locations"
            icon={<Zap size={19} color={COLORS.green} />}
          />

          <StatCard
            title="Total Bookings"
            value="124"
            subtitle="+12 this week"
            icon={<CarFront size={19} color={COLORS.green} />}
          />

          <StatCard
            title="Total Earnings"
            value="₹24,850"
            subtitle="This month"
            icon={<Wallet size={19} color={COLORS.green} />}
          />

          <StatCard
            title="Average Rating"
            value="4.8"
            subtitle="Customer rating"
            icon={<Star size={19} color={COLORS.orange} />}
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
            onPress={() => onNavigate("Earnings")}
            style={styles.viewAllButton}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ChevronRight size={14} color={COLORS.green} />
          </TouchableOpacity>
        </View>

        <View style={styles.chartCard}>
          <View style={styles.chartTop}>
            <View>
              <Text style={styles.chartAmount}>₹24,850</Text>
              <Text style={styles.chartLabel}>Total earnings</Text>
            </View>

            <View style={styles.growthBadge}>
              <TrendingUp size={13} color={COLORS.green} />
              <Text style={styles.growthText}>+18.5%</Text>
            </View>
          </View>

          <View style={styles.chartContainer}>
            <Svg
              width="100%"
              height="130"
              viewBox="0 0 320 130"
            >
              <Line
                x1="0"
                y1="25"
                x2="320"
                y2="25"
                stroke={COLORS.border}
                strokeWidth="1"
              />
              <Line
                x1="0"
                y1="65"
                x2="320"
                y2="65"
                stroke={COLORS.border}
                strokeWidth="1"
              />
              <Line
                x1="0"
                y1="105"
                x2="320"
                y2="105"
                stroke={COLORS.border}
                strokeWidth="1"
              />

              <Path
                d="M0 95 C25 85 35 70 60 78 S95 55 120 65 S155 35 180 50 S220 25 240 38 S280 15 320 20"
                stroke={COLORS.green}
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />

              <Circle
                cx="320"
                cy="20"
                r="4"
                fill={COLORS.green}
              />
            </Svg>
          </View>

          <View style={styles.chartMonths}>
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
              (day) => (
                <Text key={day} style={styles.chartMonthText}>
                  {day}
                </Text>
              )
            )}
          </View>
        </View>

        {/* QUICK ACTIONS */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <Text style={styles.sectionSubtitle}>
              Manage your business
            </Text>
          </View>
        </View>

        <View style={styles.quickActions}>
          <QuickAction
            title="Add Station"
            icon={<Plus size={20} color={COLORS.green} />}
            onPress={() => onNavigate("Stations")}
          />

          <QuickAction
            title="Bookings"
            icon={<ClipboardList size={20} color={COLORS.green} />}
            onPress={() => onNavigate("Bookings")}
          />

          <QuickAction
            title="Earnings"
            icon={<BarChart3 size={20} color={COLORS.green} />}
            onPress={() => onNavigate("Earnings")}
          />

          <QuickAction
            title="Manage"
            icon={<Settings size={20} color={COLORS.green} />}
            onPress={() => onNavigate("Stations")}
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
            onPress={() => onNavigate("Bookings")}
            style={styles.viewAllButton}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ChevronRight size={14} color={COLORS.green} />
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
            <Text style={styles.sectionTitle}>Station Status</Text>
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
                color={COLORS.green}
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

            <Text style={styles.stationStatusNumber}>08</Text>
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

            <Text style={styles.stationStatusNumber}>04</Text>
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
      ? COLORS.green
      : status === "Active"
      ? "#56B9F5"
      : COLORS.orange;

  return (
    <View style={styles.bookingItem}>
      <View style={styles.bookingAvatar}>
        <User size={18} color={COLORS.green} />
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

// --------------------------------------------------
// BOTTOM NAVIGATION TAB
// --------------------------------------------------

function BottomTab({
  label,
  active,
  icon,
  onPress,
}: {
  label: string;
  active: boolean;
  icon: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.bottomTab}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View>
        {React.isValidElement(icon)
          ? React.cloneElement(
              icon as React.ReactElement<any>,
              {
                color: active ? COLORS.green : COLORS.muted,
              }
            )
          : icon}
      </View>

      <Text
        style={[
          styles.bottomTabLabel,
          active && styles.bottomTabLabelActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  // MAIN PAGE WIDTH
  outerContainer: {
    flex: 1,
    width: "100%",
    backgroundColor: COLORS.background,
    alignItems: "center",
  },

  pageContainer: {
    flex: 1,
    width: "100%",
    maxWidth: 390,
    alignSelf: "center",
    backgroundColor: COLORS.background,
    overflow: "hidden",
  },

  homeWrapper: {
    flex: 1,
    width: "100%",
  },

  homeScroll: {
    flex: 1,
    width: "100%",
  },

  homeContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },

  // HEADER
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  logo: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },

  brandName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1,
  },

  brandSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 3,
  },

  notificationButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },

  notificationDot: {
    position: "absolute",
    right: 9,
    top: 8,
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.green,
  },

  // PROFILE
  profileCard: {
    borderRadius: 17,
    padding: 17,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#285238",
  },

  profileTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  profileIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#25472F",
    alignItems: "center",
    justifyContent: "center",
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#203D29",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
    backgroundColor: COLORS.green,
  },

  activeText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "700",
  },

  supplierName: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 13,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 5,
  },

  locationText: {
    color: COLORS.muted,
    fontSize: 11,
  },

  profileDivider: {
    height: 1,
    backgroundColor: "#31513A",
    marginVertical: 14,
  },

  supplierIdRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  supplierIdLabel: {
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 1,
  },

  supplierIdValue: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "700",
  },

  // WELCOME
  welcomeSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  welcomeTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
  },

  welcomeSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },

  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.card,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
  },

  dateText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "600",
  },

  // CALENDAR MODAL
  calendarOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  calendarModal: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#10221A",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#31513A",
    padding: 18,
  },

  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  calendarTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "800",
  },

  closeButton: {
    padding: 5,
  },

  calendarClose: {
    color: COLORS.muted,
    fontSize: 20,
  },

  monthNavigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  monthArrow: {
    width: 35,
    height: 35,
    borderRadius: 9,
    backgroundColor: "#203D29",
    justifyContent: "center",
    alignItems: "center",
  },

  monthTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },

  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  calendarCell: {
    width: "14.2857%",
    height: 42,
    justifyContent: "center",
    alignItems: "center",
  },

  weekdayText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
  },

  calendarDay: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  calendarDayText: {
    color: COLORS.text,
    fontSize: 12,
  },

  selectedCalendarDay: {
    backgroundColor: COLORS.green,
  },

  selectedCalendarDayText: {
    color: COLORS.background,
    fontWeight: "800",
  },

  todayCalendarDay: {
    borderWidth: 1,
    borderColor: COLORS.green,
  },

  calendarTodayButton: {
    backgroundColor: COLORS.green,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 18,
  },

  calendarTodayButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: "800",
  },

  // STATISTICS
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginBottom: 23,
  },

  statCard: {
    width: "48%",
    backgroundColor: COLORS.card,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    minHeight: 128,
  },

  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: COLORS.cardLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  statTitle: {
    color: COLORS.muted,
    fontSize: 10,
  },

  statValue: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "800",
    marginTop: 5,
  },

  statSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 4,
  },

  // SECTION HEADERS
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 3,
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },

  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  viewAllText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "700",
  },

  // CHART
  chartCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 22,
  },

  chartTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  chartAmount: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "800",
  },

  chartLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },

  growthBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#203D29",
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  growthText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "700",
  },

  chartContainer: {
    marginTop: 15,
    width: "100%",
  },

  chartMonths: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },

  chartMonthText: {
    color: COLORS.muted,
    fontSize: 9,
  },

  // QUICK ACTIONS
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 23,
    gap: 7,
  },

  quickAction: {
    flex: 1,
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 3,
  },

  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.cardLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 7,
  },

  quickActionText: {
    color: COLORS.text,
    fontSize: 9,
    fontWeight: "600",
    textAlign: "center",
  },

  // BOOKINGS
  bookingsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    marginBottom: 22,
  },

  bookingItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 14,
    gap: 10,
  },

  bookingAvatar: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.cardLight,
    alignItems: "center",
    justifyContent: "center",
  },

  bookingInfo: {
    flex: 1,
  },

  bookingName: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
  },

  bookingStation: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 4,
  },

  bookingTime: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 4,
  },

  bookingAmount: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "800",
  },

  bookingStatus: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginTop: 6,
  },

  bookingStatusText: {
    fontSize: 8,
    fontWeight: "700",
  },

  bookingDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  // STATION STATUS
  stationStatusCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    marginBottom: 10,
  },

  stationStatusItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 10,
  },

  stationStatusIcon: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: COLORS.cardLight,
    alignItems: "center",
    justifyContent: "center",
  },

  stationStatusInfo: {
    flex: 1,
  },

  stationStatusTitle: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
  },

  stationStatusSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 3,
  },

  stationStatusNumber: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: "800",
  },

  // BLANK PAGES
  blankPage: {
    flex: 1,
    width: "100%",
    backgroundColor: COLORS.background,
  },

  // BOTTOM NAVIGATION
  bottomNavigation: {
    width: "100%",
    height: 66,
    backgroundColor: "#0B1B13",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 4,
  },

  bottomTab: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  bottomTabLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "500",
  },

  bottomTabLabelActive: {
    color: COLORS.green,
    fontWeight: "800",
  },
});
