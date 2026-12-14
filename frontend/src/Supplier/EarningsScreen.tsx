import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Pressable,
  Share,
  Alert,
  Platform,
} from "react-native";
import { router } from "expo-router";
import {
  ArrowLeft,
  Calendar,
  Download,
  CheckCircle2,
  Percent,
  TrendingUp,
  Search,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Wallet,
  MapPin,
} from "lucide-react-native";
import { styles } from "./EarningsScreen.styles";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type Timeframe = "Daily" | "Weekly" | "Monthly" | "Yearly";

type PaymentStatus =
  | "Completed"
  | "Pending"
  | "Processing"
  | "Failed";

type ChargingStatus =
  | "Completed"
  | "Pending"
  | "Not Started";

interface ChartPoint {
  label: string;
  earnings: number;
}

interface TransactionItem {
  transactionId: string;
  bookingId: string;
  customerName: string;
  chargingStation: string;
  bookingDate: string;
  scheduledChargingDate?: string;
  actualChargingDate?: string;
  chargingStatus: ChargingStatus;
  totalAmount: number;
  platformCommission: number;
  supplierEarnings: number;
  paymentStatus: PaymentStatus;
  paymentDate: string;
}

// --------------------------------------------------
// COLOURS - SUPPLIER LIGHT GREEN THEME
// --------------------------------------------------

const COLORS = {
  primary: "#55B96B",
  primaryDark: "#3F9853",
  softGreen: "#EAF7EC",
  lightGreen: "#8BD49A",
  background: "#F6FBF6",
  white: "#FFFFFF",
  text: "#26352A",
  secondary: "#718174",
  border: "#D8E9DB",
  muted: "#A1AEA3",

  success: "#319653",
  successBg: "#E8F6EB",

  warning: "#C58A25",
  warningBg: "#FFF5DF",

  processing: "#4988C7",
  processingBg: "#EAF3FC",

  danger: "#D45A5A",
  dangerBg: "#FCECEC",
};

// --------------------------------------------------
// MOCK CHART DATA
// --------------------------------------------------

const chartDataByTimeframe: Record<Timeframe, ChartPoint[]> = {
  Daily: [
    { label: "Mon", earnings: 3800 },
    { label: "Tue", earnings: 4650 },
    { label: "Wed", earnings: 4100 },
    { label: "Thu", earnings: 5400 },
    { label: "Fri", earnings: 6200 },
    { label: "Sat", earnings: 7150 },
    { label: "Sun", earnings: 5900 },
  ],

  Weekly: [
    { label: "Week 1", earnings: 28400 },
    { label: "Week 2", earnings: 34200 },
    { label: "Week 3", earnings: 31900 },
    { label: "Week 4", earnings: 54000 },
  ],

  Monthly: [
    { label: "Jul", earnings: 92000 },
    { label: "Aug", earnings: 105400 },
    { label: "Sep", earnings: 98700 },
    { label: "Oct", earnings: 118200 },
    { label: "Nov", earnings: 134600 },
    { label: "Dec", earnings: 148500 },
  ],

  Yearly: [
    { label: "2022", earnings: 420000 },
    { label: "2023", earnings: 685000 },
    { label: "2024", earnings: 940000 },
    { label: "2025", earnings: 1265000 },
    { label: "2026", earnings: 1580000 },
  ],
};

// --------------------------------------------------
// MOCK TRANSACTIONS
// --------------------------------------------------

