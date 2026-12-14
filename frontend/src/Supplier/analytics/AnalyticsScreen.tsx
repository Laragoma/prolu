import React, { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  Pressable,
} from "react-native";

import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  BatteryCharging,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Clock3,
  CreditCard,
  Download,
  FileText,
  MapPin,
  TrendingUp,
  Users,
  UserPlus,
  Wallet,
  Zap,
} from "lucide-react-native";

// ==========================================
// COLORS
// ==========================================

const GREEN = "#55B96B";
const DARK_GREEN = "#16833B";
const LIGHT_GREEN = "#E9F8ED";
const BG = "#F5FAF6";
const TEXT = "#193B26";
const MUTED = "#839187";
const BORDER = "#E3EEE5";

// ==========================================
// TYPES
// ==========================================

type PageKey =
  | "dashboard"
  | "revenue"
  | "bookings"
  | "stations"
  | "energy"
  | "customers"
  | "peak"
  | "payments"
  | "growth"
  | "reports";

type Metric = {
  label: string;
  value: string;
  change?: string;
  icon: any;
};

type Info = {
  title: string;
  subtitle: string;
  value: string;
};

type PageContent = {
  metrics: Metric[];
  chartTitle: string;
  chartValues: number[];
  chartLabels: string[];
  sectionTitle: string;
  rows: Info[];
};

// ==========================================
// ANALYTICS PAGES
// ==========================================

const pages: {
  key: PageKey;
  title: string;
  subtitle: string;
  icon: any;
}[] = [
  {
    key: "revenue",
    title: "Revenue Performance",
    subtitle: "Track your revenue and earnings",
    icon: Wallet,
  },
  {
    key: "bookings",
    title: "Booking Performance",
    subtitle: "Monitor booking activity",
    icon: CalendarDays,
  },
  {
    key: "stations",
    title: "Station Performance",
    subtitle: "Check station utilization",
    icon: MapPin,
  },
  {
    key: "energy",
    title: "Energy Performance",
    subtitle: "Monitor energy consumption",
    icon: Zap,
  },
  {
    key: "customers",
    title: "Customer Performance",
    subtitle: "Understand customer activity",
    icon: Users,
  },
  {
    key: "peak",
    title: "Peak Hours Analysis",
    subtitle: "Identify your busiest hours",
    icon: Clock3,
  },
  {
    key: "payments",
    title: "Payment Performance",
    subtitle: "Review payment transactions",
    icon: CreditCard,
  },
  {
    key: "growth",
    title: "Business Growth",
    subtitle: "Track your business growth",
    icon: TrendingUp,
  },
  {
    key: "reports",
    title: "Reports & Downloads",
    subtitle: "Download business reports",
    icon: FileText,
  },
];

// ==========================================
// REPORTS DATA
// ==========================================

const reports = [
  {
    title: "Revenue Report",
    subtitle: "Revenue performance summary",
    value: "PDF",
  },
  {
    title: "Booking Report",
    subtitle: "Booking activity summary",
    value: "PDF",
  },
  {
    title: "Station Report",
    subtitle: "Station utilization summary",
    value: "PDF",
  },
  {
    title: "Energy Report",
    subtitle: "Energy consumption summary",
    value: "Excel",
  },
];

const weekLabels = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

// ==========================================
// ANALYTICS DATA
// ==========================================

