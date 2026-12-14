import { BlurView } from "expo-blur";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type TripStatus = "Completed" | "Cancelled" | "In Progress";

type Trip = {
  id: string;
  from: string;
  to: string;
  date: string;
  distance: number;
  cost: number;
  energy: number;
  status: TripStatus;
  vehicle: string;
  battery: number;
  endBattery: number;
  duration: string;
};

type PickerTarget = "start" | "end" | null;

const COLORS = {
  background: "#080D0D",
  panel: "rgba(20, 32, 30, 0.85)",
  card: "rgba(255, 255, 255, 0.07)",
  green: "#19F58A",
  greenDark: "#0BCB70",
  white: "#FFFFFF",
  muted: "#C0CECA",
  border: "rgba(220, 255, 240, 0.30)",
  input: "rgba(255, 255, 255, 0.07)",
  yellow: "#FFE59A",
  red: "#FF8585",
};

const initialTrips: Trip[] = [
  {
    id: "TRP-001",
    from: "Hyderabad",
    to: "Warangal",
    date: "2026-11-14",
    distance: 145,
    cost: 320,
    energy: 22,
    status: "Completed",
    vehicle: "Tata Nexon EV",
    battery: 100,
    endBattery: 18,
    duration: "2h 15m",
  },
  {
    id: "TRP-002",
    from: "Madhapur",
    to: "Gachibowli",
    date: "2026-11-12",
    distance: 18,
    cost: 55,
    energy: 3,
    status: "Cancelled",
    vehicle: "Tata Nexon EV",
    battery: 78,
    endBattery: 75,
    duration: "25m",
  },
  {
    id: "TRP-003",
    from: "Banjara Hills",
    to: "Shamshabad",
    date: "2026-11-10",
    distance: 42,
    cost: 120,
    energy: 8,
    status: "Completed",
    vehicle: "MG ZS EV",
    battery: 95,
    endBattery: 65,
    duration: "55m",
  },
];

