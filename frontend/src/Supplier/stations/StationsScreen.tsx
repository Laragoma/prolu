import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { styles } from "./StationScreen.styles";
import AddStationScreen from "./AddStationsScreen";

type StationStatus = "Active" | "Inactive" | "Maintenance";
type ChargerType = "AC" | "DC";
type PageType = "dashboard" | "add" | "edit" | "view";

type Station = {
  id: string;
  name: string;
  supplier: string;
  location: string;
  contact: string;
  latitude: string;
  longitude: string;
  type: ChargerType;
  capacity: number;
  total: number;
  available: number;
  price: number;
  hours: string;
  status: StationStatus;
};

type StationForm = {
  name: string;
  supplier: string;
  location: string;
  contact: string;
  latitude: string;
  longitude: string;
  type: ChargerType;
  capacity: string;
  total: string;
  available: string;
  price: string;
  hours: string;
  status: StationStatus;
};

const COLORS = {
  green: "#55B96B",
  dark: "#286B3B",
  pale: "#EAF7EC",
  background: "#F6FBF6",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  white: "#FFFFFF",
};

const emptyForm: StationForm = {
  name: "",
  supplier: "",
  location: "",
  contact: "",
  latitude: "",
  longitude: "",
  type: "AC",
  capacity: "",
  total: "",
  available: "0",
  price: "",
  hours: "24/7",
  status: "Active",
};

