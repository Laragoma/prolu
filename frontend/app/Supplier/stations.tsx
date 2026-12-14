import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Modal,
  Linking,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

// ==========================================
// COLOURS
// ==========================================

const COLORS = {
  background: "#0B201B",
  card: "#103326",
  panel: "#0E261E",
  input: "#102F24",
  primary: "#4ADE80",
  lightGreen: "#174B32",
  border: "#204535",
  text: "#E5F5EE",
  secondary: "#91AFA2",
  button: "#143B29",
  danger: "#F87171",
  warning: "#FBBF24",
};

// ==========================================
// TYPES
// ==========================================

type StationStatus = "Active" | "Inactive" | "Maintenance";
type ChargerType = "AC" | "DC" | "Both";
type Page = "dashboard" | "add" | "edit" | "view" | "reviews";
type Filter = "All" | StationStatus;
type IconName = React.ComponentProps<typeof Ionicons>["name"];

interface Station {
  id: string;
  name: string;
  address: string;
  locationUrl: string;
  contact: string;
  chargerType: ChargerType;
  connectorType: string;
  capacity: string;
  totalChargers: string;
  availableChargers: string;
  price: string;
  operatingHours: string;
  status: StationStatus;
  chargerIds: string[];
  supportedModels: string[];
}

interface Review {
  id: string;
  stationId: string;
  customer: string;
  vehicle: string;
  rating: number;
  comment: string;
  date: string;
}

type StationForm = Omit<
  Station,
  "id" | "chargerIds" | "supportedModels" | "connectorType"
>;

// ==========================================
// CHARGER CONFIGURATION
// ==========================================

const chargerConfig = {
  AC: {
    connector: "Type 2",
    models: [
      "Tata Nexon EV",
      "Tata Tiago EV",
      "Tata Punch EV",
      "MG ZS EV",
      "Hyundai IONIQ 5",
      "Mahindra XUV400",
    ],
  },

  DC: {
    connector: "CCS2",
    models: [
      "Tata Nexon EV",
      "Tata Tiago EV",
      "Tata Punch EV",
      "MG ZS EV",
      "Hyundai IONIQ 5",
      "Kia EV6",
      "Mahindra XUV400",
    ],
  },

  Both: {
    connector: "Type 2 / CCS2",
    models: [
      "Tata Nexon EV",
      "Tata Tiago EV",
      "Tata Punch EV",
      "MG ZS EV",
      "Hyundai IONIQ 5",
      "Kia EV6",
      "Mahindra XUV400",
    ],
  },
};

// ==========================================
// AUTOMATIC CHARGER IDS
// ==========================================

function generateChargerIds(
  stationId: string,
  total: string | number
): string[] {
  const count = Number(total);

  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 500
  ) {
    return [];
  }

  return Array.from(
    { length: count },
    (_, index) =>
      `${stationId}-CH-${String(index + 1).padStart(3, "0")}`
  );
}

// ==========================================
// LOCATION HANDLING
// ==========================================

function resolveLocation(value: string): string | null {
  const location = value.trim();

  if (!location) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(location)
    ? location
    : /^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[/:?#][^\s]*)?$/i.test(
        location
      )
    ? `https://${location}`
    : null;

  if (candidate) {
    try {
      const url = new URL(candidate);

      if (
        url.hostname &&
        (url.protocol === "https:" ||
          url.protocol === "http:")
      ) {
        return url.toString();
      }
    } catch {
      // Treat other input as a location search.
    }
  }

  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(location)
  );
}

// ==========================================
// INITIAL STATION DATA
// ==========================================

const initialStations: Station[] = [
  {
    id: "ST-001",
    name: "Green EV Station",
    address: "Gachibowli, Hyderabad",
    locationUrl: "",
    contact: "9876543210",
    chargerType: "DC",
    connectorType: "CCS2",
    capacity: "60",
    totalChargers: "10",
    availableChargers: "8",
    price: "12",
    operatingHours: "24/7",
    status: "Active",
    chargerIds: generateChargerIds("ST-001", 10),
    supportedModels: chargerConfig.DC.models,
  },
  {
    id: "ST-002",
    name: "Eco Charge Hub",
    address: "Kukatpally, Hyderabad",
    locationUrl: "",
    contact: "9876543211",
    chargerType: "AC",
    connectorType: "Type 2",
    capacity: "22",
    totalChargers: "6",
    availableChargers: "4",
    price: "8",
    operatingHours: "24/7",
    status: "Active",
    chargerIds: generateChargerIds("ST-002", 6),
    supportedModels: chargerConfig.AC.models,
  },
  {
    id: "ST-003",
    name: "Power Charge Point",
    address: "HITEC City, Hyderabad",
    locationUrl: "",
    contact: "9876543212",
    chargerType: "Both",
    connectorType: "Type 2 / CCS2",
    capacity: "120",
    totalChargers: "8",
    availableChargers: "0",
    price: "15",
    operatingHours: "24/7",
    status: "Maintenance",
    chargerIds: generateChargerIds("ST-003", 8),
    supportedModels: chargerConfig.Both.models,
  },
  {
    id: "ST-004",
    name: "Smart EV Hub",
    address: "Madhapur, Hyderabad",
    locationUrl: "",
    contact: "9876543213",
    chargerType: "DC",
    connectorType: "CCS2",
    capacity: "50",
    totalChargers: "5",
    availableChargers: "0",
    price: "10",
    operatingHours: "09:00 AM - 10:00 PM",
    status: "Inactive",
    chargerIds: generateChargerIds("ST-004", 5),
    supportedModels: chargerConfig.DC.models,
  },
];

// ==========================================
// STATION REVIEWS
// ==========================================

const initialReviews: Review[] = [
  {
    id: "REV-001",
    stationId: "ST-001",
    customer: "Rahul Sharma",
    vehicle: "Tata Nexon EV",
    rating: 5,
    comment: "Excellent charging experience.",
    date: "10 December 2026",
  },
  {
    id: "REV-002",
    stationId: "ST-001",
    customer: "Priya Reddy",
    vehicle: "MG ZS EV",
    rating: 4,
    comment: "Good charging speed and clean station.",
    date: "9 December 2026",
  },
  {
    id: "REV-003",
    stationId: "ST-002",
    customer: "Arjun Kumar",
    vehicle: "Tata Tiago EV",
    rating: 4,
    comment: "Easy to access and affordable charging.",
    date: "8 December 2026",
  },
  {
    id: "REV-004",
    stationId: "ST-003",
    customer: "Anjali Rao",
    vehicle: "Kia EV6",
    rating: 3,
    comment: "Some chargers require maintenance.",
    date: "7 December 2026",
  },
];