const mockTransactions: TransactionItem[] = [
  {
    transactionId: "90841",
    bookingId: "44102",
    customerName: "Rohan Sharma",
    chargingStation: "Hitech City Fast Hub #01",
    bookingDate: "2026-12-02",
    scheduledChargingDate: "2026-12-03",
    actualChargingDate: "2026-12-03",
    chargingStatus: "Completed",
    totalAmount: 1200,
    platformCommission: 120,
    supplierEarnings: 1080,
    paymentStatus: "Completed",
    paymentDate: "2026-12-02",
  },
  {
    transactionId: "90840",
    bookingId: "44101",
    customerName: "Ananya Reddy",
    chargingStation: "Gachibowli EV Point #04",
    bookingDate: "2026-12-02",
    scheduledChargingDate: "2026-12-12",
    actualChargingDate: undefined,
    chargingStatus: "Pending",
    totalAmount: 850,
    platformCommission: 85,
    supplierEarnings: 765,
    paymentStatus: "Pending",
    paymentDate: "—",
  },
  {
    transactionId: "90839",
    bookingId: "44098",
    customerName: "Karthik Nair",
    chargingStation: "Jubilee Hills ChargeBay #02",
    bookingDate: "2026-12-01",
    scheduledChargingDate: "2026-12-14",
    actualChargingDate: undefined,
    chargingStatus: "Not Started",
    totalAmount: 1500,
    platformCommission: 150,
    supplierEarnings: 1350,
    paymentStatus: "Processing",
    paymentDate: "—",
  },
  {
    transactionId: "90838",
    bookingId: "44095",
    customerName: "Sneha Patel",
    chargingStation: "Hitech City Fast Hub #01",
    bookingDate: "2026-11-30",
    scheduledChargingDate: "2026-12-01",
    actualChargingDate: "2026-12-01",
    chargingStatus: "Completed",
    totalAmount: 640,
    platformCommission: 64,
    supplierEarnings: 576,
    paymentStatus: "Completed",
    paymentDate: "2026-11-30",
  },
  {
    transactionId: "90837",
    bookingId: "44091",
    customerName: "Vikram Rao",
    chargingStation: "Madhapur Green Dock #03",
    bookingDate: "2026-11-28",
    scheduledChargingDate: "2026-11-29",
    actualChargingDate: undefined,
    chargingStatus: "Not Started",
    totalAmount: 980,
    platformCommission: 98,
    supplierEarnings: 882,
    paymentStatus: "Failed",
    paymentDate: "—",
  },
  {
    transactionId: "90836",
    bookingId: "44088",
    customerName: "Pooja Verma",
    chargingStation: "Gachibowli EV Point #04",
    bookingDate: "2026-11-25",
    scheduledChargingDate: "2026-11-26",
    actualChargingDate: "2026-11-26",
    chargingStatus: "Completed",
    totalAmount: 1120,
    platformCommission: 112,
    supplierEarnings: 1008,
    paymentStatus: "Completed",
    paymentDate: "2026-11-25",
  },
  {
    transactionId: "90835",
    bookingId: "44084",
    customerName: "Arjun Mehta",
    chargingStation: "Jubilee Hills ChargeBay #02",
    bookingDate: "2026-11-20",
    scheduledChargingDate: "2026-11-21",
    actualChargingDate: "2026-11-21",
    chargingStatus: "Completed",
    totalAmount: 1350,
    platformCommission: 135,
    supplierEarnings: 1215,
    paymentStatus: "Completed",
    paymentDate: "2026-11-20",
  },
  {
    transactionId: "90834",
    bookingId: "44079",
    customerName: "Divya Iyer",
    chargingStation: "Madhapur Green Dock #03",
    bookingDate: "2026-11-11",
    scheduledChargingDate: "2026-12-11",
    actualChargingDate: "2026-12-11",
    chargingStatus: "Completed",
    totalAmount: 760,
    platformCommission: 76,
    supplierEarnings: 684,
    paymentStatus: "Completed",
    paymentDate: "2026-11-11",
  },
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const formatTransactionCode = (id: string) => `T ID - ${id}`;

const formatBookingCode = (id: string) => `B ID - ${id}`;

const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

const formatShortINR = (amount: number) => {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }

  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(0)}K`;
  }

  return `₹${amount}`;
};

const escapeCSV = (value: string | number) => {
  const text = String(value).replace(/"/g, '""');
  return `"${text}"`;
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const parseDateParts = (dateStr: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]) - 1,
      day: Number(match[3]),
    };
  }
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth(),
    day: now.getDate(),
  };
};

const formatDateISO = (year: number, monthZeroBased: number, day: number) => {
  const mm = String(monthZeroBased + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function SupplierEarnings() {
  const [startDate, setStartDate] = useState("2026-11-01");
  const [endDate, setEndDate] = useState("2026-12-03");

  const [calendarTarget, setCalendarTarget] = useState<
    "start" | "end" | null
  >(null);
  const [pickerYear, setPickerYear] = useState(2026);
  const [pickerMonth, setPickerMonth] = useState(10);

  const startWebInputRef = useRef<any>(null);
  const endWebInputRef = useRef<any>(null);

  const [timeframe, setTimeframe] =
    useState<Timeframe>("Monthly");

  const [searchQuery, setSearchQuery] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | PaymentStatus>("All");

  const [stationFilter, setStationFilter] =
    useState("All");

  const [currentPage, setCurrentPage] = useState(1);

  const [selectedTxn, setSelectedTxn] =
    useState<TransactionItem | null>(null);

  const pageSize = 5;

  const timeframes: Timeframe[] = [
    "Daily",
    "Weekly",
    "Monthly",
    "Yearly",
  ];

  // ------------------------------------------------
  // CALENDAR PICKER HANDLERS
  // ------------------------------------------------

  const openCalendarFor = (target: "start" | "end") => {
    if (Platform.OS === "web") {
      const ref =
        target === "start" ? startWebInputRef : endWebInputRef;
      if (ref.current) {
        if (typeof ref.current.showPicker === "function") {
          ref.current.showPicker();
        } else {
          ref.current.focus();
          ref.current.click();
        }
        return;
      }
    }

    const activeDate = target === "start" ? startDate : endDate;
    const { year, month } = parseDateParts(activeDate);
    setPickerYear(year);
    setPickerMonth(month);
    setCalendarTarget(target);
  };

  const handleSelectCalendarDay = (day: number) => {
    const formatted = formatDateISO(pickerYear, pickerMonth, day);
    if (calendarTarget === "start") {
      setStartDate(formatted);
    } else if (calendarTarget === "end") {
      setEndDate(formatted);
    }
    setCurrentPage(1);
    setCalendarTarget(null);
  };

  const changePickerMonth = (delta: number) => {
    let nextMonth = pickerMonth + delta;
    let nextYear = pickerYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    setPickerMonth(nextMonth);
    setPickerYear(nextYear);
  };

  const calendarDays = useMemo(() => {
    const firstWeekday = new Date(
      pickerYear,
      pickerMonth,
      1
    ).getDay();
    const totalDays = new Date(
      pickerYear,
      pickerMonth + 1,
      0
    ).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      cells.push(d);
    }
    return cells;
  }, [pickerYear, pickerMonth]);

  // ------------------------------------------------
  // STATION OPTIONS
  // ------------------------------------------------

  const stations = useMemo(() => {
    const unique = Array.from(
      new Set(
        mockTransactions.map(
          (transaction) => transaction.chargingStation
        )
      )
    );

    return ["All", ...unique];
  }, []);

  // ------------------------------------------------
  // FILTER TRANSACTIONS
  // ------------------------------------------------

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return mockTransactions.filter((item) => {
      const formattedTxn = formatTransactionCode(
        item.transactionId
      ).toLowerCase();
      const formattedBooking = formatBookingCode(
        item.bookingId
      ).toLowerCase();

      const matchesSearch =
        !query ||
        item.transactionId.toLowerCase().includes(query) ||
        formattedTxn.includes(query) ||
        item.bookingId.toLowerCase().includes(query) ||
        formattedBooking.includes(query) ||
        item.customerName.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        item.paymentStatus === statusFilter;

      const matchesStation =
        stationFilter === "All" ||
        item.chargingStation === stationFilter;

      const matchesStartDate =
        !startDate || item.bookingDate >= startDate;

      const matchesEndDate =
        !endDate || item.bookingDate <= endDate;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStation &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [
    searchQuery,
    statusFilter,
    stationFilter,
    startDate,
    endDate,
  ]);

  // ------------------------------------------------
  // PAGINATION
  // ------------------------------------------------

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedTransactions = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;

    return filteredTransactions.slice(
      startIndex,
      startIndex + pageSize
    );
  }, [filteredTransactions, safePage]);

  // ------------------------------------------------
  // DYNAMIC SUMMARY
  // ------------------------------------------------

  const totalEarnings = mockTransactions.reduce(
    (sum, item) => sum + item.supplierEarnings,
    0
  );

  const completedPayments = mockTransactions
    .filter((item) => item.paymentStatus === "Completed")
    .reduce((sum, item) => sum + item.supplierEarnings, 0);

  const totalCommission = mockTransactions.reduce(
    (sum, item) => sum + item.platformCommission,
    0
  );

  // ------------------------------------------------
  // SUMMARY CARD DATA
  // ------------------------------------------------

  const summaryCards = [
    {
      id: "total",
      title: "Total Earnings",
      amount: formatINR(totalEarnings),
      description: "Supplier share from transactions",
      indicator: "Overall",
      icon: Wallet,
      iconColor: COLORS.primaryDark,
      iconBg: COLORS.softGreen,
    },
    {
      id: "completed",
      title: "Completed Payments",
      amount: formatINR(completedPayments),
      description: "Successfully settled",
      indicator: "Settled",
      icon: CheckCircle2,
      iconColor: COLORS.success,
      iconBg: COLORS.successBg,
    },
    {
      id: "commission",
      title: "Platform Commission",
      amount: formatINR(totalCommission),
      description: "10% platform service fee",
      indicator: "10% rate",
      icon: Percent,
      iconColor: COLORS.processing,
      iconBg: COLORS.processingBg,
    },
  ];

  // ------------------------------------------------
  // RESET FILTERS
  // ------------------------------------------------

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setStationFilter("All");
    setStartDate("2026-11-01");
    setEndDate("2026-12-03");
    setCurrentPage(1);
  };

  // ------------------------------------------------
  // CSV STATEMENT SHARING
  // ------------------------------------------------

  const handleDownloadStatement = async () => {
    if (filteredTransactions.length === 0) {
      Alert.alert(
        "No Transactions",
        "There are no transactions available to export."
      );
      return;
    }

    const headers = [
      "Transaction ID",
      "Booking ID",
      "Customer Name",
      "Charging Station",
      "Booking Date",
      "Scheduled Charging Date",
      "Charging Status",
      "Payment Status",
      "Transaction Amount",
      "Platform Commission",
      "Supplier Earnings",
    ];

    const rows = filteredTransactions.map((item) => [
      formatTransactionCode(item.transactionId),
      formatBookingCode(item.bookingId),
      item.customerName,
      item.chargingStation,
      item.bookingDate,
      item.scheduledChargingDate ?? "Not Available",
      item.chargingStatus,
      item.paymentStatus,
      item.totalAmount,
      item.platformCommission,
      item.supplierEarnings,
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    try {
      await Share.share({
        title: "Supplier Earnings Statement",
        message: csvContent,
      });
    } catch {
      Alert.alert(
        "Unable to Share",
        "Please try sharing your statement again."
      );
    }
  };

  // ------------------------------------------------
  // PAYMENT & CHARGING STATUS STYLING
  // ------------------------------------------------

  const getStatusStyle = (status: PaymentStatus) => {
    switch (status) {
      case "Completed":
        return {
          backgroundColor: COLORS.successBg,
          color: COLORS.success,
        };

      case "Pending":
        return {
          backgroundColor: COLORS.warningBg,
          color: COLORS.warning,
        };

      case "Processing":
        return {
          backgroundColor: COLORS.processingBg,
          color: COLORS.processing,
        };

      case "Failed":
        return {
          backgroundColor: COLORS.dangerBg,
          color: COLORS.danger,
        };
    }
  };

  const getChargingStatusStyle = (status: ChargingStatus) => {
    switch (status) {
      case "Completed":
        return {
          backgroundColor: COLORS.successBg,
          color: COLORS.success,
        };

      case "Pending":
        return {
          backgroundColor: COLORS.warningBg,
          color: COLORS.warning,
        };

      case "Not Started":
        return {
          backgroundColor: COLORS.processingBg,
          color: COLORS.processing,
        };
    }
  };

  // ------------------------------------------------
  // CHART DATA
  // ------------------------------------------------

  const activeChartData = chartDataByTimeframe[timeframe];

  const chartMaximum = Math.max(
    ...activeChartData.map((item) => item.earnings),
    1
  );

  // ------------------------------------------------
  // TRANSACTION DETAIL ROW
  // ------------------------------------------------

  const DetailRow = ({
    label,
    value,
    bold = false,
  }: {
    label: string;
    value: string;
    bold?: boolean;
  }) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text
        style={[
          styles.detailValue,
          bold && styles.detailValueBold,
        ]}
      >
        {value}
      </Text>
    </View>
  );

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* PAGE TITLE + RIGHT-ALIGNED DATE RANGE WITH CALENDAR PICKER */}
        <View style={styles.pageHeader}>
          <View style={styles.headerTopRow}>
            <View style={styles.titleBlock}>
              <View style={styles.titleRow}>
                <Pressable
                  onPress={() => router.back()}
                  style={styles.backButton}
                >
                  <ArrowLeft
                    size={18}
                    color={COLORS.primaryDark}
                  />
                </Pressable>

                <Text style={styles.pageTitle}>Earnings</Text>
              </View>

              <Text style={styles.pageSubtitle}>
                Track your earnings and payments
              </Text>
            </View>

            <View style={styles.dateRangeHeaderRight}>
              <Text style={styles.dateRangeHeadingText}>
                Date Range
              </Text>

              <View style={styles.dateRow}>
                <View style={styles.dateInputContainer}>
                  <Text style={styles.inputLabel}>From</Text>
                  <View style={styles.dateFieldWrapper}>
                    <TextInput
                      style={styles.dateInput}
                      value={startDate}
                      onChangeText={(value) => {
                        setStartDate(value);
                        setCurrentPage(1);
                      }}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={COLORS.muted}
                    />
                    <TouchableOpacity
                      onPress={() => openCalendarFor("start")}
                      style={styles.calendarIconButton}
                      accessibilityLabel="Select start date"
                    >
                      <Calendar
                        size={15}
                        color={COLORS.primaryDark}
                      />
                    </TouchableOpacity>
                    {Platform.OS === "web" && (
                      <input
                        ref={startWebInputRef}
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                          if (e.target.value) {
                            setStartDate(e.target.value);
                            setCurrentPage(1);
                          }
                        }}
                        style={{
                          position: "absolute",
                          width: 0,
                          height: 0,
                          opacity: 0,
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </View>
                </View>

                <View style={styles.dateInputContainer}>
                  <Text style={styles.inputLabel}>To</Text>
                  <View style={styles.dateFieldWrapper}>
                    <TextInput
                      style={styles.dateInput}
                      value={endDate}
                      onChangeText={(value) => {
                        setEndDate(value);
                        setCurrentPage(1);
                      }}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={COLORS.muted}
                    />
                    <TouchableOpacity
                      onPress={() => openCalendarFor("end")}
                      style={styles.calendarIconButton}
                      accessibilityLabel="Select end date"
                    >
                      <Calendar
                        size={15}
                        color={COLORS.primaryDark}
                      />
                    </TouchableOpacity>
                    {Platform.OS === "web" && (
                      <input
                        ref={endWebInputRef}
                        type="date"
                        value={endDate}
                        onChange={(e) => {
                          if (e.target.value) {
                            setEndDate(e.target.value);
                            setCurrentPage(1);
                          }
                        }}
                        style={{
                          position: "absolute",
                          width: 0,
                          height: 0,
                          opacity: 0,
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </View>
                </View>
              </View>

              <Text style={styles.helperText}>
                Pick from calendar or enter YYYY-MM-DD
              </Text>
            </View>
          </View>
        </View>

        {/* DOWNLOAD STATEMENT */}

        <TouchableOpacity
          style={styles.downloadButton}
          onPress={handleDownloadStatement}
          activeOpacity={0.85}
        >
          <Download size={18} color={COLORS.white} />
          <Text style={styles.downloadButtonText}>
            Share Earnings Statement
          </Text>
        </TouchableOpacity>

        {/* SUMMARY CARDS */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Earnings Summary
          </Text>
          <Text style={styles.sectionSubtitle}>
            Your payment overview
          </Text>
        </View>

        <View style={styles.summaryGrid}>
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <View
                key={card.id}
                style={styles.summaryCard}
              >
                <View style={styles.summaryTop}>
                  <View
                    style={[
                      styles.summaryIcon,
                      { backgroundColor: card.iconBg },
                    ]}
                  >
                    <Icon
                      size={20}
                      color={card.iconColor}
                    />
                  </View>

                  <Text style={styles.summaryIndicator}>
                    {card.indicator}
                  </Text>
                </View>

                <Text style={styles.summaryTitle}>
                  {card.title}
                </Text>

                <Text style={styles.summaryAmount}>
                  {card.amount}
                </Text>

                <Text style={styles.summaryDescription}>
                  {card.description}
                </Text>
              </View>
            );
          })}
        </View>

        {/* EARNINGS CHART */}

        <View style={styles.sectionCard}>
          <View style={styles.chartHeading}>
            <View>
              <Text style={styles.sectionTitle}>
                Earnings Overview
              </Text>
              <Text style={styles.sectionSubtitle}>
                Earnings trend across your stations
              </Text>
            </View>

            <TrendingUp
              size={21}
              color={COLORS.primaryDark}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.timeframeContainer}
          >
            {timeframes.map((item) => (
              <TouchableOpacity
                key={item}
                onPress={() => setTimeframe(item)}
                style={[
                  styles.timeframeButton,
                  timeframe === item &&
                    styles.timeframeButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.timeframeText,
                    timeframe === item &&
                      styles.timeframeTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.chartArea}>
            <View style={styles.chartYAxis}>
              <Text style={styles.axisLabel}>
                {formatShortINR(chartMaximum)}
              </Text>
              <Text style={styles.axisLabel}>
                {formatShortINR(chartMaximum * 0.5)}
              </Text>
              <Text style={styles.axisLabel}>₹0</Text>
            </View>

            <View style={styles.chartBars}>
              {activeChartData.map((item) => {
                const barHeight = Math.max(
                  (item.earnings / chartMaximum) * 130,
                  5
                );

                return (
                  <View
                    key={item.label}
                    style={styles.chartBarColumn}
                  >
                    <Text style={styles.chartValue}>
                      {formatShortINR(item.earnings)}
                    </Text>

                    <View style={styles.chartBarTrack}>
                      <View
                        style={[
                          styles.chartBar,
                          { height: barHeight },
                        ]}
                      />
                    </View>

                    <Text style={styles.chartLabel}>
                      {item.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.chartLegend}>
            <View style={styles.legendDot} />
            <Text style={styles.legendText}>
              Earnings ({timeframe})
            </Text>
          </View>
        </View>

        {/* TRANSACTION HISTORY */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Transaction History
          </Text>
          <Text style={styles.sectionSubtitle}>
            Search by Transaction ID, Booking ID, or Customer Name
          </Text>
        </View>

        {/* SEARCH */}

        <View style={styles.searchContainer}>
          <Search
            size={19}
            color={COLORS.secondary}
          />

          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={(value) => {
              setSearchQuery(value);
              setCurrentPage(1);
            }}
            placeholder="Enter Transaction ID (T ID - ...), Booking ID (B ID - ...), or Customer Name..."
            placeholderTextColor={COLORS.muted}
          />

          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery("");
                setCurrentPage(1);
              }}
            >
              <X size={16} color={COLORS.secondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* STATUS FILTER */}

        <Text style={styles.filterLabel}>
          Payment Status
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterOptions}
        >
          {(
            [
              "All",
              "Completed",
              "Pending",
              "Processing",
              "Failed",
            ] as const
          ).map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => {
                setStatusFilter(status);
                setCurrentPage(1);
              }}
              style={[
                styles.filterChip,
                statusFilter === status &&
                  styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  statusFilter === status &&
                    styles.filterChipTextActive,
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* STATION FILTER */}

        <Text style={styles.filterLabel}>
          Charging Station
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterOptions}
        >
          {stations.map((station) => {
            const active = stationFilter === station;

            return (
              <TouchableOpacity
                key={station}
                onPress={() => {
                  setStationFilter(station);
                  setCurrentPage(1);
                }}
                style={[
                  styles.stationChip,
                  active && styles.stationChipActive,
                ]}
              >
                <MapPin
                  size={13}
                  color={
                    active ? COLORS.primaryDark : COLORS.secondary
                  }
                />
                <Text
                  style={[
                    styles.stationChipText,
                    active && styles.stationChipTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {station === "All" ? "All Stations" : station}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* RESET FILTERS */}

        <TouchableOpacity
          onPress={handleResetFilters}
          style={styles.resetButton}
        >
          <X size={15} color={COLORS.primaryDark} />
          <Text style={styles.resetButtonText}>
            Reset all filters
          </Text>
        </TouchableOpacity>

        {/* TRANSACTION LIST */}

        <View style={styles.transactionList}>
          {paginatedTransactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Search
                size={32}
                color={COLORS.muted}
              />
              <Text style={styles.emptyTitle}>
                No transactions found
              </Text>
              <Text style={styles.emptyText}>
                Try changing your search or filter criteria.
              </Text>
            </View>
          ) : (
            paginatedTransactions.map((txn) => {
              const statusStyle = getStatusStyle(
                txn.paymentStatus
              );

              return (
                <View
                  key={txn.transactionId}
                  style={styles.transactionCard}
                >
                  <View style={styles.transactionTop}>
                    <View style={styles.transactionIdGroup}>
                      <Text style={styles.transactionId}>
                        Transaction ID :{" "}
                        {formatTransactionCode(txn.transactionId)}
                      </Text>
                      <Text style={styles.bookingId}>
                        Booking ID: {formatBookingCode(txn.bookingId)}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: statusStyle.backgroundColor },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: statusStyle.color },
                        ]}
                      >
                        {txn.paymentStatus}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.transactionDivider} />

                  <Text style={styles.customerName}>
                    {txn.customerName}
                  </Text>

                  <View style={styles.stationRow}>
                    <MapPin
                      size={14}
                      color={COLORS.secondary}
                    />
                    <Text style={styles.stationName}>
                      {txn.chargingStation}
                    </Text>
                  </View>

                  <View style={styles.transactionInfoGrid}>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.infoLabel}>
                        Booking Date
                      </Text>
                      <Text style={styles.infoValue}>
                        {txn.bookingDate}
                      </Text>
                    </View>

                    <View style={styles.transactionInfo}>
                      <Text style={styles.infoLabel}>
                        Total Amount
                      </Text>
                      <Text style={styles.infoValue}>
                        {formatINR(txn.totalAmount)}
                      </Text>
                    </View>

                    <View style={styles.transactionInfo}>
                      <Text style={styles.infoLabel}>
                        Commission
                      </Text>
                      <Text style={styles.infoValue}>
                        {formatINR(txn.platformCommission)}
                      </Text>
                    </View>

                    <View style={styles.transactionInfo}>
                      <Text style={styles.infoLabel}>
                        Supplier Earnings
                      </Text>
                      <Text style={styles.earningValue}>
                        {formatINR(txn.supplierEarnings)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.transactionBottom}>
                    <Text style={styles.paymentDate}>
                      Charging: {txn.chargingStatus}
                    </Text>

                    <TouchableOpacity
                      style={styles.viewButton}
                      onPress={() => setSelectedTxn(txn)}
                    >
                      <Eye
                        size={15}
                        color={COLORS.primaryDark}
                      />
                      <Text style={styles.viewButtonText}>
                        View Details
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* PAGINATION */}

        <View style={styles.paginationContainer}>
          <Text style={styles.paginationText}>
            {filteredTransactions.length === 0
              ? "Showing 0 transactions"
              : `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(
                  safePage * pageSize,
                  filteredTransactions.length
                )} of ${filteredTransactions.length}`}
          </Text>

          <View style={styles.paginationButtons}>
            <TouchableOpacity
              disabled={safePage <= 1}
              onPress={() =>
                setCurrentPage((page) =>
                  Math.max(1, page - 1)
                )
              }
              style={[
                styles.pageButton,
                safePage <= 1 && styles.pageButtonDisabled,
              ]}
            >
              <ChevronLeft
                size={18}
                color={
                  safePage <= 1
                    ? COLORS.muted
                    : COLORS.primaryDark
                }
              />
            </TouchableOpacity>

            <Text style={styles.pageNumber}>
              {safePage} / {totalPages}
            </Text>

            <TouchableOpacity
              disabled={safePage >= totalPages}
              onPress={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              style={[
                styles.pageButton,
                safePage >= totalPages &&
                  styles.pageButtonDisabled,
              ]}
            >
              <ChevronRight
                size={18}
                color={
                  safePage >= totalPages
                    ? COLORS.muted
                    : COLORS.primaryDark
                }
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* MOBILE CALENDAR DATE PICKER MODAL */}

      <Modal
        visible={calendarTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarTarget(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setCalendarTarget(null)}
        >
          <Pressable
            style={styles.calendarModalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {calendarTarget === "start"
                  ? "Select Start Date"
                  : "Select End Date"}
              </Text>

              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setCalendarTarget(null)}
              >
                <X size={18} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.calendarNavRow}>
              <TouchableOpacity
                onPress={() => changePickerMonth(-1)}
                style={styles.pageButton}
              >
                <ChevronLeft
                  size={18}
                  color={COLORS.primaryDark}
                />
              </TouchableOpacity>

              <Text style={styles.calendarMonthLabel}>
                {MONTH_NAMES[pickerMonth]} {pickerYear}
              </Text>

              <TouchableOpacity
                onPress={() => changePickerMonth(1)}
                style={styles.pageButton}
              >
                <ChevronRight
                  size={18}
                  color={COLORS.primaryDark}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.calendarWeekRow}>
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                (dayName) => (
                  <Text
                    key={dayName}
                    style={styles.calendarWeekDay}
                  >
                    {dayName}
                  </Text>
                )
              )}
            </View>

            <View style={styles.calendarDaysGrid}>
              {calendarDays.map((day, idx) => {
                if (!day) {
                  return (
                    <View
                      key={`empty-${idx}`}
                      style={styles.calendarDayCell}
                    />
                  );
                }

                const iso = formatDateISO(
                  pickerYear,
                  pickerMonth,
                  day
                );
                const selectedIso =
                  calendarTarget === "start"
                    ? startDate
                    : endDate;
                const isSelected = iso === selectedIso;

                return (
                  <TouchableOpacity
                    key={iso}
                    onPress={() => handleSelectCalendarDay(day)}
                    style={[
                      styles.calendarDayCell,
                      isSelected &&
                        styles.calendarDayCellSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.calendarDayText,
                        isSelected &&
                          styles.calendarDayTextSelected,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* TRANSACTION DETAILS MODAL */}

      <Modal
        visible={selectedTxn !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedTxn(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSelectedTxn(null)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  Transaction Details
                </Text>
                <Text style={styles.modalSubtitle}>
                  Complete payment and charging details
                </Text>
              </View>

              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setSelectedTxn(null)}
              >
                <X
                  size={20}
                  color={COLORS.text}
                />
              </TouchableOpacity>
            </View>

            {selectedTxn && (
              <ScrollView
                showsVerticalScrollIndicator={false}
                style={styles.modalScroll}
              >
                <DetailRow
                  label="Transaction ID"
                  value={formatTransactionCode(
                    selectedTxn.transactionId
                  )}
                />

                <DetailRow
                  label="Booking ID"
                  value={formatBookingCode(
                    selectedTxn.bookingId
                  )}
                />

                <DetailRow
                  label="Customer Name"
                  value={selectedTxn.customerName}
                />

                <DetailRow
                  label="Charging Station"
                  value={selectedTxn.chargingStation}
                />

                <DetailRow
                  label="Booking Date"
                  value={selectedTxn.bookingDate}
                />

                {selectedTxn.scheduledChargingDate && (
                  <DetailRow
                    label="Scheduled Charging Date"
                    value={selectedTxn.scheduledChargingDate}
                  />
                )}

                <View style={styles.modalStatusContainer}>
                  <Text style={styles.detailLabel}>
                    Charging Status
                  </Text>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: getChargingStatusStyle(
                          selectedTxn.chargingStatus
                        ).backgroundColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: getChargingStatusStyle(
                            selectedTxn.chargingStatus
                          ).color,
                        },
                      ]}
                    >
                      {selectedTxn.chargingStatus}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalStatusContainer}>
                  <Text style={styles.detailLabel}>
                    Payment Status
                  </Text>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: getStatusStyle(
                          selectedTxn.paymentStatus
                        ).backgroundColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: getStatusStyle(
                            selectedTxn.paymentStatus
                          ).color,
                        },
                      ]}
                    >
                      {selectedTxn.paymentStatus}
                    </Text>
                  </View>
                </View>

                <DetailRow
                  label="Transaction Amount"
                  value={formatINR(selectedTxn.totalAmount)}
                  bold
                />

                <DetailRow
                  label="Platform Commission"
                  value={formatINR(
                    selectedTxn.platformCommission
                  )}
                />

                <DetailRow
                  label="Supplier Earnings"
                  value={formatINR(
                    selectedTxn.supplierEarnings
                  )}
                  bold
                />
              </ScrollView>
            )}

            <TouchableOpacity
              style={styles.modalDoneButton}
              onPress={() => setSelectedTxn(null)}
            >
              <Text style={styles.modalDoneText}>
                Close Details
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}