const VEHICLES = [
  "Tata Nexon EV",
  "MG ZS EV",
  "Tata Tiago EV",
  "Mahindra XUV400 EV",
];

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const dateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (value: string | Date | null) => {
  if (!value) return "";

  const date = typeof value === "string"
    ? new Date(`${value}T00:00:00`)
    : value;

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${day}/${month}/${date.getFullYear()}`;
};

const getStatusColor = (status: TripStatus) => {
  if (status === "Completed") return COLORS.green;
  if (status === "Cancelled") return "#D0D0D0";
  return COLORS.yellow;
};
const GlassCard = ({ children, style }: any) => (
  <View style={[{ borderRadius: 20, overflow: "hidden" }, style]}>
    <BlurView
      intensity={35}
      tint="dark"
      style={{
        padding: 14,
        backgroundColor: "rgba(255,255,255,0.06)",
        borderWidth: 1,
        borderColor: "rgba(220,255,240,0.30)",
        borderRadius: 20,
      }}
    >
      {children}
    </BlurView>
  </View>
);
const TripsScreen = () => {
  const [trips, setTrips] = useState<Trip[]>(initialTrips);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [vehicle, setVehicle] = useState("Tata Nexon EV");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedStart, setAppliedStart] = useState("");
  const [appliedEnd, setAppliedEnd] = useState("");

  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<Trip | null>(initialTrips[0]);

  const [message, setMessage] = useState("");
  const [showVehiclePicker, setShowVehiclePicker] = useState(false);

  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const [visibleMonth, setVisibleMonth] = useState(new Date());

  const totalDistance = trips
    .filter((trip) => trip.status === "Completed")
    .reduce((sum, trip) => sum + trip.distance, 0);

  const totalCost = trips.reduce((sum, trip) => sum + trip.cost, 0);
  const totalEnergy = trips.reduce((sum, trip) => sum + trip.energy, 0);

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      const searchMatch =
        trip.id.toLowerCase().includes(search.toLowerCase()) ||
        trip.from.toLowerCase().includes(search.toLowerCase()) ||
        trip.to.toLowerCase().includes(search.toLowerCase());

      return (
        searchMatch &&
        (filter === "All" || trip.status === filter) &&
        (!appliedStart || trip.date >= appliedStart) &&
        (!appliedEnd || trip.date <= appliedEnd)
      );
    });
  }, [trips, search, filter, appliedStart, appliedEnd]);

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const totalDays = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(offset).fill(null),
      ...Array.from({ length: totalDays }, (_, index) => index + 1),
    ];
  }, [visibleMonth]);

  const openCalendar = (target: "start" | "end") => {
    const currentValue = target === "start" ? startDate : endDate;

    const initialDate = currentValue
      ? new Date(`${currentValue}T00:00:00`)
      : new Date();

    setVisibleMonth(
      new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
    );

    setPickerTarget(target);
  };

  const closeCalendar = () => setPickerTarget(null);

  const changeMonth = (amount: number) => {
    setVisibleMonth(
      new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth() + amount,
        1
      )
    );
  };

  const selectDate = (day: number) => {
    const selectedDate = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth(),
      day
    );

    const value = dateKey(selectedDate);

    if (pickerTarget === "start") {
      setStartDate(value);
      if (endDate && value > endDate) setEndDate("");
    }

    if (pickerTarget === "end") {
      if (startDate && value < startDate) {
        Alert.alert("Invalid Date", "End Date cannot be earlier than Start Date.");
        return;
      }
      setEndDate(value);
    }

    closeCalendar();
  };

  const selectToday = () => {
    const today = dateKey(new Date());

    if (pickerTarget === "start") {
      setStartDate(today);
      if (endDate && today > endDate) setEndDate("");
    }

    if (pickerTarget === "end") {
      if (startDate && today < startDate) {
        Alert.alert("Invalid Date", "End Date cannot be earlier than Start Date.");
        return;
      }
      setEndDate(today);
    }

    closeCalendar();
  };

  const applyDateSearch = () => {
    if (startDate && endDate && startDate > endDate) {
      Alert.alert(
        "Invalid Date Range",
        "Start Date must be earlier than End Date."
      );
      return;
    }

    setAppliedStart(startDate);
    setAppliedEnd(endDate);
  };

  const startTrip = () => {
    setMessage("");

    if (!from.trim() || !to.trim()) {
      setMessage("Please enter both starting location and destination.");
      return;
    }

    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      setMessage("Start and destination must be different.");
      return;
    }

    if (activeTrip) {
      setMessage("Please end your current trip first.");
      return;
    }

    const trip: Trip = {
      id: "TRP-" + Date.now().toString().slice(-6),
      from: from.trim(),
      to: to.trim(),
      date: dateKey(new Date()),
      distance: 0,
      cost: 0,
      energy: 0,
      status: "In Progress",
      vehicle,
      battery: 78,
      endBattery: 78,
      duration: "0m",
    };

    setTrips((previous) => [trip, ...previous]);
    setActiveTrip(trip);
    setSelected(trip);
    setFrom("");
    setTo("");
    setPaused(false);
    setMessage("Your trip has been started successfully!");
  };

  const endTrip = () => {
    if (!activeTrip) return;

    const completed: Trip = {
      ...activeTrip,
      status: "Completed",
      distance: 120,
      cost: 280,
      energy: 20,
      endBattery: 58,
      duration: "2h 15m",
    };

    setTrips((previous) =>
      previous.map((trip) => trip.id === completed.id ? completed : trip)
    );

    setSelected(completed);
    setActiveTrip(null);
    setPaused(false);
    setMessage("Trip completed successfully!");
    Alert.alert("Trip Completed", "Your trip has been completed successfully.");
  };

  const cancelTrip = () => {
    if (!activeTrip) return;

    Alert.alert(
      "Cancel Trip",
      "Are you sure you want to cancel this trip?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            const cancelled: Trip = {
              ...activeTrip,
              status: "Cancelled",
            };

            setTrips((previous) =>
              previous.map((trip) => trip.id === cancelled.id ? cancelled : trip)
            );

            setSelected(cancelled);
            setActiveTrip(null);
            setPaused(false);
            setMessage("Trip cancelled.");
          },
        },
      ]
    );
  };

  const downloadInvoice = async (trip: Trip) => {
    const content = `
EV CHARGE - TRIP INVOICE

Trip ID: ${trip.id}
Vehicle: ${trip.vehicle}
From: ${trip.from}
To: ${trip.to}
Date: ${formatDate(trip.date)}
Distance: ${trip.distance} km
Duration: ${trip.duration}
Start Battery: ${trip.battery}%
End Battery: ${trip.endBattery}%
Energy Consumed: ${trip.energy} kWh
Total Cost: Rs. ${trip.cost}
Payment Method: Wallet
Status: ${trip.status}

Thank you for choosing EV CHARGE!
`;

    try {
      await Share.share({
        title: `${trip.id} Invoice`,
        message: content,
      });
    } catch {
      Alert.alert("Invoice", content);
    }
  };

  const swapLocations = () => {
    setFrom(to);
    setTo(from);
  };

  const renderStat = (icon: string, value: string, label: string) => (
    <View style={styles.stat}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const renderDetail = (label: string, value: string) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );

  const renderTripRow = (trip: Trip) => (
    <View key={trip.id} style={styles.tripTableRow}>
      <View style={styles.tripTableCell}>
        <Text style={styles.tripId}>{trip.id}</Text>
      </View>

      <View style={[styles.tripTableCell, styles.routeCell]}>
        <Text style={styles.tableValue}>{trip.from} → {trip.to}</Text>
      </View>

      <View style={styles.tripTableCell}>
        <Text style={styles.tableValue}>{formatDate(trip.date)}</Text>
      </View>

      <View style={styles.tripTableCell}>
        <Text style={styles.tableValue}>{trip.distance} km</Text>
      </View>

      <View style={styles.tripTableCell}>
        <Text style={styles.tableValue}>₹{trip.cost}</Text>
      </View>

      <View style={styles.tripTableCell}>
        <Text style={[styles.statusText, { color: getStatusColor(trip.status) }]}>
          {trip.status}
        </Text>
      </View>

      <View style={[styles.tripTableCell, styles.actionCell]}>
        <Pressable
          style={styles.smallOutlineButton}
          onPress={() => setSelected(trip)}
        >
          <Text style={styles.smallOutlineText}>View</Text>
        </Pressable>

        <Pressable
          style={styles.smallOutlineButton}
          onPress={() => downloadInvoice(trip)}
        >
          <Text style={styles.smallOutlineText}>↓</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.container}>

          {/* HEADER */}
          <View style={styles.header}>
            <View>
              <View style={styles.brand}>
                <Text style={styles.brandIcon}>⚡</Text>
                <View>
                  <Text style={styles.brandName}>EV CHARGE</Text>
                  <Text style={styles.brandTagline}>DRIVE SMARTER</Text>
                </View>
              </View>

              <View style={styles.pageHeading}>
                <Text style={styles.heading}>
                  My <Text style={styles.greenText}>Trips</Text>
                </Text>
                <Text style={styles.subtitle}>
                  Plan, track and manage your EV journeys
                </Text>
              </View>
            </View>

            <Text style={styles.headerIcons}>♧  ◉</Text>
          </View>

          {/* FOUR STATISTICS */}
          <View style={styles.statsGrid}>
            {renderStat("⌖", String(trips.length), "Total Trips")}
            {renderStat("▰", `${totalDistance} km`, "Distance Travelled")}
            {renderStat("▣", `₹${totalCost}`, "Total Cost")}
            {renderStat("▯", `${totalEnergy} kWh`, "Energy Consumed")}
          </View>

          {/* DATE SEARCH */}
          <View style={styles.dateSearch}>
            <View style={styles.dateField}>
              <Text style={styles.fieldLabel}>Start Date</Text>
              <Pressable
                style={styles.dateInput}
                onPress={() => openCalendar("start")}
              >
                <Text style={[styles.dateText, !startDate && styles.placeholder]}>
                  {startDate ? formatDate(startDate) : "DD/MM/YYYY"}
                </Text>
                <Text style={styles.calendarIcon}>▦</Text>
              </Pressable>
            </View>

            <View style={styles.dateField}>
              <Text style={styles.fieldLabel}>End Date</Text>
              <Pressable
                style={styles.dateInput}
                onPress={() => openCalendar("end")}
              >
                <Text style={[styles.dateText, !endDate && styles.placeholder]}>
                  {endDate ? formatDate(endDate) : "DD/MM/YYYY"}
                </Text>
                <Text style={styles.calendarIcon}>▦</Text>
              </Pressable>
            </View>

            <Pressable style={styles.searchDateButton} onPress={applyDateSearch}>
              <Text style={styles.searchDateText}>⌕ Search</Text>
            </Pressable>
          </View>

          {/* START NEW TRIP */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Text style={styles.sectionIcon}>⚡ </Text>
              Start a New Trip
            </Text>

            <View style={styles.locationRow}>
              <View style={styles.locationField}>
                <Text style={styles.fieldLabel}>📍 From</Text>
                <TextInput
                  style={styles.locationInput}
                  placeholder="Enter Your Location..."
                  placeholderTextColor="#A5B8B1"
                  value={from}
                  onChangeText={setFrom}
                />
              </View>

              <Pressable style={styles.swapButton} onPress={swapLocations}>
                <Text style={styles.swapText}>⇄</Text>
              </Pressable>

              <View style={styles.locationField}>
                <Text style={styles.fieldLabel}>🏁 To</Text>
                <TextInput
                  style={styles.locationInput}
                  placeholder="Enter Destination..."
                  placeholderTextColor="#A5B8B1"
                  value={to}
                  onChangeText={setTo}
                />
              </View>
            </View>

            <View style={styles.vehicleRow}>
              <View style={styles.vehicleField}>
                <Text style={styles.fieldLabel}>🚘 Vehicle</Text>
                <Pressable
                  style={styles.vehicleSelect}
                  onPress={() => setShowVehiclePicker(true)}
                >
                  <Text style={styles.vehicleSelectText}>{vehicle}</Text>
                  <Text style={styles.dropdownArrow}>⌄</Text>
                </Pressable>
              </View>

              <Pressable
                style={[styles.startButton, !!activeTrip && styles.disabledButton]}
                disabled={!!activeTrip}
                onPress={startTrip}
              >
                <Text style={styles.startButtonText}>▶ Start Trip</Text>
              </Pressable>
            </View>

            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleInfoText}>
                🚘 Reg No: <Text style={styles.greenText}>TS07EV1234</Text>
              </Text>
              <Text style={styles.vehicleInfoText}>
                Battery: <Text style={styles.greenText}>78%</Text>
              </Text>
              <Text style={styles.vehicleInfoText}>
                Est. Distance: <Text style={styles.greenText}>120 km</Text>
              </Text>
              <Text style={styles.vehicleInfoText}>
                Est. Time: <Text style={styles.greenText}>2h 15m</Text>
              </Text>
            </View>

            {message ? <Text style={styles.notice}>{message}</Text> : null}
          </View>

          {/* ROUTE PREVIEW */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Text style={styles.sectionIcon}>◈ </Text>
              Route Preview
            </Text>

            <View style={styles.routeLayout}>
              <View style={styles.mapBox}>
                <Text style={styles.mapText}>📍 ━━━ 🚘 ━━━ 📍</Text>
              </View>

              <View style={styles.routeMetrics}>
                <View style={styles.routeMetric}>
                  <Text style={styles.routeMetricValue}>120 km</Text>
                  <Text style={styles.routeMetricLabel}>Distance</Text>
                </View>
                <View style={styles.routeMetric}>
                  <Text style={styles.routeMetricValue}>2h 15m</Text>
                  <Text style={styles.routeMetricLabel}>Travel Time</Text>
                </View>
                <View style={styles.routeMetric}>
                  <Text style={styles.routeMetricValue}>2</Text>
                  <Text style={styles.routeMetricLabel}>Charging Stops</Text>
                </View>
              </View>
            </View>
          </View>

          {/* ACTIVE TRIP */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                <Text style={styles.sectionIcon}>● </Text>
                Active Trip
              </Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusBadgeText}>
                  {activeTrip ? paused ? "Paused" : "In Progress" : "No Active Trip"}
                </Text>
              </View>
            </View>

            {activeTrip ? (
              <>
                <View style={styles.activeRoute}>
                  <View style={styles.activeLocation}>
                    <Text style={styles.activeLabel}>FROM</Text>
                    <Text style={styles.activeValue}>📍 {activeTrip.from}</Text>
                  </View>
                  <Text style={styles.activeArrow}>⟶</Text>
                  <View style={styles.activeLocation}>
                    <Text style={styles.activeLabel}>TO</Text>
                    <Text style={styles.activeValue}>🏁 {activeTrip.to}</Text>
                  </View>
                </View>

                <View style={styles.activeMetrics}>
                  <View style={styles.activeMetric}>
                    <Text style={styles.activeLabel}>Distance</Text>
                    <Text style={styles.activeValue}>120 km</Text>
                  </View>
                  <View style={styles.activeMetric}>
                    <Text style={styles.activeLabel}>Battery</Text>
                    <Text style={styles.activeValue}>78%</Text>
                  </View>
                  <View style={styles.activeMetric}>
                    <Text style={styles.activeLabel}>Elapsed</Text>
                    <Text style={styles.activeValue}>0m</Text>
                  </View>
                  <View style={styles.activeMetric}>
                    <Text style={styles.activeLabel}>ETA</Text>
                    <Text style={styles.activeValue}>--:--</Text>
                  </View>
                </View>

                <View style={styles.progressTrack}>
                  <View style={styles.progressFill} />
                </View>

                <View style={styles.activeActions}>
                  <Pressable
                    style={styles.outlineButton}
                    onPress={() => setPaused(!paused)}
                  >
                    <Text style={styles.outlineButtonText}>
                      {paused ? "▶ Resume Trip" : "Ⅱ Pause Trip"}
                    </Text>
                  </Pressable>
                  <Pressable style={styles.endButton} onPress={endTrip}>
                    <Text style={styles.endButtonText}>■ End Trip</Text>
                  </Pressable>
                  <Pressable style={styles.outlineButton} onPress={cancelTrip}>
                    <Text style={styles.outlineButtonText}>✕ Cancel Trip</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <Text style={styles.noData}>
                No active trip. Start a new journey above.
              </Text>
            )}
          </View>

          {/* TRIP HISTORY */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                <Text style={styles.sectionIcon}>◴ </Text>
                Trip History
              </Text>
            </View>

            <View style={styles.historyTools}>
              <TextInput
                style={styles.historySearch}
                placeholder="Search Trip ID..."
                placeholderTextColor="#A5B8B1"
                value={search}
                onChangeText={setSearch}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {["All", "Completed", "Cancelled", "In Progress"].map((item) => (
                <Pressable
                  key={item}
                  style={[
                    styles.filterButton,
                    filter === item && styles.filterButtonActive,
                  ]}
                  onPress={() => setFilter(item)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      filter === item && styles.filterTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator style={styles.tableScroll}>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  {["Trip ID", "Route", "Date", "Distance", "Cost", "Status", "Actions"].map((heading) => (
                    <Text key={heading} style={styles.tableHeading}>{heading}</Text>
                  ))}
                </View>

                {filteredTrips.length > 0 ? (
                  filteredTrips.map(renderTripRow)
                ) : (
                  <Text style={styles.noData}>No trips found.</Text>
                )}
              </View>
            </ScrollView>
          </View>

          {/* TRIP DETAILS */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                <Text style={styles.sectionIcon}>▤ </Text>
                Trip Details
              </Text>

              {selected && (
                <Pressable
                  style={styles.downloadButton}
                  onPress={() => downloadInvoice(selected)}
                >
                  <Text style={styles.downloadButtonText}>↓ Download Invoice</Text>
                </Pressable>
              )}
            </View>

            {selected ? (
              <>
                <View style={styles.detailsGrid}>
                  <View style={styles.detailsColumn}>
                    {renderDetail("Trip ID", selected.id)}
                    {renderDetail("Vehicle", selected.vehicle)}
                    {renderDetail("Vehicle No.", "TS07EV1234")}
                    {renderDetail("Start Battery", `${selected.battery}%`)}
                    {renderDetail("End Battery", `${selected.endBattery}%`)}
                  </View>

                  <View style={styles.detailsColumn}>
                    {renderDetail("Start Location", selected.from)}
                    {renderDetail("Destination", selected.to)}
                    {renderDetail("Date", formatDate(selected.date))}
                    {renderDetail("Duration", selected.duration)}
                    {renderDetail("Status", selected.status)}
                  </View>

                  <View style={styles.detailsColumn}>
                    {renderDetail("Distance", `${selected.distance} km`)}
                    {renderDetail("Energy", `${selected.energy} kWh`)}
                    {renderDetail("Charging Stops", "1")}
                    {renderDetail("Total Cost", `₹${selected.cost}`)}
                    {renderDetail("Payment", "Wallet")}
                  </View>
                </View>

                <View style={styles.invoiceFooter}>
                  <Text style={styles.selectedText}>
                    Selected: <Text style={styles.greenText}>{selected.id}</Text>
                  </Text>
                  <Pressable
                    style={styles.downloadButton}
                    onPress={() => downloadInvoice(selected)}
                  >
                    <Text style={styles.downloadButtonText}>Download Trip Receipt</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <Text style={styles.noData}>Select a trip to view details.</Text>
            )}
          </View>

          <Text style={styles.footer}>
            EV CHARGE • DRIVE SMARTER • TRAVEL GREENER
          </Text>
        </View>
      </ScrollView>

      {/* VEHICLE SELECTION MODAL */}
      <Modal
        visible={showVehiclePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowVehiclePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.vehicleModal}>
            <Text style={styles.modalTitle}>Select Vehicle</Text>

            {VEHICLES.map((item) => (
              <Pressable
                key={item}
                style={[
                  styles.vehicleOption,
                  vehicle === item && styles.vehicleOptionActive,
                ]}
                onPress={() => {
                  setVehicle(item);
                  setShowVehiclePicker(false);
                }}
              >
                <Text
                  style={[
                    styles.vehicleOptionText,
                    vehicle === item && styles.greenText,
                  ]}
                >
                  🚘 {item}
                </Text>
              </Pressable>
            ))}

            <Pressable
              style={styles.modalCancel}
              onPress={() => setShowVehiclePicker(false)}
            >
              <Text style={styles.outlineButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* CUSTOM CALENDAR */}
      <Modal
        visible={pickerTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={closeCalendar}
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <View style={styles.calendarModal}>
            <View style={styles.calendarHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  Select {pickerTarget === "start" ? "Start Date" : "End Date"}
                </Text>
                <Text style={styles.calendarSubtitle}>Choose your preferred date</Text>
              </View>

              <Pressable onPress={closeCalendar} style={styles.calendarClose}>
                <Text style={styles.calendarCloseText}>✕</Text>
              </Pressable>
            </View>

            <View style={styles.monthNavigation}>
              <Pressable style={styles.monthArrow} onPress={() => changeMonth(-1)}>
                <Text style={styles.monthArrowText}>‹</Text>
              </Pressable>

              <Text style={styles.monthTitle}>
                {MONTHS[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}
              </Text>

              <Pressable style={styles.monthArrow} onPress={() => changeMonth(1)}>
                <Text style={styles.monthArrowText}>›</Text>
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEK_DAYS.map((day) => (
                <View key={day} style={styles.weekCell}>
                  <Text style={styles.weekDay}>{day}</Text>
                </View>
              ))}
            </View>

            <View style={styles.calendarGrid}>
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <View key={`empty-${index}`} style={styles.calendarDay} />;
                }

                const currentDate = new Date(
                  visibleMonth.getFullYear(),
                  visibleMonth.getMonth(),
                  day
                );

                const value = dateKey(currentDate);
                const today = dateKey(new Date());
                const selectedValue = pickerTarget === "start" ? startDate : endDate;
                const isSelected = selectedValue === value;
                const isToday = today === value;

                const isDisabled =
                  pickerTarget === "end" && !!startDate && value < startDate;

                return (
                  <Pressable
                    key={day}
                    disabled={isDisabled}
                    onPress={() => selectDate(day)}
                    style={[
                      styles.calendarDay,
                      isToday && styles.todayDay,
                      isSelected && styles.selectedDay,
                      isDisabled && styles.disabledDay,
                    ]}
                  >
                    <Text
                      style={[
                        styles.calendarDayText,
                        isSelected && styles.selectedDayText,
                        isDisabled && styles.disabledDayText,
                      ]}
                    >
                      {day}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.calendarFooter}>
              <Pressable style={styles.calendarCancel} onPress={closeCalendar}>
                <Text style={styles.calendarCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.calendarToday} onPress={selectToday}>
                <Text style={styles.calendarTodayText}>Today</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default TripsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  container: {
    width: "100%",
    maxWidth: 700,
    alignSelf: "center",
  },

  // HEADER
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 20,
    backgroundColor: "rgba(30, 46, 44, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(190, 220, 210, 0.45)",
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: COLORS.green,
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  brandIcon: {
    fontSize: 30,
    color: COLORS.green,
  },
  brandName: {
    color: COLORS.green,
    fontSize: 19,
    fontWeight: "900",
  },
  brandTagline: {
    color: "#C3D9CB",
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 3,
  },
  headerIcons: {
    color: COLORS.green,
    fontSize: 19,
  },
  pageHeading: {
    marginTop: 22,
  },
  heading: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "900",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 7,
  },
  greenText: {
    color: COLORS.green,
  },

  // GLASS SECTIONS
section: {
  padding: 0,
  marginBottom: 13,
  backgroundColor: "rgba(255,255,255,0.05)",
  borderWidth: 1,
  borderColor: "rgba(220,255,240,0.30)",
  borderRadius: 20,
  overflow: "hidden",
  shadowColor: "#19F58A",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.18,
  shadowRadius: 12,
  elevation: 7,
},
  sectionTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  sectionIcon: {
    color: COLORS.green,
    fontSize: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  // STATISTICS
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  stat: {
    width: "48.5%",
    flexGrow: 1,
    backgroundColor: "rgba(30, 48, 46, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(190, 230, 215, 0.48)",
    borderRadius: 20,
    paddingVertical: 13,
    paddingHorizontal: 4,
    alignItems: "center",
    shadowColor: COLORS.green,
    shadowOpacity: 0.20,
    shadowRadius: 10,
    elevation: 6,
  },
  statIcon: {
    color: COLORS.green,
    fontSize: 19,
  },
  statValue: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
    marginVertical: 5,
  },
  statLabel: {
    color: "#C5D8D1",
    fontSize: 10,
    textAlign: "center",
  },

  // DATE SEARCH
  dateSearch: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 7,
    marginBottom: 12,
  },
  dateField: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "rgba(35, 51, 50, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(190, 220, 210, 0.45)",
    borderRadius: 15,
    padding: 9,
  },
  fieldLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginBottom: 6,
  },
  dateInput: {
    minHeight: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: {
    color: COLORS.white,
    fontSize: 11,
    flexShrink: 1,
  },
  placeholder: {
    color: "#A5B8B1",
  },
  calendarIcon: {
    color: COLORS.green,
    fontSize: 19,
  },
  searchDateButton: {
    backgroundColor: COLORS.green,
    borderRadius: 25,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.green,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  searchDateText: {
    color: "#03200E",
    fontSize: 11,
    fontWeight: "900",
  },

  // START NEW TRIP
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationField: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "rgba(35, 51, 50, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(190, 220, 210, 0.45)",
    borderRadius: 15,
    padding: 9,
  },
  locationInput: {
    color: COLORS.white,
    fontSize: 11,
    paddingVertical: 3,
  },
  swapButton: {
    width: 29,
    height: 29,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.green,
    backgroundColor: "rgba(25, 244, 93, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  swapText: {
    color: COLORS.green,
    fontSize: 18,
  },
  vehicleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginTop: 9,
  },
  vehicleField: {
    flex: 1,
    backgroundColor: "rgba(35, 51, 50, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(190, 220, 210, 0.45)",
    borderRadius: 15,
    padding: 9,
  },
  vehicleSelect: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 27,
  },
  vehicleSelectText: {
    color: COLORS.white,
    fontSize: 11,
  },
  dropdownArrow: {
    color: COLORS.green,
    fontSize: 18,
  },
  startButton: {
    backgroundColor: COLORS.green,
    borderRadius: 25,
    paddingHorizontal: 13,
    paddingVertical: 12,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.green,
    shadowOpacity: 0.35,
    shadowRadius: 9,
    elevation: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
  startButtonText: {
    color: "#03200E",
    fontSize: 11,
    fontWeight: "900",
  },
  vehicleInfo: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 9,
    marginTop: 12,
  },
  vehicleInfoText: {
    color: COLORS.muted,
    fontSize: 10,
  },
  notice: {
    color: COLORS.green,
    fontSize: 11,
    marginTop: 10,
  },

  // ROUTE PREVIEW
  routeLayout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  mapBox: {
    flex: 1,
    minHeight: 95,
    borderWidth: 1,
    borderColor: "rgba(25, 244, 93, 0.65)",
    borderRadius: 18,
    backgroundColor: "rgba(24, 44, 40, 0.85)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.green,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 7,
  },
  mapText: {
    color: COLORS.green,
    fontSize: 15,
  },
  routeMetrics: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    gap: 8,
  },
  routeMetric: {
    alignItems: "center",
    minWidth: 65,
  },
  routeMetricValue: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "900",
  },
  routeMetricLabel: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 5,
    textAlign: "center",
  },

  // ACTIVE TRIP
  statusBadge: {
    backgroundColor: "rgba(255, 229, 154, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 229, 154, 0.35)",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  statusBadgeText: {
    color: COLORS.yellow,
    fontSize: 9,
    fontWeight: "800",
  },
  activeRoute: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
    padding: 11,
    backgroundColor: "rgba(35, 51, 50, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(190, 220, 210, 0.4)",
    borderRadius: 15,
  },
  activeLocation: {
    flex: 1,
    minWidth: 90,
  },
  activeLabel: {
    color: COLORS.muted,
    fontSize: 9,
    marginBottom: 5,
  },
  activeValue: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "800",
  },
  activeArrow: {
    color: COLORS.green,
    fontSize: 20,
  },
  activeMetrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
  },
  activeMetric: {
    width: "25%",
    padding: 6,
    borderRightWidth: 1,
    borderRightColor: "rgba(190, 220, 210, 0.25)",
  },
  progressTrack: {
    height: 7,
    backgroundColor: "#344D43",
    borderRadius: 20,
    marginTop: 12,
    overflow: "hidden",
  },
  progressFill: {
    width: "65%",
    height: "100%",
    backgroundColor: COLORS.green,
  },
  activeActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 12,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: COLORS.green,
    borderRadius: 25,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: "rgba(25, 244, 93, 0.07)",
  },
  outlineButtonText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "700",
  },
  endButton: {
    backgroundColor: COLORS.green,
    borderRadius: 25,
    paddingHorizontal: 13,
    paddingVertical: 9,
    shadowColor: COLORS.green,
    shadowOpacity: 0.3,
    shadowRadius: 7,
    elevation: 4,
  },
  endButtonText: {
    color: "#03200E",
    fontSize: 10,
    fontWeight: "900",
  },
  noData: {
    color: COLORS.muted,
    textAlign: "center",
    paddingVertical: 20,
    fontSize: 12,
  },

  // TRIP HISTORY
  historyTools: {
    marginBottom: 9,
  },
  historySearch: {
    backgroundColor: "rgba(35, 51, 50, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(190, 220, 210, 0.45)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: COLORS.white,
    fontSize: 11,
  },
  filterRow: {
    gap: 5,
    paddingBottom: 10,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: "rgba(190, 220, 210, 0.4)",
    backgroundColor: "rgba(35, 51, 50, 0.75)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  filterButtonActive: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
    shadowColor: COLORS.green,
    shadowOpacity: 0.3,
    shadowRadius: 7,
    elevation: 4,
  },
  filterText: {
    color: COLORS.white,
    fontSize: 9,
  },
  filterTextActive: {
    color: "#03200E",
    fontWeight: "900",
  },
  tableScroll: {
    marginTop: 4,
  },
  table: {
    minWidth: 680,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "rgba(25, 244, 93, 0.13)",
    paddingVertical: 10,
    borderRadius: 8,
  },
  tableHeading: {
    color: "#DCEBE3",
    fontSize: 10,
    fontWeight: "900",
    width: 90,
    paddingHorizontal: 5,
  },
  tripTableRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(190, 220, 210, 0.2)",
    paddingVertical: 10,
  },
  tripTableCell: {
    width: 90,
    paddingHorizontal: 5,
    justifyContent: "center",
  },
  routeCell: {
    width: 125,
  },
  actionCell: {
    width: 100,
    flexDirection: "row",
    gap: 4,
  },
  tripId: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "800",
  },
  tableValue: {
    color: COLORS.white,
    fontSize: 9,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "800",
  },
  smallOutlineButton: {
    borderWidth: 1,
    borderColor: COLORS.green,
    borderRadius: 15,
    paddingHorizontal: 7,
    paddingVertical: 5,
    backgroundColor: "rgba(25, 244, 93, 0.06)",
  },
  smallOutlineText: {
    color: COLORS.green,
    fontSize: 9,
    fontWeight: "800",
  },

  // TRIP DETAILS
  downloadButton: {
    backgroundColor: COLORS.green,
    borderRadius: 25,
    paddingHorizontal: 11,
    paddingVertical: 9,
    shadowColor: COLORS.green,
    shadowOpacity: 0.25,
    shadowRadius: 7,
    elevation: 4,
  },
  downloadButtonText: {
    color: "#03200E",
    fontSize: 9,
    fontWeight: "900",
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  detailsColumn: {
    flex: 1,
    minWidth: "30%",
    paddingHorizontal: 7,
    borderRightWidth: 1,
    borderRightColor: "rgba(190, 220, 210, 0.25)",
  },
  detailRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(190, 220, 210, 0.18)",
    gap: 4,
  },
  detailLabel: {
    color: COLORS.muted,
    fontSize: 10,
  },
  detailValue: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "800",
  },
  invoiceFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 9,
    borderTopWidth: 1,
    borderTopColor: "rgba(190, 220, 210, 0.3)",
    marginTop: 11,
    paddingTop: 11,
  },
  selectedText: {
    color: COLORS.white,
    fontSize: 10,
  },
  footer: {
    textAlign: "center",
    color: "#91AAA0",
    fontSize: 9,
    padding: 15,
  },

  // MODALS
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  vehicleModal: {
    width: "100%",
    maxWidth: 390,
    backgroundColor: "#1B302B",
    borderWidth: 1,
    borderColor: "rgba(190, 230, 215, 0.5)",
    borderRadius: 20,
    padding: 18,
    shadowColor: COLORS.green,
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 9,
  },
  modalTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "900",
  },
  vehicleOption: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(190, 220, 210, 0.2)",
  },
  vehicleOptionActive: {
    backgroundColor: "rgba(25, 244, 93, 0.12)",
    borderRadius: 10,
  },
  vehicleOptionText: {
    color: COLORS.white,
    fontSize: 12,
  },
  modalCancel: {
    alignItems: "center",
    padding: 12,
    marginTop: 7,
  },

  // CALENDAR
  calendarModal: {
    width: "100%",
    maxWidth: 390,
    backgroundColor: "#1B302B",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(190, 230, 215, 0.5)",
    padding: 17,
    shadowColor: COLORS.green,
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 9,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  calendarSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  calendarClose: {
    width: 31,
    height: 31,
    borderRadius: 9,
    backgroundColor: "rgba(25, 244, 93, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  calendarCloseText: {
    color: COLORS.green,
    fontSize: 15,
  },
  monthNavigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },
  monthArrow: {
    width: 36,
    height: 36,
    backgroundColor: "rgba(25, 244, 93, 0.12)",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  monthArrowText: {
    color: COLORS.green,
    fontSize: 25,
  },
  monthTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "900",
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekCell: {
    width: "14.2857%",
    alignItems: "center",
  },
  weekDay: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "800",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  calendarDay: {
    width: "14.2857%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 30,
    marginVertical: 2,
  },
  calendarDayText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "600",
  },
  todayDay: {
    borderWidth: 1,
    borderColor: COLORS.green,
  },
  selectedDay: {
    backgroundColor: COLORS.green,
    shadowColor: COLORS.green,
    shadowOpacity: 0.35,
    shadowRadius: 7,
    elevation: 4,
  },
  selectedDayText: {
    color: COLORS.background,
    fontWeight: "900",
  },
  disabledDay: {
    opacity: 0.25,
  },
  disabledDayText: {
    color: COLORS.muted,
  },
  calendarFooter: {
    flexDirection: "row",
    gap: 10,
    marginTop: 17,
  },
  calendarCancel: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(190, 220, 210, 0.45)",
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: "rgba(35, 51, 50, 0.6)",
  },
  calendarCancelText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "800",
  },
  calendarToday: {
    flex: 1,
    backgroundColor: COLORS.green,
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 12,
    shadowColor: COLORS.green,
    shadowOpacity: 0.3,
    shadowRadius: 7,
    elevation: 4,
  },
  calendarTodayText: {
    color: COLORS.background,
    fontSize: 11,
    fontWeight: "900",
  },
});