// ==========================================
// EMPTY FORM
// ==========================================

const emptyForm: StationForm = {
  name: "",
  address: "",
  locationUrl: "",
  contact: "",
  chargerType: "DC",
  capacity: "",
  totalChargers: "",
  availableChargers: "",
  price: "",
  operatingHours: "24/7",
  status: "Active",
};

// ==========================================
// REUSABLE BUTTON
// ==========================================

function Button({
  title,
  icon,
  onPress,
  outline = false,
  danger = false,
}: {
  title: string;
  icon?: IconName;
  onPress: () => void;
  outline?: boolean;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.button,
        outline && styles.outlineButton,
        danger && styles.dangerButton,
      ]}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={18}
          color={danger ? COLORS.danger : COLORS.primary}
        />
      )}

      <Text
        style={[
          styles.buttonText,
          danger && { color: COLORS.danger },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

// ==========================================
// ICON BUTTON
// ==========================================

function IconButton({
  icon,
  label,
  onPress,
  danger = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.actionButton}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <Ionicons
        name={icon}
        size={18}
        color={danger ? COLORS.danger : COLORS.primary}
      />
    </TouchableOpacity>
  );
}

// ==========================================
// STATUS BADGE
// ==========================================

function StatusBadge({
  status,
}: {
  status: StationStatus;
}) {
  const color =
    status === "Active"
      ? COLORS.primary
      : status === "Maintenance"
      ? COLORS.warning
      : COLORS.secondary;

  const backgroundColor =
    status === "Active"
      ? "#174B32"
      : status === "Maintenance"
      ? "#40391D"
      : "#263C34";

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
          borderColor: color + "40",
        },
      ]}
    >
      <View
        style={[
          styles.statusDot,
          { backgroundColor: color },
        ]}
      />

      <Text style={[styles.badgeText, { color }]}>
        {status === "Maintenance"
          ? "Under Maintenance"
          : status}
      </Text>
    </View>
  );
}

// ==========================================
// SUMMARY CARDS
// ==========================================

function SummaryCard({
  title,
  count,
  icon,
  selected,
  onPress,
}: {
  title: string;
  count: number;
  icon: IconName;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.summaryCard,
        selected && styles.selectedCard,
      ]}
      activeOpacity={0.75}
      onPress={onPress}
    >
      <View style={styles.summaryIcon}>
        <Ionicons
          name={icon}
          size={25}
          color={COLORS.primary}
        />
      </View>

      <View style={styles.summaryContent}>
        <Text style={styles.summaryLabel}>
          {title}
        </Text>

        <Text style={styles.summaryCount}>
          {count}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={18}
        color={COLORS.primary}
      />
    </TouchableOpacity>
  );
}

// ==========================================
// FORM INPUT
// ==========================================

function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  numeric = false,
  phone = false,
  editable = true,
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  numeric?: boolean;
  phone?: boolean;
  editable?: boolean;
  multiline?: boolean;
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          !editable && styles.readOnlyInput,
          multiline && styles.multilineInput,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.secondary}
        keyboardType={
          phone
            ? "phone-pad"
            : numeric
            ? "decimal-pad"
            : "default"
        }
        autoCapitalize="none"
        autoCorrect={false}
        editable={editable}
        multiline={multiline}
        accessibilityLabel={label}
      />
    </View>
  );
}

// ==========================================
// DROPDOWN
// ==========================================

function Dropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.dropdown}
        onPress={() => setOpen(!open)}
      >
        <Text style={styles.dropdownText}>
          {value}
        </Text>

        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
          color={COLORS.primary}
        />
      </TouchableOpacity>

      {open && (
        <View style={styles.dropdownList}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              style={styles.dropdownOption}
              onPress={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              <Text
                style={[
                  styles.dropdownText,
                  option === value && {
                    color: COLORS.primary,
                  },
                ]}
              >
                {option}
              </Text>

              {option === value && (
                <Ionicons
                  name="checkmark"
                  size={18}
                  color={COLORS.primary}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

// ==========================================
// STAR RATING
// ==========================================

function StarRating({
  rating,
  size = 18,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons
          key={star}
          name={
            rating >= star
              ? "star"
              : rating >= star - 0.5
              ? "star-half"
              : "star-outline"
          }
          size={size}
          color={COLORS.primary}
        />
      ))}
    </View>
  );
}

// ==========================================
// DETAIL ITEM
// ==========================================

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailLabel}>
        {label}
      </Text>

      <Text style={styles.detailValue}>
        {value}
      </Text>
    </View>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function App() {
  const router = useRouter();

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const scrollRef = useRef<ScrollView>(null);

  const [stations, setStations] =
    useState<Station[]>(initialStations);

  const [page, setPage] =
    useState<Page>("dashboard");

  const [filter, setFilter] =
    useState<Filter>("All");

  const [search, setSearch] = useState("");

  const [form, setForm] =
    useState<StationForm>({ ...emptyForm });

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Station | null>(null);

  const [reviewFilter, setReviewFilter] =
    useState("All");

  const [nextId, setNextId] = useState(5);

  // ========================================
  // SCROLL TO TOP
  // ========================================

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        x: 0,
        y: 0,
        animated: false,
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [page, selectedId]);

  const selectedStation = stations.find(
    (station) => station.id === selectedId
  );

  // ========================================
  // STATION COUNTS
  // ========================================

  const totalStations = stations.length;

  const activeStations = stations.filter(
    (station) => station.status === "Active"
  ).length;

  const inactiveStations = stations.filter(
    (station) => station.status === "Inactive"
  ).length;

  const maintenanceStations = stations.filter(
    (station) => station.status === "Maintenance"
  ).length;

  // ========================================
  // SEARCH AND ALPHABETICAL SORT
  // ========================================

  const filteredStations = stations
    .filter((station) => {
      const matchesFilter =
        filter === "All" ||
        station.status === filter;

      const matchesSearch = [
        station.id,
        station.name,
        station.address,
        station.locationUrl,
        station.contact,
        station.chargerType,
        station.connectorType,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      return matchesFilter && matchesSearch;
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
        numeric: true,
      })
    );

  // ========================================
  // NAVIGATION
  // ========================================

  function goDashboard() {
    setPage("dashboard");
    setSelectedId(null);
    setError("");

    scrollRef.current?.scrollTo({
      y: 0,
      animated: false,
    });
  }

  function goBack() {
    if (page !== "dashboard") {
      goDashboard();
      return;
    }

    if (router.canGoBack()) {
      router.back();
    }
  }

  function selectDashboardFilter(value: Filter) {
    setFilter(value);
    setSearch("");
    setPage("dashboard");
    setError("");
  }

  function openAddStation() {
    setForm({ ...emptyForm });
    setSelectedId(null);
    setError("");
    setSuccess("");
    setPage("add");
  }

  function openEditStation(station: Station) {
    setSelectedId(station.id);

    setForm({
      name: station.name,
      address: station.address,
      locationUrl: station.locationUrl || "",
      contact: station.contact,
      chargerType: station.chargerType,
      capacity: station.capacity,
      totalChargers: station.totalChargers,
      availableChargers: station.availableChargers,
      price: station.price,
      operatingHours: station.operatingHours,
      status: station.status,
    });

    setError("");
    setSuccess("");
    setPage("edit");
  }

  function openViewStation(station: Station) {
    setSelectedId(station.id);
    setError("");
    setPage("view");
  }

  function openReviews(stationId = "All") {
    setReviewFilter(stationId);
    setError("");
    setPage("reviews");
  }

  function updateForm<K extends keyof StationForm>(
    key: K,
    value: StationForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
  }

  // ========================================
  // OPEN LOCATION
  // ========================================

  async function openLocation(value: string) {
    setError("");

    const destination = resolveLocation(value);

    if (!destination) {
      setError("Please enter a location.");
      return;
    }

    try {
      await Linking.openURL(destination);
    } catch {
      setError(
        "Unable to open the location. Please try again."
      );
    }
  }

  // ========================================
  // SAVE STATION
  // ========================================

  function saveStation() {
    setError("");

    const name = form.name.trim();
    const address = form.address.trim();
    const locationUrl = form.locationUrl.trim();

    const contact = form.contact
      .trim()
      .replace(/[\s()-]/g, "");

    const capacity = Number(form.capacity);
    const total = Number(form.totalChargers);

    const available =
      form.availableChargers.trim() === ""
        ? 0
        : Number(form.availableChargers);

    const price = Number(form.price);

    if (!name) {
      setError("Please enter the station name.");
      return;
    }

    if (!address) {
      setError("Please enter the station address.");
      return;
    }

    // Location accepts plain text and web links.
    // No URL-only validation is required.

    if (!/^\+?\d{7,15}$/.test(contact)) {
      setError(
        "Contact number must contain 7 to 15 digits."
      );
      return;
    }

    if (
      form.capacity.trim() === "" ||
      !Number.isFinite(capacity) ||
      capacity <= 0
    ) {
      setError(
        "Charging capacity must be greater than zero."
      );
      return;
    }

    if (
      form.totalChargers.trim() === "" ||
      !Number.isInteger(total) ||
      total < 1 ||
      total > 500
    ) {
      setError(
        "Total chargers must be between 1 and 500."
      );
      return;
    }

    if (
      !Number.isInteger(available) ||
      available < 0 ||
      available > total
    ) {
      setError(
        "Available chargers must be between zero and total chargers."
      );
      return;
    }

    if (
      form.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid price per kWh.");
      return;
    }

    if (!form.operatingHours.trim()) {
      setError("Please enter the operating hours.");
      return;
    }

    const isEditing = page === "edit";

    if (isEditing && !selectedStation) {
      setError("Station not found.");
      return;
    }

    const stationId =
      isEditing && selectedStation
        ? selectedStation.id
        : `ST-${String(nextId).padStart(3, "0")}`;

    const configuration =
      chargerConfig[form.chargerType];

    const station: Station = {
      id: stationId,
      name,
      address,
      locationUrl,
      contact,
      chargerType: form.chargerType,
      connectorType: configuration.connector,
      capacity: String(capacity),
      totalChargers: String(total),
      availableChargers: String(
        form.status === "Active" ? available : 0
      ),
      price: String(price),
      operatingHours: form.operatingHours.trim(),
      status: form.status,
      chargerIds: generateChargerIds(stationId, total),
      supportedModels: [...configuration.models],
    };

    if (isEditing) {
      setStations((current) =>
        current.map((item) =>
          item.id === stationId ? station : item
        )
      );

      setSuccess("Station updated successfully.");
    } else {
      setStations((current) => [
        ...current,
        station,
      ]);

      setNextId((current) => current + 1);

      setSuccess("New station added successfully.");
    }

    setForm({ ...emptyForm });
    setFilter("All");
    setSearch("");
    setError("");

    goDashboard();
  }

  // ========================================
  // DELETE STATION
  // ========================================

  function deleteStation() {
    if (!deleteTarget) return;

    setStations((current) =>
      current.filter(
        (station) => station.id !== deleteTarget.id
      )
    );

    setDeleteTarget(null);
    setSuccess("Station deleted successfully.");

    goDashboard();
  }

  // ========================================
  // STATION RATING
  // ========================================

  function getStationRating(stationId: string) {
    const reviews = initialReviews.filter(
      (review) => review.stationId === stationId
    );

    if (reviews.length === 0) return 0;

    return (
      reviews.reduce(
        (total, review) => total + review.rating,
        0
      ) / reviews.length
    );
  }

  // ========================================
  // BACK BUTTON
  // ========================================

  function renderBackButton() {
    const disabled =
      page === "dashboard" && !router.canGoBack();

    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Go back"
        accessibilityState={{ disabled }}
        disabled={disabled}
        style={[
          styles.backButton,
          disabled && { opacity: 0.4 },
        ]}
        onPress={goBack}
      >
        <Ionicons
          name="arrow-back"
          size={22}
          color={COLORS.primary}
        />
      </TouchableOpacity>
    );
  }

  // ========================================
  // ERROR MESSAGE
  // ========================================

  function renderError() {
    if (!error) return null;

    return (
      <View style={styles.errorBox}>
        <Ionicons
          name="alert-circle-outline"
          size={22}
          color={COLORS.danger}
        />

        <Text style={styles.errorText}>
          {error}
        </Text>
      </View>
    );
  }

  // ========================================
  // STATION ACTIONS
  // ========================================

  function renderActions(station: Station) {
    return (
      <View style={styles.actions}>
        <IconButton
          icon="eye-outline"
          label="View station"
          onPress={() => openViewStation(station)}
        />

        <IconButton
          icon="create-outline"
          label="Edit station"
          onPress={() => openEditStation(station)}
        />

        <IconButton
          icon="star-outline"
          label="Station reviews"
          onPress={() => openReviews(station.id)}
        />

        <IconButton
          icon="trash-outline"
          label="Delete station"
          danger
          onPress={() => setDeleteTarget(station)}
        />
      </View>
    );
  }

  // ========================================
  // STATION TABLE
  // ========================================

  function renderTable() {
    const columns = [
      ["Station ID", 110],
      ["Station Name", 180],
      ["Location", 210],
      ["Charger Type", 110],
      ["Connector", 120],
      ["Chargers", 100],
      ["Price / kWh", 110],
      ["Status", 160],
      ["Actions", 180],
    ] as const;

    return (
      <View style={styles.tableCard}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          nestedScrollEnabled={true}
        >
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              {columns.map(([label, columnWidth]) => (
                <Text
                  key={label}
                  style={[
                    styles.tableHeading,
                    { width: columnWidth },
                  ]}
                >
                  {label}
                </Text>
              ))}
            </View>

            {filteredStations.map((station) => (
              <View
                key={station.id}
                style={styles.tableRow}
              >
                <Text
                  style={[
                    styles.cell,
                    styles.stationId,
                    { width: 110 },
                  ]}
                >
                  {station.id}
                </Text>

                <Text
                  style={[
                    styles.cell,
                    { width: 180 },
                  ]}
                >
                  {station.name}
                </Text>

                <View
                  style={{
                    width: 210,
                    paddingHorizontal: 12,
                  }}
                >
                  <Text style={styles.locationText}>
                    {station.address}
                  </Text>

                  <TouchableOpacity
                    accessibilityRole="link"
                    style={styles.tableLocationLink}
                    onPress={() =>
                      openLocation(
                        station.locationUrl.trim() ||
                          station.address
                      )
                    }
                  >
                    <Ionicons
                      name="location-outline"
                      size={14}
                      color={COLORS.primary}
                    />

                    <Text style={styles.mapLinkText}>
                      Open Location
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text
                  style={[
                    styles.cell,
                    { width: 110 },
                  ]}
                >
                  {station.chargerType}
                </Text>

                <Text
                  style={[
                    styles.cell,
                    { width: 120 },
                  ]}
                >
                  {station.connectorType}
                </Text>

                <Text
                  style={[
                    styles.cell,
                    { width: 100 },
                  ]}
                >
                  {station.availableChargers}/
                  {station.totalChargers}
                </Text>

                <Text
                  style={[
                    styles.cell,
                    { width: 110 },
                  ]}
                >
                  ₹{Number(station.price).toFixed(2)}
                </Text>

                <View
                  style={{
                    width: 160,
                    paddingHorizontal: 12,
                    alignItems: "flex-start",
                  }}
                >
                  <StatusBadge
                    status={station.status}
                  />
                </View>

                <View
                  style={{
                    width: 180,
                    paddingHorizontal: 12,
                  }}
                >
                  {renderActions(station)}
                </View>
              </View>
            ))}

            {filteredStations.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons
                  name="business-outline"
                  size={36}
                  color={COLORS.secondary}
                />

                <Text style={styles.emptyText}>
                  No stations found.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        <View style={styles.tableFooter}>
          <Text style={styles.smallText}>
            Showing {filteredStations.length} of{" "}
            {stations.length} stations
          </Text>
        </View>
      </View>
    );
  }

  // ========================================
  // DASHBOARD
  // ========================================

  function renderDashboard() {
    return (
      <>
        <View style={styles.pageHeader}>
          <View style={styles.headingRow}>
            {renderBackButton()}

            <View style={styles.headerContent}>
              <Text style={styles.pageTitle}>
                Station Management
              </Text>

              <Text style={styles.subtitle}>
                Manage and monitor your EV charging stations.
              </Text>
            </View>
          </View>

          <Button
            title="Add New Station"
            icon="add-circle-outline"
            onPress={openAddStation}
          />
        </View>

        <Text style={styles.demoLabel}>
          Demonstration station data
        </Text>

        {success !== "" && (
          <View style={styles.successBox}>
            <Ionicons
              name="checkmark-circle"
              size={22}
              color={COLORS.primary}
            />

            <Text style={styles.successText}>
              {success}
            </Text>

            <TouchableOpacity
              accessibilityLabel="Dismiss message"
              onPress={() => setSuccess("")}
            >
              <Ionicons
                name="close"
                size={20}
                color={COLORS.primary}
              />
            </TouchableOpacity>
          </View>
        )}

        {renderError()}

        <View
          style={[
            styles.summaryGrid,
            isMobile && {
              flexDirection: "column",
            },
          ]}
        >
          <SummaryCard
            title="Total Stations"
            count={totalStations}
            icon="business-outline"
            selected={filter === "All"}
            onPress={() =>
              selectDashboardFilter("All")
            }
          />

          <SummaryCard
            title="Active Stations"
            count={activeStations}
            icon="checkmark-circle-outline"
            selected={filter === "Active"}
            onPress={() =>
              selectDashboardFilter("Active")
            }
          />

          <SummaryCard
            title="Inactive Stations"
            count={inactiveStations}
            icon="power-outline"
            selected={filter === "Inactive"}
            onPress={() =>
              selectDashboardFilter("Inactive")
            }
          />

          <SummaryCard
            title="Under Maintenance"
            count={maintenanceStations}
            icon="construct-outline"
            selected={filter === "Maintenance"}
            onPress={() =>
              selectDashboardFilter("Maintenance")
            }
          />
        </View>

        <View style={styles.filterPanel}>
          <View style={styles.searchBox}>
            <Ionicons
              name="search-outline"
              size={20}
              color={COLORS.secondary}
            />

            <TextInput
              style={styles.searchInput}
              placeholder="Search stations..."
              placeholderTextColor={COLORS.secondary}
              value={search}
              onChangeText={setSearch}
              accessibilityLabel="Search stations"
            />

            {search !== "" && (
              <TouchableOpacity
                accessibilityLabel="Clear search"
                onPress={() => setSearch("")}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={20}
                  color={COLORS.secondary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {filter === "All"
              ? "All Stations"
              : filter === "Maintenance"
              ? "Stations Under Maintenance"
              : `${filter} Stations`}
          </Text>

          <Text style={styles.smallText}>
            {filteredStations.length} stations
          </Text>
        </View>

        {renderTable()}
      </>
    );
  }

  // ========================================
  // ADD AND EDIT STATION FORM
  // ========================================

  function renderStationForm() {
    const isEditing = page === "edit";

    const previewId =
      isEditing && selectedStation
        ? selectedStation.id
        : `ST-${String(nextId).padStart(3, "0")}`;

    const chargerIds = generateChargerIds(
      previewId,
      form.totalChargers
    );

    const configuration =
      chargerConfig[form.chargerType];

    return (
      <>
        <View style={styles.pageHeader}>
          <View style={styles.headingRow}>
            {renderBackButton()}

            <View style={styles.headerContent}>
              <Text style={styles.pageTitle}>
                {isEditing
                  ? "Edit Station Details"
                  : "Add New Station"}
              </Text>

              <Text style={styles.subtitle}>
                {isEditing
                  ? "Update charging station information."
                  : "Enter the details of your new charging station."}
              </Text>
            </View>
          </View>
        </View>

        {/* BASIC STATION INFORMATION */}

        <View style={styles.formCard}>
          <Text style={styles.formSectionTitle}>
            Basic Station Information
          </Text>

          <FormInput
            label="Station ID (Automatic)"
            value={previewId}
            editable={false}
          />

          <FormInput
            label="Station Name *"
            value={form.name}
            placeholder="Enter station name"
            onChangeText={(value) =>
              updateForm("name", value)
            }
          />

          <FormInput
            label="Station Address *"
            value={form.address}
            placeholder="Enter complete station address"
            multiline
            onChangeText={(value) =>
              updateForm("address", value)
            }
          />

          {/* LOCATION WITHOUT HELPER TEXT */}

          <FormInput
            label="Location"
            value={form.locationUrl}
            placeholder="Enter place name, address or location link"
            onChangeText={(value) =>
              updateForm("locationUrl", value)
            }
          />

          {form.locationUrl.trim() !== "" && (
            <View style={styles.locationPreview}>
              <Button
                title="Preview Location"
                icon="location-outline"
                outline
                onPress={() =>
                  openLocation(form.locationUrl.trim())
                }
              />
            </View>
          )}

          {/* CONTACT NUMBER WITHOUT EXAMPLE */}

          <FormInput
            label="Contact Number *"
            value={form.contact}
            placeholder="Enter contact number"
            phone
            onChangeText={(value) =>
              updateForm("contact", value)
            }
          />
        </View>

        {/* CHARGER INFORMATION */}

        <View style={styles.formCard}>
          <Text style={styles.formSectionTitle}>
            Charger Information
          </Text>

          <Dropdown
            label="Charger Type *"
            value={form.chargerType}
            options={["AC", "DC", "Both"]}
            onChange={(value) =>
              updateForm(
                "chargerType",
                value as ChargerType
              )
            }
          />

          <FormInput
            label="Connector Type (Automatic)"
            value={configuration.connector}
            editable={false}
          />

          <FormInput
            label="Charging Capacity (kW) *"
            value={form.capacity}
            placeholder="Example: 60"
            numeric
            onChangeText={(value) =>
              updateForm("capacity", value)
            }
          />

          <FormInput
            label="Total Chargers *"
            value={form.totalChargers}
            placeholder="Example: 10"
            numeric
            onChangeText={(value) =>
              updateForm("totalChargers", value)
            }
          />

          <FormInput
            label="Available Chargers"
            value={form.availableChargers}
            placeholder="Example: 8"
            numeric
            onChangeText={(value) =>
              updateForm("availableChargers", value)
            }
          />

          <Text style={styles.helperText}>
            Leave available chargers empty to use 0.
          </Text>

          {/* AUTOMATIC CHARGER IDS */}

          <View style={styles.infoBox}>
            <View style={styles.infoHeader}>
              <Ionicons
                name="flash-outline"
                size={20}
                color={COLORS.primary}
              />

              <Text style={styles.autoText}>
                Automatically Generated Charger IDs
              </Text>
            </View>

            {chargerIds.length > 0 ? (
              <View style={styles.chipContainer}>
                {chargerIds.map((id) => (
                  <View
                    key={id}
                    style={styles.chargerChip}
                  >
                    <Text style={styles.chipText}>
                      {id}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.helperText}>
                Enter total chargers to generate IDs.
              </Text>
            )}
          </View>

          {/* SUPPORTED EV MODELS */}

          <View style={styles.infoBox}>
            <View style={styles.infoHeader}>
              <Ionicons
                name="car-sport-outline"
                size={21}
                color={COLORS.primary}
              />

              <Text style={styles.autoText}>
                Supported EV Models
              </Text>
            </View>

            {configuration.models.map((model) => (
              <View
                key={model}
                style={styles.modelRow}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={17}
                  color={COLORS.primary}
                />

                <Text style={styles.modelText}>
                  {model}
                </Text>
              </View>
            ))}

            <Text style={styles.helperText}>
              Actual compatibility depends on the
              vehicle variant and charger.
            </Text>
          </View>
        </View>

        {/* PRICING AND OPERATING DETAILS */}

        <View style={styles.formCard}>
          <Text style={styles.formSectionTitle}>
            Pricing and Operating Details
          </Text>

          <FormInput
            label="Price per kWh (₹) *"
            value={form.price}
            placeholder="Example: 12.50"
            numeric
            onChangeText={(value) =>
              updateForm("price", value)
            }
          />

          <FormInput
            label="Operating Hours *"
            value={form.operatingHours}
            placeholder="Example: 24/7"
            onChangeText={(value) =>
              updateForm("operatingHours", value)
            }
          />

          <Dropdown
            label="Station Status *"
            value={form.status}
            options={[
              "Active",
              "Inactive",
              "Maintenance",
            ]}
            onChange={(value) =>
              updateForm(
                "status",
                value as StationStatus
              )
            }
          />
        </View>

        {renderError()}

        <View style={styles.formActions}>
          <Button
            title="Cancel"
            icon="close-outline"
            outline
            onPress={goDashboard}
          />

          <Button
            title={
              isEditing
                ? "Save Changes"
                : "Add Station"
            }
            icon="checkmark-circle-outline"
            onPress={saveStation}
          />
        </View>
      </>
    );
  }

  // ========================================
  // VIEW STATION DETAILS
  // ========================================

  function renderStationDetails() {
    if (!selectedStation) {
      return (
        <>
          {renderBackButton()}

          <Text style={styles.emptyText}>
            Station not found.
          </Text>
        </>
      );
    }

    const station = selectedStation;

    const rating = getStationRating(station.id);

    const stationReviews = initialReviews.filter(
      (review) => review.stationId === station.id
    );

    const location =
      station.locationUrl.trim() || station.address;

    return (
      <>
        <View style={styles.pageHeader}>
          <View style={styles.headingRow}>
            {renderBackButton()}

            <View style={styles.headerContent}>
              <Text style={styles.pageTitle}>
                Station Details
              </Text>

              <Text style={styles.subtitle}>
                View charging station information.
              </Text>
            </View>
          </View>

          <Button
            title="Edit Station"
            icon="create-outline"
            onPress={() => openEditStation(station)}
          />
        </View>

        {renderError()}

        <View style={styles.formCard}>
          <View style={styles.detailsHeader}>
            <View style={styles.largeStationIcon}>
              <Ionicons
                name="flash-outline"
                size={36}
                color={COLORS.primary}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.detailName}>
                {station.name}
              </Text>

              <Text style={styles.smallText}>
                {station.id}
              </Text>
            </View>

            <StatusBadge status={station.status} />
          </View>

          <Text style={styles.formSectionTitle}>
            Basic Information
          </Text>

          <View style={styles.detailGrid}>
            <DetailItem
              label="Station Address"
              value={station.address}
            />

            <DetailItem
              label="Contact Number"
              value={station.contact}
            />

            <DetailItem
              label="Operating Hours"
              value={station.operatingHours}
            />

            <DetailItem
              label="Price per kWh"
              value={`₹${station.price}`}
            />

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>
                Location
              </Text>

              {location ? (
                <>
                  <Text
                    style={styles.urlText}
                    selectable
                  >
                    {location}
                  </Text>

                  <TouchableOpacity
                    accessibilityRole="link"
                    style={styles.locationLinkButton}
                    onPress={() =>
                      openLocation(location)
                    }
                  >
                    <Ionicons
                      name="location-outline"
                      size={19}
                      color={COLORS.primary}
                    />

                    <Text
                      style={styles.locationLinkText}
                    >
                      Open Location
                    </Text>

                    <Ionicons
                      name="open-outline"
                      size={16}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                </>
              ) : (
                <Text style={styles.smallText}>
                  Location not provided
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* CHARGER DETAILS */}

        <View style={styles.formCard}>
          <Text style={styles.formSectionTitle}>
            Charger Information
          </Text>

          <View style={styles.detailGrid}>
            <DetailItem
              label="Charger Type"
              value={station.chargerType}
            />

            <DetailItem
              label="Connector Type"
              value={station.connectorType}
            />

            <DetailItem
              label="Charging Capacity"
              value={`${station.capacity} kW`}
            />

            <DetailItem
              label="Total Chargers"
              value={station.totalChargers}
            />

            <DetailItem
              label="Available Chargers"
              value={station.availableChargers}
            />

            <DetailItem
              label="Unavailable Chargers"
              value={
                Number(station.totalChargers) -
                Number(station.availableChargers)
              }
            />
          </View>

          <Text style={styles.subSectionTitle}>
            Charger IDs
          </Text>

          <View style={styles.chipContainer}>
            {station.chargerIds.map((id) => (
              <View
                key={id}
                style={styles.chargerChip}
              >
                <Text style={styles.chipText}>
                  {id}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* SUPPORTED EV MODELS */}

        <View style={styles.formCard}>
          <Text style={styles.formSectionTitle}>
            Supported EV Models
          </Text>

          {station.supportedModels.map((model) => (
            <View
              key={model}
              style={styles.modelRow}
            >
              <Ionicons
                name="car-sport-outline"
                size={20}
                color={COLORS.primary}
              />

              <Text style={styles.modelText}>
                {model}
              </Text>
            </View>
          ))}

          <Text style={styles.helperText}>
            Actual compatibility depends on the
            vehicle variant and charger.
          </Text>
        </View>

        {/* STATION RATING */}

        <View style={styles.formCard}>
          <Text style={styles.formSectionTitle}>
            Station Rating
          </Text>

          <View style={styles.ratingSummary}>
            <Text style={styles.bigRating}>
              {rating > 0
                ? rating.toFixed(1)
                : "—"}
            </Text>

            <StarRating
              rating={rating}
              size={24}
            />

            <Text style={styles.smallText}>
              {stationReviews.length} reviews
            </Text>
          </View>

          <Button
            title="View Station Reviews"
            icon="star-outline"
            onPress={() =>
              openReviews(station.id)
            }
          />
        </View>
      </>
    );
  }

  // ========================================
  // STATION REVIEWS
  // ========================================

  function renderStationReviews() {
    const reviews = initialReviews
      .filter(
        (review) =>
          stations.some(
            (station) =>
              station.id === review.stationId
          ) &&
          (reviewFilter === "All" ||
            review.stationId === reviewFilter)
      )
      .sort((a, b) =>
        a.customer.localeCompare(
          b.customer,
          undefined,
          { sensitivity: "base" }
        )
      );

    const averageRating =
      reviews.length > 0
        ? reviews.reduce(
            (total, review) =>
              total + review.rating,
            0
          ) / reviews.length
        : 0;

    const stationOptions = [
      "All Stations",
      ...[...stations]
        .sort((a, b) =>
          a.name.localeCompare(b.name)
        )
        .map(
          (station) =>
            `${station.id} - ${station.name}`
        ),
    ];

    const reviewStation = stations.find(
      (station) => station.id === reviewFilter
    );

    return (
      <>
        <View style={styles.pageHeader}>
          <View style={styles.headingRow}>
            {renderBackButton()}

            <View style={styles.headerContent}>
              <Text style={styles.pageTitle}>
                Station Reviews
              </Text>

              <Text style={styles.subtitle}>
                Monitor customer charging experience
                and station ratings.
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.reviewSummaryGrid,
            isMobile && {
              flexDirection: "column",
            },
          ]}
        >
          <View style={styles.reviewSummaryCard}>
            <Ionicons
              name="star-outline"
              size={28}
              color={COLORS.primary}
            />

            <Text style={styles.smallText}>
              Average Rating
            </Text>

            <Text style={styles.bigRating}>
              {reviews.length > 0
                ? `${averageRating.toFixed(1)}/5`
                : "—"}
            </Text>

            <StarRating rating={averageRating} />
          </View>

          <View style={styles.reviewSummaryCard}>
            <Ionicons
              name="chatbubbles-outline"
              size={28}
              color={COLORS.primary}
            />

            <Text style={styles.smallText}>
              Total Reviews
            </Text>

            <Text style={styles.bigRating}>
              {reviews.length}
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Dropdown
            label="Filter by Station"
            value={
              reviewStation
                ? `${reviewStation.id} - ${reviewStation.name}`
                : "All Stations"
            }
            options={stationOptions}
            onChange={(value) =>
              setReviewFilter(
                value === "All Stations"
                  ? "All"
                  : value.split(" - ")[0]
              )
            }
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Customer Reviews
          </Text>

          <Text style={styles.smallText}>
            {reviews.length} reviews
          </Text>
        </View>

        {reviews.length === 0 ? (
          <View style={styles.formCard}>
            <View style={styles.emptyState}>
              <Ionicons
                name="chatbubble-outline"
                size={36}
                color={COLORS.secondary}
              />

              <Text style={styles.emptyText}>
                No reviews available.
              </Text>
            </View>
          </View>
        ) : (
          reviews.map((review) => {
            const station = stations.find(
              (item) =>
                item.id === review.stationId
            );

            return (
              <View
                key={review.id}
                style={styles.reviewCard}
              >
                <View style={styles.reviewHeader}>
                  <View style={styles.customerAvatar}>
                    <Ionicons
                      name="person-outline"
                      size={23}
                      color={COLORS.primary}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.customerName}>
                      {review.customer}
                    </Text>

                    <Text style={styles.smallText}>
                      {review.vehicle}
                    </Text>
                  </View>

                  <View style={styles.reviewRating}>
                    <Ionicons
                      name="star"
                      size={17}
                      color={COLORS.warning}
                    />

                    <Text style={styles.detailValue}>
                      {review.rating.toFixed(1)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.reviewStation}>
                  {station?.name ||
                    review.stationId}
                </Text>

                <StarRating
                  rating={review.rating}
                />

                <Text style={styles.reviewComment}>
                  {review.comment}
                </Text>

                <View style={styles.reviewDate}>
                  <Ionicons
                    name="calendar-outline"
                    size={15}
                    color={COLORS.secondary}
                  />

                  <Text style={styles.smallText}>
                    {review.date}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </>
    );
  }

  // ========================================
  // DELETE CONFIRMATION MODAL
  // ========================================

  function renderDeleteModal() {
    return (
      <Modal
        visible={deleteTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setDeleteTarget(null)
        }
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.deleteIcon}>
              <Ionicons
                name="trash-outline"
                size={32}
                color={COLORS.danger}
              />
            </View>

            <Text style={styles.modalTitle}>
              Delete Station?
            </Text>

            <Text style={styles.modalDescription}>
              Are you sure you want to delete{" "}
              {deleteTarget?.name ||
                "this station"}?
            </Text>

            <Text style={styles.modalWarning}>
              This action cannot be undone.
            </Text>

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                outline
                onPress={() =>
                  setDeleteTarget(null)
                }
              />

              <Button
                title="Delete Station"
                icon="trash-outline"
                danger
                onPress={deleteStation}
              />
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  // ========================================
  // MAIN PAGE
  // ========================================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      {/* TOP HEADER */}

      <View style={styles.topHeader}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons
              name="flash"
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View>
            <Text style={styles.brandTitle}>
              EV Connect
            </Text>

            <Text style={styles.brandSubtitle}>
              Supplier Portal
            </Text>
          </View>
        </View>
      </View>

      {/* NAVIGATION */}

      <View style={styles.navigation}>
        <TouchableOpacity
          accessibilityRole="button"
          style={[
            styles.navItem,
            page !== "reviews" &&
              styles.activeNavItem,
          ]}
          onPress={goDashboard}
        >
          <Ionicons
            name="business-outline"
            size={19}
            color={
              page !== "reviews"
                ? COLORS.primary
                : COLORS.secondary
            }
          />

          <Text
            style={[
              styles.navText,
              page !== "reviews" &&
                styles.activeNavText,
            ]}
          >
            Station Management
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          style={[
            styles.navItem,
            page === "reviews" &&
              styles.activeNavItem,
          ]}
          onPress={() => openReviews()}
        >
          <Ionicons
            name="star-outline"
            size={19}
            color={
              page === "reviews"
                ? COLORS.primary
                : COLORS.secondary
            }
          />

          <Text
            style={[
              styles.navText,
              page === "reviews" &&
                styles.activeNavText,
            ]}
          >
            Station Reviews
          </Text>
        </TouchableOpacity>
      </View>

      {/* SCROLLABLE PAGE CONTENT */}

      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          isMobile && { padding: 14 },
        ]}
        showsVerticalScrollIndicator={true}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
        <View style={styles.mainContent}>
          {page === "dashboard" &&
            renderDashboard()}

          {(page === "add" ||
            page === "edit") &&
            renderStationForm()}

          {page === "view" &&
            renderStationDetails()}

          {page === "reviews" &&
            renderStationReviews()}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              EV Connect · Supplier Station Management
            </Text>
          </View>
        </View>
      </ScrollView>

      {renderDeleteModal()}
    </SafeAreaView>
  );
}

// ==========================================
// COMPLETE STYLESHEET
// ==========================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  topHeader: {
    backgroundColor: COLORS.panel,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  logo: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  brandTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: "800",
  },

  brandSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 3,
  },

  navigation: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: COLORS.panel,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 16,
    gap: 12,
  },

  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    gap: 8,
  },

  activeNavItem: {
    borderBottomColor: COLORS.primary,
  },

  navText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: "600",
  },

  activeNavText: {
    color: COLORS.primary,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 26,
    paddingBottom: 40,
    flexGrow: 1,
  },

  mainContent: {
    width: "100%",
    maxWidth: 1600,
    alignSelf: "center",
  },

  pageHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    marginBottom: 24,
  },

  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 240,
    gap: 14,
  },

  headerContent: {
    flex: 1,
  },

  backButton: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },

  pageTitle: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: "800",
  },

  subtitle: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 5,
  },

  demoLabel: {
    color: COLORS.secondary,
    fontSize: 12,
    marginBottom: 15,
  },

  button: {
    backgroundColor: COLORS.button,
    borderColor: COLORS.primary,
    borderWidth: 1,
    borderRadius: 9,
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 17,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  outlineButton: {
    backgroundColor: COLORS.panel,
    borderColor: COLORS.border,
  },

  dangerButton: {
    backgroundColor: "#3B2022",
    borderColor: COLORS.danger,
  },

  buttonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
  },

  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.button,
    alignItems: "center",
    justifyContent: "center",
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "700",
  },

  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginBottom: 24,
  },

  summaryCard: {
    flex: 1,
    minWidth: 210,
    minHeight: 112,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  selectedCard: {
    borderColor: COLORS.primary,
    backgroundColor: "#123D2B",
  },

  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryContent: {
    flex: 1,
  },

  summaryLabel: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },

  summaryCount: {
    color: COLORS.text,
    fontSize: 29,
    fontWeight: "800",
  },

  filterPanel: {
    backgroundColor: COLORS.panel,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 24,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 13,
    minHeight: 46,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    paddingVertical: 10,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 15,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "700",
  },

  smallText: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
  },

  tableCard: {
    backgroundColor: COLORS.panel,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    overflow: "hidden",
  },

  table: {
    minWidth: 1280,
  },

  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    minHeight: 52,
  },

  tableHeading: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    paddingHorizontal: 12,
    paddingVertical: 16,
  },

  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 76,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 12,
  },

  cell: {
    color: COLORS.text,
    fontSize: 13,
    paddingHorizontal: 12,
    lineHeight: 20,
  },

  stationId: {
    color: COLORS.primary,
    fontWeight: "600",
  },

  locationText: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 20,
  },

  tableLocationLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 5,
  },

  mapLinkText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "600",
  },

  tableFooter: {
    paddingHorizontal: 16,
    paddingVertical: 15,
  },

  emptyState: {
    minHeight: 150,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    padding: 24,
  },

  emptyText: {
    color: COLORS.secondary,
    fontSize: 14,
    textAlign: "center",
  },

  formCard: {
    backgroundColor: COLORS.panel,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 22,
    marginBottom: 20,
  },

  formSectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 22,
  },

  inputGroup: {
    marginBottom: 19,
  },

  label: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 9,
  },

  input: {
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    color: COLORS.text,
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 47,
  },

  readOnlyInput: {
    backgroundColor: "#183B2D",
    color: COLORS.secondary,
  },

  multilineInput: {
    minHeight: 90,
    textAlignVertical: "top",
  },

  dropdown: {
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    minHeight: 47,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  dropdownText: {
    color: COLORS.text,
    fontSize: 14,
    flexShrink: 1,
  },

  dropdownList: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    marginTop: 6,
    overflow: "hidden",
  },

  dropdownOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  helperText: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 20,
    flexShrink: 1,
  },

  locationPreview: {
    alignItems: "flex-start",
    marginBottom: 20,
  },

  infoBox: {
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
  },

  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 14,
  },

  autoText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },

  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  chargerChip: {
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },

  chipText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },

  modelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 11,
  },

  modelText: {
    color: COLORS.text,
    fontSize: 13,
    flexShrink: 1,
  },

  formActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 6,
    marginBottom: 20,
  },

  errorBox: {
    backgroundColor: "#3B2022",
    borderWidth: 1,
    borderColor: "#824043",
    borderRadius: 9,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 18,
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    flex: 1,
    lineHeight: 20,
  },

  successBox: {
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 9,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 18,
  },

  successText: {
    color: COLORS.primary,
    fontSize: 13,
    flex: 1,
  },

  detailsHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 15,
    paddingBottom: 22,
    marginBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  largeStationIcon: {
    width: 66,
    height: 66,
    borderRadius: 14,
    backgroundColor: COLORS.lightGreen,
    justifyContent: "center",
    alignItems: "center",
  },

  detailName: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 5,
  },

  detailGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },

  detailItem: {
    flexGrow: 1,
    flexBasis: "45%",
    minWidth: 180,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    padding: 16,
  },

  detailLabel: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 9,
  },

  detailValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 21,
  },

  urlText: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 20,
  },

  locationLinkButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 13,
    gap: 7,
  },

  locationLinkText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  subSectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 23,
    marginBottom: 13,
  },

  starRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  ratingSummary: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 20,
    marginBottom: 15,
  },

  bigRating: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "800",
  },

  reviewSummaryGrid: {
    flexDirection: "row",
    gap: 15,
    marginBottom: 20,
  },

  reviewSummaryCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 160,
  },

  reviewCard: {
    backgroundColor: COLORS.panel,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 20,
    marginBottom: 14,
    gap: 12,
  },

  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  customerAvatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: COLORS.lightGreen,
    justifyContent: "center",
    alignItems: "center",
  },

  customerName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 3,
  },

  reviewRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.input,
    padding: 9,
    borderRadius: 8,
  },

  reviewStation: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },

  reviewComment: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 23,
  },

  reviewDate: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modalCard: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 26,
    alignItems: "center",
  },

  deleteIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#3B2022",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  modalTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 12,
  },

  modalDescription: {
    color: COLORS.text,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },

  modalWarning: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 10,
    textAlign: "center",
  },

  modalActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    marginTop: 24,
  },

  footer: {
    alignItems: "center",
    paddingVertical: 25,
    marginTop: 25,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  footerText: {
    color: COLORS.secondary,
    fontSize: 12,
    textAlign: "center",
  },
});