const content: Record<string, PageContent> = {
  revenue: {
    metrics: [
      {
        label: "Total Revenue",
        value: "₹48,750",
        change: "+12%",
        icon: Wallet,
      },
      {
        label: "Average Daily",
        value: "₹1,625",
        change: "+8%",
        icon: TrendingUp,
      },
    ],
    chartTitle: "Revenue Trend",
    chartValues: [35, 55, 45, 70, 62, 85, 100],
    chartLabels: weekLabels,
    sectionTitle: "Revenue Breakdown",
    rows: [
      {
        title: "Charging Revenue",
        subtitle: "Charging sessions",
        value: "70%",
      },
      {
        title: "Idle Fees",
        subtitle: "Idle time charges",
        value: "20%",
      },
      {
        title: "Other Revenue",
        subtitle: "Additional charges",
        value: "10%",
      },
    ],
  },

  bookings: {
    metrics: [
      {
        label: "Total Bookings",
        value: "1,248",
        change: "+8%",
        icon: CalendarDays,
      },
      {
        label: "Successful",
        value: "1,120",
        change: "+12%",
        icon: CheckCircle2,
      },
    ],
    chartTitle: "Booking Trend",
    chartValues: [40, 55, 48, 72, 64, 85, 100],
    chartLabels: weekLabels,
    sectionTitle: "Booking Status",
    rows: [
      {
        title: "Successful Bookings",
        subtitle: "Completed sessions",
        value: "1,120",
      },
      {
        title: "Cancelled",
        subtitle: "Cancelled bookings",
        value: "98",
      },
      {
        title: "Pending",
        subtitle: "Awaiting confirmation",
        value: "30",
      },
    ],
  },

  stations: {
    metrics: [
      {
        label: "Total Stations",
        value: "5",
        change: "+1",
        icon: MapPin,
      },
      {
        label: "Active Stations",
        value: "4",
        change: "80%",
        icon: Zap,
      },
    ],
    chartTitle: "Station Utilization",
    chartValues: [78, 65, 92, 55, 85, 70, 90],
    chartLabels: weekLabels,
    sectionTitle: "Top Stations",
    rows: [
      {
        title: "MSR Cosmos",
        subtitle: "92% utilization",
        value: "92%",
      },
      {
        title: "Hyderabad Central",
        subtitle: "85% utilization",
        value: "85%",
      },
      {
        title: "Madhapur Station",
        subtitle: "78% utilization",
        value: "78%",
      },
    ],
  },

  energy: {
    metrics: [
      {
        label: "Total Energy Delivered",
        value: "8,920 kWh",
        change: "+10%",
        icon: Zap,
      },
      {
        label: "Average Daily",
        value: "297 kWh",
        change: "+6%",
        icon: BatteryCharging,
      },
    ],
    chartTitle: "Energy Consumption",
    chartValues: [35, 50, 45, 65, 72, 85, 100],
    chartLabels: weekLabels,
    sectionTitle: "Energy by Station",
    rows: [
      {
        title: "MSR Cosmos",
        subtitle: "Hyderabad",
        value: "3,200 kWh",
      },
      {
        title: "Hyderabad Central",
        subtitle: "Hyderabad",
        value: "2,100 kWh",
      },
      {
        title: "Madhapur Station",
        subtitle: "Hyderabad",
        value: "1,850 kWh",
      },
    ],
  },

  customers: {
    metrics: [
      {
        label: "Total Customers",
        value: "12,480",
        change: "+15%",
        icon: Users,
      },
      {
        label: "New Customers",
        value: "2,150",
        change: "+18%",
        icon: UserPlus,
      },
    ],
    chartTitle: "Customer Growth",
    chartValues: [25, 38, 45, 58, 65, 82, 100],
    chartLabels: weekLabels,
    sectionTitle: "Customer Summary",
    rows: [
      {
        title: "New Customers",
        subtitle: "First-time customers",
        value: "40%",
      },
      {
        title: "Returning Customers",
        subtitle: "Repeat customers",
        value: "60%",
      },
    ],
  },

  peak: {
    metrics: [
      {
        label: "Peak Hours",
        value: "6 PM - 9 PM",
        change: "Daily",
        icon: Clock3,
      },
      {
        label: "Peak Day",
        value: "Saturday",
        change: "+20%",
        icon: CalendarDays,
      },
    ],
    chartTitle: "Hourly Demand",
    chartValues: [15, 20, 25, 35, 55, 85, 100, 75],
    chartLabels: [
      "6A",
      "8A",
      "10A",
      "12P",
      "2P",
      "4P",
      "6P",
      "8P",
    ],
    sectionTitle: "Peak Hour Summary",
    rows: [
      {
        title: "Evening Peak",
        subtitle: "6 PM - 9 PM",
        value: "High",
      },
      {
        title: "Morning Demand",
        subtitle: "8 AM - 11 AM",
        value: "Medium",
      },
      {
        title: "Afternoon Demand",
        subtitle: "12 PM - 4 PM",
        value: "Low",
      },
    ],
  },

  payments: {
    metrics: [
      {
        label: "Total Payments",
        value: "₹48,750",
        change: "+12%",
        icon: CreditCard,
      },
      {
        label: "Successful",
        value: "1,120",
        change: "+10%",
        icon: CheckCircle2,
      },
    ],
    chartTitle: "Payment Trend",
    chartValues: [35, 50, 45, 70, 60, 85, 100],
    chartLabels: weekLabels,
    sectionTitle: "Payment Methods",
    rows: [
      {
        title: "UPI",
        subtitle: "Digital payments",
        value: "60%",
      },
      {
        title: "Credit / Debit Card",
        subtitle: "Card payments",
        value: "25%",
      },
      {
        title: "Wallet",
        subtitle: "Wallet payments",
        value: "15%",
      },
    ],
  },

  growth: {
    metrics: [
      {
        label: "Revenue Growth",
        value: "+32%",
        change: "This year",
        icon: TrendingUp,
      },
      {
        label: "Customer Growth",
        value: "+35%",
        change: "This year",
        icon: Users,
      },
    ],
    chartTitle: "Business Growth",
    chartValues: [25, 35, 42, 58, 70, 82, 100],
    chartLabels: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
    ],
    sectionTitle: "Growth Summary",
    rows: [
      {
        title: "Revenue Growth",
        subtitle: "Compared to previous period",
        value: "+32%",
      },
      {
        title: "Booking Growth",
        subtitle: "Compared to previous period",
        value: "+28%",
      },
      {
        title: "Customer Growth",
        subtitle: "Compared to previous period",
        value: "+35%",
      },
    ],
  },
};