// No fabricated stations are loaded. Connect the real API after confirming
// its endpoint, response shape and authentication contract.
export default function StationsScreen({
  initialPage = "dashboard",
}: {
  initialPage?: PageType;
}) {
  const [page, setPage] = useState<PageType>(initialPage);
  const [stations, setStations] = useState<Station[]>([]);
  const [form, setForm] = useState<StationForm>({ ...emptyForm });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | StationStatus>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const selectedStation = stations.find((item) => item.id === selectedId);

  const filteredStations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return stations.filter((item) => {
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query);
      return matchesQuery && (filter === "All" || item.status === filter);
    });
  }, [stations, search, filter]);

  const activeCount = stations.filter((s) => s.status === "Active").length;
  const maintenanceCount = stations.filter((s) => s.status === "Maintenance").length;

  const updateForm = (key: keyof StationForm, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const openAdd = () => {
    setForm({ ...emptyForm });
    setSelectedId(null);
    setError("");
    setPage("add");
  };

  const openEdit = (station: Station) => {
    setSelectedId(station.id);
    setForm({
      name: station.name,
      supplier: station.supplier,
      location: station.location,
      contact: station.contact,
      latitude: station.latitude,
      longitude: station.longitude,
      type: station.type,
      capacity: String(station.capacity),
      total: String(station.total),
      available: String(station.available),
      price: String(station.price),
      hours: station.hours,
      status: station.status,
    });
    setError("");
    setPage("edit");
  };

  const saveStation = () => {
    if (
      !form.name.trim() ||
      !form.location.trim() ||
      !form.contact.trim() ||
      !form.capacity.trim() ||
      !form.total.trim() ||
      !form.price.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const capacity = Number(form.capacity);
    const total = Number(form.total);
    const available = Number(form.available);
    const price = Number(form.price);

    if (!Number.isFinite(capacity) || capacity <= 0) {
      setError("Enter a valid charging capacity.");
      return;
    }
    if (!Number.isInteger(total) || total < 1) {
      setError("Total chargers must be a positive whole number.");
      return;
    }
    if (!Number.isInteger(available) || available < 0 || available > total) {
      setError("Available chargers must be between 0 and total chargers.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a valid price per kWh.");
      return;
    }
    if (!/^\+?[0-9 ()-]{7,20}$/.test(form.contact.trim())) {
      setError("Enter a valid contact number.");
      return;
    }

    setBusy(true);
    const id =
      page === "edit" && selectedId
        ? selectedId
        : `LOCAL-${Date.now().toString().slice(-7)}`;

    const next: Station = {
      id,
      name: form.name.trim(),
      supplier: form.supplier.trim(),
      location: form.location.trim(),
      contact: form.contact.trim(),
      latitude: form.latitude.trim(),
      longitude: form.longitude.trim(),
      type: form.type,
      capacity,
      total,
      available: form.status === "Active" ? available : 0,
      price,
      hours: form.hours,
      status: form.status,
    };

    if (page === "edit") {
      setStations((previous) => previous.map((item) => item.id === id ? next : item));
    } else {
      setStations((previous) => [next, ...previous]);
    }

    setBusy(false);
    setError("");
    setPage("dashboard");
    Alert.alert(
      "Saved on this device",
      "This station change is currently local to this screen. It has not been submitted to the backend."
    );
  };

  const deleteStation = (station: Station) => {
    Alert.alert("Delete station?", `Delete ${station.name}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => setStations((previous) => previous.filter((item) => item.id !== station.id)),
      },
    ]);
  };

  const goBack = () => {
    if (page !== "dashboard") {
      setPage("dashboard");
      setError("");
      return;
    }
    if (router.canGoBack()) router.back();
  };

  const StatusPill = ({ status }: { status: StationStatus }) => (
    <View style={[styles.statusPill, status === "Active" ? styles.statusActive : status === "Inactive" ? styles.statusInactive : styles.statusMaintenance]}>
      <Text style={styles.statusText}>{status}</Text>
    </View>
  );

  const StationCard = ({ station }: { station: Station }) => (
    <View style={styles.stationCard}>
      <TouchableOpacity style={styles.stationMain} activeOpacity={0.85} onPress={() => { setSelectedId(station.id); setPage("view"); }}>
        <View style={styles.stationIcon}>
          <Ionicons name="flash" size={22} color={COLORS.green} />
        </View>
        <View style={styles.stationTitleWrap}>
          <Text style={styles.stationName} numberOfLines={1}>{station.name}</Text>
          <Text style={styles.stationId}>{station.id}</Text>
        </View>
        <StatusPill status={station.status} />
      </TouchableOpacity>

      <View style={styles.stationLocation}>
        <Ionicons name="location-outline" size={16} color={COLORS.green} />
        <Text style={styles.stationLocationText} numberOfLines={2}>{station.location}</Text>
      </View>

      <View style={styles.metricsRow}>
        <View>
          <Text style={styles.metricLabel}>Available chargers</Text>
          <Text style={styles.metricValue}>{station.available}/{station.total}</Text>
        </View>
        <View>
          <Text style={styles.metricLabel}>Power</Text>
          <Text style={styles.metricValue}>{station.capacity} kW · {station.type}</Text>
        </View>
        <View>
          <Text style={styles.metricLabel}>Price / kWh</Text>
          <Text style={styles.metricValue}>₹{station.price.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.textAction} onPress={() => { setSelectedId(station.id); setPage("view"); }}>
          <Ionicons name="eye-outline" size={17} color={COLORS.dark} />
          <Text style={styles.textActionLabel}>Details</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.textAction} onPress={() => openEdit(station)}>
          <Ionicons name="create-outline" size={17} color={COLORS.dark} />
          <Text style={styles.textActionLabel}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.textAction} onPress={() => deleteStation(station)}>
          <Ionicons name="trash-outline" size={17} color="#B54747" />
          <Text style={[styles.textActionLabel, { color: "#B54747" }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (page === "add" || page === "edit") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <ScrollView contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
          <AddStationScreen
            form={form}
            page={page}
            isTablet={false}
            error={error}
            onBack={goBack}
            onUpdateForm={updateForm}
            onSave={saveStation}
            saving={busy}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (page === "view") {
    if (!selectedStation) {
      return (
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.screenContent}>
            <TouchableOpacity style={styles.backLink} onPress={goBack}>
              <Ionicons name="arrow-back" size={20} color={COLORS.dark} />
              <Text style={styles.backLinkText}>Back to stations</Text>
            </TouchableOpacity>
            <Text style={styles.emptyTitle}>Station not found</Text>
          </View>
        </SafeAreaView>
      );
    }
    const s = selectedStation;
    const rows: [string, string][] = [
      ["Supplier ID", s.supplier || "Not provided"],
      ["Address", s.location],
      ["Contact", s.contact],
      ["Charger type", s.type],
      ["Charging capacity", `${s.capacity} kW`],
      ["Total chargers", String(s.total)],
      ["Available chargers", String(s.available)],
      ["Price per kWh", `₹${s.price.toFixed(2)}`],
      ["Operating hours", s.hours],
      ["Latitude", s.latitude || "Not provided"],
      ["Longitude", s.longitude || "Not provided"],
    ];
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <ScrollView contentContainerStyle={styles.screenContent}>
          <TouchableOpacity style={styles.backLink} onPress={goBack}>
            <Ionicons name="arrow-back" size={20} color={COLORS.dark} />
            <Text style={styles.backLinkText}>Back to stations</Text>
          </TouchableOpacity>
          <View style={styles.detailCard}>
            <View style={styles.detailTop}>
              <View style={styles.detailIcon}><Ionicons name="flash" size={30} color={COLORS.green} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailTitle}>{s.name}</Text>
                <Text style={styles.stationId}>{s.id}</Text>
              </View>
              <StatusPill status={s.status} />
            </View>
            {rows.map(([label, value]) => (
              <View style={styles.detailRow} key={label}>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value}</Text>
              </View>
            ))}
            <TouchableOpacity style={styles.primaryButton} onPress={() => openEdit(s)}>
              <Ionicons name="create-outline" size={18} color={COLORS.white} />
              <Text style={styles.primaryButtonText}>Edit station</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.pageHeader}>
          <View style={styles.pageHeaderTop}>
            <TouchableOpacity onPress={goBack} style={styles.headerBack}>
              <Ionicons name="arrow-back" size={21} color={COLORS.dark} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.pageTitle}>My Stations</Text>
              <Text style={styles.pageSubtitle}>Manage your charging locations</Text>
            </View>
            <TouchableOpacity style={styles.addIconButton} onPress={openAdd}>
              <Ionicons name="add" size={23} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{stations.length}</Text>
            <Text style={styles.summaryCaption}>Total stations</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{activeCount}</Text>
            <Text style={styles.summaryCaption}>Active</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{maintenanceCount}</Text>
            <Text style={styles.summaryCaption}>Maintenance</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={openAdd} activeOpacity={0.85}>
          <Ionicons name="add-circle-outline" size={19} color={COLORS.white} />
          <Text style={styles.primaryButtonText}>Add new station</Text>
        </TouchableOpacity>

        <View style={styles.searchPanel}>
          <View style={styles.searchField}>
            <Ionicons name="search-outline" size={19} color={COLORS.muted} />
            <TextInput value={search} onChangeText={setSearch} placeholder="Search stations or locations" placeholderTextColor="#91A398" style={styles.searchInput} />
            {!!search && <TouchableOpacity onPress={() => setSearch("")}><Ionicons name="close-circle" size={18} color={COLORS.muted} /></TouchableOpacity>}
          </View>
          <TouchableOpacity style={styles.filterButton} onPress={() => setFilterOpen(true)}>
            <Ionicons name="filter-outline" size={17} color={COLORS.dark} />
            <Text style={styles.filterLabel}>{filter}</Text>
            <Ionicons name="chevron-down" size={15} color={COLORS.dark} />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Station list</Text>
          <Text style={styles.resultCount}>{filteredStations.length} found</Text>
        </View>

        {filteredStations.length ? (
          filteredStations.map((station) => <StationCard key={station.id} station={station} />)
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}><Ionicons name="business-outline" size={30} color={COLORS.green} /></View>
            <Text style={styles.emptyTitle}>{search ? "No matching stations" : "No stations added yet"}</Text>
            <Text style={styles.emptyDescription}>
              {search ? "Try another station name or location." : "Add your first charging station to start managing its chargers, availability and pricing."}
            </Text>
            {!search && (
              <TouchableOpacity style={styles.emptyButton} onPress={openAdd}>
                <Text style={styles.emptyButtonText}>Add your first station</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        <Text style={styles.localNotice}>Changes on this screen are temporary until the backend API is connected.</Text>
      </ScrollView>

      <Modal visible={filterOpen} transparent animationType="fade" onRequestClose={() => setFilterOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setFilterOpen(false)}>
          <Pressable style={styles.filterSheet} onPress={() => undefined}>
            <Text style={styles.filterTitle}>Filter stations</Text>
            {(["All", "Active", "Inactive", "Maintenance"] as const).map((item) => (
              <TouchableOpacity key={item} style={styles.filterOption} onPress={() => { setFilter(item); setFilterOpen(false); }}>
                <Text style={styles.filterOptionText}>{item}</Text>
                {filter === item && <Ionicons name="checkmark-circle" size={20} color={COLORS.green} />}
              </TouchableOpacity>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