// ==========================================
// HEADER
// BACK ARROW ON ALL PAGES
// GIFT ICON REMOVED
// ==========================================

function Header({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.headerBack}
        onPress={onBack}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <ArrowLeft size={21} color="#FFFFFF" />
      </TouchableOpacity>

      <View style={styles.headerText}>
        <Text style={styles.headerTitle}>
          {title}
        </Text>

        <Text style={styles.headerSubtitle}>
          Supplier business overview
        </Text>
      </View>
    </View>
  );
}

// ==========================================
// DATE FORMAT
// ==========================================

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ==========================================
// CALENDAR PICKER
// ==========================================

function CalendarPicker({
  visible,
  selectedDate,
  onClose,
  onSelect,
}: {
  visible: boolean;
  selectedDate: Date;
  onClose: () => void;
  onSelect: (date: Date) => void;
}) {
  const [month, setMonth] = useState(
    new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    )
  );

  useEffect(() => {
    if (visible) {
      setMonth(
        new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        )
      );
    }
  }, [visible, selectedDate]);

  const firstDay = new Date(
    month.getFullYear(),
    month.getMonth(),
    1
  ).getDay();

  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0
  ).getDate();

  const days: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  const isSelected = (day: number) =>
    selectedDate.getDate() === day &&
    selectedDate.getMonth() === month.getMonth() &&
    selectedDate.getFullYear() === month.getFullYear();

  const changeMonth = (amount: number) => {
    setMonth(
      new Date(
        month.getFullYear(),
        month.getMonth() + amount,
        1
      )
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={calendarStyles.overlay}
        onPress={onClose}
      >
        <Pressable
          style={calendarStyles.container}
          onPress={(event) => event.stopPropagation()}
        >
          <View style={calendarStyles.header}>
            <Text style={calendarStyles.title}>
              Select Date
            </Text>

            <TouchableOpacity onPress={onClose}>
              <Text style={calendarStyles.close}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>

          <View style={calendarStyles.monthRow}>
            <TouchableOpacity
              onPress={() => changeMonth(-1)}
              accessibilityLabel="Previous month"
            >
              <ChevronLeft
                size={24}
                color={DARK_GREEN}
              />
            </TouchableOpacity>

            <Text style={calendarStyles.monthText}>
              {month.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </Text>

            <TouchableOpacity
              onPress={() => changeMonth(1)}
              accessibilityLabel="Next month"
            >
              <ChevronRight
                size={24}
                color={DARK_GREEN}
              />
            </TouchableOpacity>
          </View>

          <View style={calendarStyles.weekRow}>
            {[
              "Sun",
              "Mon",
              "Tue",
              "Wed",
              "Thu",
              "Fri",
              "Sat",
            ].map((day) => (
              <Text
                key={day}
                style={calendarStyles.weekText}
              >
                {day}
              </Text>
            ))}
          </View>

          <View style={calendarStyles.daysGrid}>
            {days.map((day, index) => (
              <TouchableOpacity
                key={index}
                disabled={day === null}
                style={[
                  calendarStyles.day,
                  day !== null && isSelected(day)
                    ? calendarStyles.selectedDay
                    : null,
                ]}
                onPress={() => {
                  if (day !== null) {
                    onSelect(
                      new Date(
                        month.getFullYear(),
                        month.getMonth(),
                        day
                      )
                    );

                    onClose();
                  }
                }}
              >
                <Text
                  style={[
                    calendarStyles.dayText,
                    day !== null && isSelected(day)
                      ? calendarStyles.selectedDayText
                      : null,
                  ]}
                >
                  {day ?? ""}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={calendarStyles.selectedLabel}>
            Selected: {formatDate(selectedDate)}
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ==========================================
// METRIC CARD
// ==========================================

function MetricCard({
  label,
  value,
  change,
  icon: Icon,
}: Metric) {
  const [calendarVisible, setCalendarVisible] =
    useState(false);

  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const isCalendar = Icon === CalendarDays;

  return (
    <View style={styles.metricCard}>
      <View style={styles.metricTop}>
        <TouchableOpacity
          style={styles.metricIcon}
          disabled={!isCalendar}
          activeOpacity={isCalendar ? 0.6 : 1}
          onPress={() => setCalendarVisible(true)}
        >
          <Icon size={19} color={DARK_GREEN} />
        </TouchableOpacity>

        {change ? (
          <View style={styles.changeBadge}>
            <ArrowUpRight
              size={12}
              color={DARK_GREEN}
            />

            <Text style={styles.changeText}>
              {change}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.metricLabel}>
        {label}
      </Text>

      <Text style={styles.metricValue}>
        {value}
      </Text>

      {isCalendar ? (
        <>
          <Text style={styles.metricDateText}>
            {formatDate(selectedDate)}
          </Text>

          <CalendarPicker
            visible={calendarVisible}
            selectedDate={selectedDate}
            onClose={() => setCalendarVisible(false)}
            onSelect={setSelectedDate}
          />
        </>
      ) : null}
    </View>
  );
}

// ==========================================
// SECTION TITLE
// ==========================================

function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>
        {title}
      </Text>

      {action ? (
        <TouchableOpacity
          onPress={onAction}
          disabled={!onAction}
        >
          <Text style={styles.sectionAction}>
            {action}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// ==========================================
// BAR CHART
// ==========================================

function BarChart({
  values,
  labels,
}: {
  values: number[];
  labels: string[];
}) {
  const max = Math.max(...values, 1);

  return (
    <View style={styles.chartContainer}>
      <View style={styles.barsArea}>
        {values.map((value, index) => (
          <View
            key={index}
            style={styles.barColumn}
          >
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${(value / max) * 100}%`,
                  },
                ]}
              />
            </View>

            <Text style={styles.barLabel}>
              {labels[index]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ==========================================
// PROGRESS ROW
// ==========================================

function ProgressRow({
  label,
  value,
  amount,
}: {
  label: string;
  value: number;
  amount?: string;
}) {
  return (
    <View style={styles.progressItem}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressLabel}>
          {label}
        </Text>

        <Text style={styles.progressValue}>
          {amount || `${value}%`}
        </Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.max(
                0,
                Math.min(value, 100)
              )}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

// ==========================================
// INFORMATION ROW
// ==========================================

function InfoRow({
  title,
  subtitle,
  value,
}: {
  title: string;
  subtitle?: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoTitle}>
          {title}
        </Text>

        {subtitle ? (
          <Text style={styles.infoSubtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <Text style={styles.infoValue}>
        {value}
      </Text>
    </View>
  );
}

// ==========================================
// ANALYTICS DASHBOARD
// ==========================================

function Dashboard({
  onOpen,
}: {
  onOpen: (page: PageKey) => void;
}) {
  return (
    <>
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeSmall}>
          Hello, Supplier!
        </Text>

        <Text style={styles.welcomeTitle}>
          Here's your business overview
        </Text>

        <Text style={styles.welcomeDescription}>
          Monitor your stations, bookings, revenue
          and energy performance.
        </Text>

        <View style={styles.welcomeDecoration}>
          <BarChart3 size={68} color="#FFFFFF" />
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <MetricCard
          label="Total Revenue"
          value="₹48,750"
          change="+12%"
          icon={Wallet}
        />

        <MetricCard
          label="Total Bookings"
          value="1,248"
          change="+8%"
          icon={CalendarDays}
        />

        <MetricCard
          label="Energy Delivered"
          value="8,920 kWh"
          change="+10%"
          icon={Zap}
        />

        <MetricCard
          label="Active Stations"
          value="5"
          change="Active"
          icon={MapPin}
        />
      </View>

      <View style={styles.card}>
        <SectionTitle
          title="Revenue Trend"
          action="Last 30 Days"
        />

        <Text style={styles.chartAmount}>
          ₹48,750
        </Text>

        <Text style={styles.positiveText}>
          +12% compared to previous period
        </Text>

        <BarChart
          values={[30, 48, 42, 65, 58, 80, 94]}
          labels={weekLabels}
        />
      </View>

      <View style={styles.card}>
        <SectionTitle title="Revenue Breakdown" />

        <ProgressRow
          label="Charging"
          value={70}
          amount="70%"
        />

        <ProgressRow
          label="Idle Fees"
          value={20}
          amount="20%"
        />

        <ProgressRow
          label="Other"
          value={10}
          amount="10%"
        />
      </View>

      <View style={styles.card}>
        <SectionTitle
          title="Top Performing Station"
          action="View All"
          onAction={() => onOpen("stations")}
        />

        <InfoRow
          title="MSR Cosmos"
          subtitle="Hyderabad · 92% utilization"
          value="₹18,500"
        />

        <View style={styles.smallDivider} />

        <InfoRow
          title="Hyderabad Central"
          subtitle="Hyderabad · 85% utilization"
          value="₹14,200"
        />
      </View>

      <SectionTitle title="Analytics & Reports" />

      <View style={styles.pageGrid}>
        {pages.map((page) => {
          const Icon = page.icon;

          return (
            <TouchableOpacity
              key={page.key}
              style={styles.pageCard}
              onPress={() => onOpen(page.key)}
              activeOpacity={0.8}
            >
              <View style={styles.pageIcon}>
                <Icon
                  size={22}
                  color={DARK_GREEN}
                />
              </View>

              <Text style={styles.pageTitle}>
                {page.title}
              </Text>

              <Text style={styles.pageSubtitle}>
                {page.subtitle}
              </Text>

              <View style={styles.pageOpen}>
                <Text style={styles.pageOpenText}>
                  View details
                </Text>

                <ChevronRight
                  size={15}
                  color={GREEN}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </>
  );
}

// ==========================================
// REPORTS AND DOWNLOADS
// AVAILABLE REPORTS LIST REMOVED
// REPORT DROPDOWN ON RIGHT SIDE
// ==========================================

function ReportsPage() {
  const [dropdownOpen, setDropdownOpen] =
    useState(false);

  const [selectedReport, setSelectedReport] =
    useState("");

  const [calendarVisible, setCalendarVisible] =
    useState(false);

  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const report = reports.find(
    (item) => item.title === selectedReport
  );

  const downloadReport = (title: string) => {
    Alert.alert(
      "Report Download",
      `${title} download will be connected to your report API.`
    );
  };

  const downloadAllReports = () => {
    Alert.alert(
      "Download Reports",
      "Connect your report API to enable downloading all reports."
    );
  };

  return (
    <>
      <View style={styles.dateHeader}>
        <Text style={styles.detailDescription}>
          Download business reports
        </Text>

        <TouchableOpacity
          style={styles.calendarButton}
          onPress={() => setCalendarVisible(true)}
          activeOpacity={0.7}
        >
          <CalendarDays
            size={18}
            color={DARK_GREEN}
          />

          <Text style={styles.calendarButtonText}>
            {formatDate(selectedDate)}
          </Text>
        </TouchableOpacity>
      </View>

      <CalendarPicker
        visible={calendarVisible}
        selectedDate={selectedDate}
        onClose={() => setCalendarVisible(false)}
        onSelect={setSelectedDate}
      />

      <View style={styles.metricsGrid}>
        <MetricCard
          label="Available Reports"
          value="4"
          change="Ready"
          icon={FileText}
        />

        <MetricCard
          label="Report Period"
          value="30 Days"
          change="Current"
          icon={CalendarDays}
        />
      </View>

      <View style={styles.card}>
        <SectionTitle title="Report Summary" />

        <BarChart
          values={[40, 55, 70, 90]}
          labels={[
            "Revenue",
            "Booking",
            "Station",
            "Energy",
          ]}
        />
      </View>

      {/* DOWNLOAD REPORTS CARD */}

      <View style={styles.card}>
        <View style={styles.reportHeader}>
          <Text style={styles.sectionTitle}>
            Download Reports
          </Text>

          <TouchableOpacity
            style={styles.reportDropdown}
            activeOpacity={0.8}
            onPress={() =>
              setDropdownOpen(!dropdownOpen)
            }
            accessibilityRole="button"
            accessibilityState={{
              expanded: dropdownOpen,
            }}
          >
            <Text
              style={styles.reportDropdownText}
              numberOfLines={1}
            >
              {selectedReport || "Select Report"}
            </Text>

            {dropdownOpen ? (
              <ChevronUp
                size={17}
                color={DARK_GREEN}
              />
            ) : (
              <ChevronDown
                size={17}
                color={DARK_GREEN}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* DROPDOWN OPTIONS */}

        {dropdownOpen ? (
          <View style={styles.dropdownMenu}>
            {reports.map((item, index) => (
              <TouchableOpacity
                key={item.title}
                style={[
                  styles.dropdownOption,
                  selectedReport === item.title &&
                    styles.dropdownSelected,
                  index === reports.length - 1 &&
                    styles.lastDropdownOption,
                ]}
                activeOpacity={0.7}
                onPress={() => {
                  setSelectedReport(item.title);
                  setDropdownOpen(false);
                }}
              >
                <View style={styles.dropdownFileIcon}>
                  <FileText
                    size={18}
                    color={DARK_GREEN}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.infoTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.infoSubtitle}>
                    {item.subtitle}
                  </Text>
                </View>

                <Text style={styles.reportFormat}>
                  {item.value}
                </Text>

                {selectedReport === item.title ? (
                  <CheckCircle2
                    size={17}
                    color={DARK_GREEN}
                  />
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* SELECTED REPORT */}

        {report ? (
          <View style={styles.selectedReportCard}>
            <View style={styles.downloadIcon}>
              <FileText
                size={20}
                color={DARK_GREEN}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>
                {report.title}
              </Text>

              <Text style={styles.infoSubtitle}>
                {report.subtitle}
              </Text>

              <Text style={styles.reportFormat}>
                {report.value}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.singleDownloadButton}
              onPress={() =>
                downloadReport(report.title)
              }
              accessibilityLabel={`Download ${report.title}`}
            >
              <Download
                size={20}
                color={DARK_GREEN}
              />
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.reportHint}>
            Select a report from the dropdown to
            download it individually.
          </Text>
        )}

        {/* DOWNLOAD ALL REPORTS */}

        <TouchableOpacity
          style={styles.downloadAllButton}
          activeOpacity={0.8}
          onPress={downloadAllReports}
        >
          <Download size={17} color="#FFFFFF" />

          <Text style={styles.downloadAllText}>
            Download All Reports
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

// ==========================================
// ANALYTICS DETAIL PAGE
// ==========================================

function DetailPage({
  page,
}: {
  page: PageKey;
}) {
  const [calendarVisible, setCalendarVisible] =
    useState(false);

  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const pageInfo = pages.find(
    (item) => item.key === page
  );

  const data = content[page];

  if (!data || !pageInfo) {
    return null;
  }

  return (
    <>
      <View style={styles.dateHeader}>
        <Text style={styles.detailDescription}>
          {pageInfo.subtitle}
        </Text>

        <TouchableOpacity
          style={styles.calendarButton}
          onPress={() => setCalendarVisible(true)}
          activeOpacity={0.7}
        >
          <CalendarDays
            size={18}
            color={DARK_GREEN}
          />

          <Text style={styles.calendarButtonText}>
            {formatDate(selectedDate)}
          </Text>
        </TouchableOpacity>
      </View>

      <CalendarPicker
        visible={calendarVisible}
        selectedDate={selectedDate}
        onClose={() => setCalendarVisible(false)}
        onSelect={setSelectedDate}
      />

      <View style={styles.metricsGrid}>
        {data.metrics.map((metric, index) => (
          <MetricCard
            key={index}
            label={metric.label}
            value={metric.value}
            change={metric.change}
            icon={metric.icon}
          />
        ))}
      </View>

      {/* STATION UTILIZATION */}

      {page === "stations" ? (
        <View style={styles.card}>
          <SectionTitle title="Station Utilization" />

          <View style={styles.utilizationBox}>
            <View style={styles.utilizationCircle}>
              <Text style={styles.utilizationValue}>
                78%
              </Text>

              <Text
                style={styles.utilizationCaption}
              >
                Utilization
              </Text>
            </View>

            <View style={styles.utilizationSide}>
              <Text style={styles.utilizationNumber}>
                4
              </Text>

              <Text style={styles.metricLabel}>
                Active Stations
              </Text>

              <Text style={styles.utilizationNumber}>
                1
              </Text>

              <Text style={styles.metricLabel}>
                Inactive Station
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      {/* PERFORMANCE CHART */}

      <View style={styles.card}>
        <SectionTitle title={data.chartTitle} />

        <BarChart
          values={data.chartValues}
          labels={data.chartLabels}
        />
      </View>

      {/* PAYMENT DISTRIBUTION */}

      {page === "payments" ? (
        <View style={styles.card}>
          <SectionTitle title="Payment Distribution" />

          <ProgressRow label="UPI" value={60} />

          <ProgressRow label="Card" value={25} />

          <ProgressRow label="Wallet" value={15} />
        </View>
      ) : null}

      {/* CUSTOMER GROWTH */}

      {page === "customers" ? (
        <View style={styles.card}>
          <SectionTitle title="Customer Growth" />

          <ProgressRow
            label="New Customers"
            value={40}
          />

          <ProgressRow
            label="Returning Customers"
            value={60}
          />
        </View>
      ) : null}

      {/* PERFORMANCE SUMMARY */}

      <View style={styles.card}>
        <SectionTitle title={data.sectionTitle} />

        {data.rows.map((row, index) => (
          <React.Fragment key={row.title}>
            <InfoRow
              title={row.title}
              subtitle={row.subtitle}
              value={row.value}
            />

            {index < data.rows.length - 1 ? (
              <View style={styles.smallDivider} />
            ) : null}
          </React.Fragment>
        ))}
      </View>
    </>
  );
}

// ==========================================
// MAIN ANALYTICS SCREEN
// ==========================================

export default function AnalyticsScreen() {
  const router = useRouter();

  const [currentPage, setCurrentPage] =
    useState<PageKey>("dashboard");

  const isDashboard = currentPage === "dashboard";

  const currentTitle =
    pages.find(
      (page) => page.key === currentPage
    )?.title || "Analytics";

  const goBack = () => {
    if (currentPage !== "dashboard") {
      setCurrentPage("dashboard");
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      Alert.alert(
        "Navigation",
        "No previous page is available."
      );
    }
  };

  return (
    <View style={styles.screen}>
      <Header
        title={isDashboard ? "Analytics" : currentTitle}
        onBack={goBack}
      />

      <ScrollView
        key={currentPage}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        horizontal={false}
        showsVerticalScrollIndicator={true}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {isDashboard ? (
          <Dashboard onOpen={setCurrentPage} />
        ) : currentPage === "reports" ? (
          <ReportsPage />
        ) : (
          <DetailPage
            key={currentPage}
            page={currentPage}
          />
        )}

        <Text style={styles.footerText}>
          Supplier Analytics · Business Overview
        </Text>
      </ScrollView>
    </View>
  );
}

// ==========================================
// CALENDAR STYLES
// ==========================================

const calendarStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  container: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 18,
    fontWeight: "800",
    color: TEXT,
  },

  close: {
    fontSize: 20,
    color: MUTED,
    padding: 5,
  },

  monthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 20,
  },

  monthText: {
    fontSize: 16,
    fontWeight: "700",
    color: TEXT,
  },

  weekRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },

  weekText: {
    width: "14.28%",
    textAlign: "center",
    color: MUTED,
    fontSize: 11,
    fontWeight: "700",
  },

  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  day: {
    width: "14.28%",
    height: 42,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 21,
  },

  dayText: {
    fontSize: 13,
    color: TEXT,
  },

  selectedDay: {
    backgroundColor: DARK_GREEN,
  },

  selectedDayText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  selectedLabel: {
    marginTop: 16,
    textAlign: "center",
    color: DARK_GREEN,
    fontWeight: "700",
    fontSize: 12,
  },
});

// ==========================================
// MAIN STYLES
// ==========================================

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BG,
  },

  header: {
    backgroundColor: DARK_GREEN,
    minHeight: 76,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
  },

  headerBack: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.16)",
    justifyContent: "center",
    alignItems: "center",
  },

  headerText: {
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  headerSubtitle: {
    fontSize: 11,
    color: "#D8F2DF",
    marginTop: 3,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    padding: 15,
    paddingBottom: 30,
  },

  welcomeCard: {
    backgroundColor: DARK_GREEN,
    borderRadius: 18,
    padding: 18,
    minHeight: 145,
    marginBottom: 15,
    overflow: "hidden",
  },

  welcomeSmall: {
    color: "#DDF5E2",
    fontSize: 12,
    fontWeight: "600",
  },

  welcomeTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 7,
    maxWidth: "78%",
  },

  welcomeDescription: {
    color: "#DDF5E2",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 7,
    maxWidth: "78%",
  },

  welcomeDecoration: {
    position: "absolute",
    right: 17,
    bottom: 18,
    opacity: 0.5,
  },

  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 4,
  },

  metricCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 13,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: BORDER,
    minHeight: 112,
  },

  metricTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  metricIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: LIGHT_GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  changeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_GREEN,
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },

  changeText: {
    color: DARK_GREEN,
    fontSize: 10,
    fontWeight: "700",
  },

  metricLabel: {
    color: MUTED,
    fontSize: 11,
    marginTop: 9,
  },

  metricValue: {
    color: TEXT,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 3,
  },

  metricDateText: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: BORDER,
  },

  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
    marginTop: 3,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: TEXT,
  },

  sectionAction: {
    fontSize: 11,
    color: DARK_GREEN,
    fontWeight: "700",
  },

  chartAmount: {
    color: TEXT,
    fontSize: 23,
    fontWeight: "800",
  },

  positiveText: {
    color: DARK_GREEN,
    fontSize: 10,
    marginTop: 3,
  },

  chartContainer: {
    marginTop: 15,
  },

  barsArea: {
    height: 145,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
  },

  barColumn: {
    flex: 1,
    alignItems: "center",
    height: "100%",
    justifyContent: "flex-end",
    marginHorizontal: 3,
  },

  barTrack: {
    height: 115,
    width: "65%",
    justifyContent: "flex-end",
    backgroundColor: "#F1F8F2",
    borderRadius: 6,
    overflow: "hidden",
  },

  bar: {
    width: "100%",
    backgroundColor: GREEN,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    minHeight: 5,
  },

  barLabel: {
    color: MUTED,
    fontSize: 9,
    marginTop: 7,
  },

  progressItem: {
    marginBottom: 14,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 7,
  },

  progressLabel: {
    color: TEXT,
    fontSize: 12,
    fontWeight: "600",
  },

  progressValue: {
    color: DARK_GREEN,
    fontSize: 11,
    fontWeight: "700",
  },

  progressTrack: {
    height: 8,
    borderRadius: 8,
    backgroundColor: "#EAF2EB",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 8,
    backgroundColor: GREEN,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },

  infoTitle: {
    color: TEXT,
    fontSize: 12,
    fontWeight: "700",
  },

  infoSubtitle: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },

  infoValue: {
    color: DARK_GREEN,
    fontSize: 12,
    fontWeight: "800",
    marginLeft: 10,
  },

  smallDivider: {
    height: 1,
    backgroundColor: BORDER,
  },

  pageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  pageCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    minHeight: 145,
  },

  pageIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: LIGHT_GREEN,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  pageTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: TEXT,
  },

  pageSubtitle: {
    fontSize: 10,
    color: MUTED,
    lineHeight: 15,
    marginTop: 5,
  },

  pageOpen: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 9,
  },

  pageOpenText: {
    color: DARK_GREEN,
    fontSize: 10,
    fontWeight: "700",
  },

  detailDescription: {
    fontSize: 12,
    color: MUTED,
    flexShrink: 1,
  },

  dateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 15,
    gap: 10,
  },

  calendarButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_GREEN,
    borderWidth: 1,
    borderColor: "#CFE8D4",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 7,
  },

  calendarButtonText: {
    color: DARK_GREEN,
    fontSize: 11,
    fontWeight: "700",
  },

  utilizationBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 12,
  },

  utilizationCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 10,
    borderColor: GREEN,
    backgroundColor: LIGHT_GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  utilizationValue: {
    color: DARK_GREEN,
    fontSize: 23,
    fontWeight: "800",
  },

  utilizationCaption: {
    color: MUTED,
    fontSize: 9,
  },

  utilizationSide: {
    alignItems: "flex-start",
  },

  utilizationNumber: {
    color: DARK_GREEN,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 5,
  },

  // ========================================
  // REPORT DROPDOWN STYLES
  // ========================================

  reportHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
    flexWrap: "wrap",
  },

  reportDropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: LIGHT_GREEN,
    borderWidth: 1,
    borderColor: "#CFE8D4",
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 10,
    minWidth: 120,
    maxWidth: 180,
    gap: 8,
    marginLeft: "auto",
  },

  reportDropdownText: {
    color: DARK_GREEN,
    fontSize: 11,
    fontWeight: "700",
    flexShrink: 1,
  },

  dropdownMenu: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
  },

  dropdownOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    gap: 9,
  },

  dropdownSelected: {
    backgroundColor: LIGHT_GREEN,
  },

  lastDropdownOption: {
    borderBottomWidth: 0,
  },

  dropdownFileIcon: {
    width: 34,
    height: 34,
    backgroundColor: LIGHT_GREEN,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  reportFormat: {
    color: DARK_GREEN,
    fontSize: 10,
    fontWeight: "800",
    marginTop: 3,
  },

  reportHint: {
    color: MUTED,
    fontSize: 11,
    lineHeight: 18,
    paddingVertical: 8,
  },

  selectedReportCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: BG,
    borderRadius: 12,
    padding: 12,
    marginTop: 5,
  },

  downloadIcon: {
    width: 39,
    height: 39,
    borderRadius: 10,
    backgroundColor: LIGHT_GREEN,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  singleDownloadButton: {
    width: 36,
    height: 36,
    backgroundColor: LIGHT_GREEN,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  downloadAllButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: GREEN,
    borderRadius: 12,
    padding: 14,
    marginTop: 15,
  },

  downloadAllText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    marginLeft: 8,
  },

  footerText: {
    textAlign: "center",
    color: MUTED,
    fontSize: 10,
    marginTop: 10,
    marginBottom: 8,
  },
});