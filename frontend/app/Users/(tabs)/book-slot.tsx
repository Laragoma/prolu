import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  StatusBar,
  Linking,
  ActivityIndicator,
} from "react-native";
import { BlurView } from "expo-blur";
import { router, useFocusEffect } from "expo-router";
import { useStations } from "../../../src/hooks/useStations";
import { type HybridEVStation } from "../../../src/services/api/stations";

import {
  Search,
  SlidersHorizontal,
  MapPin,
  Zap,
  Star,
  Fuel,
  Navigation,
  CalendarDays,
  X,
  RefreshCw,
} from "lucide-react-native";

const COLORS = {
  background: "#071B17",
  card: "#0B2B20",
  cardLight: "#103B2A",
  primary: "#39EF75",
  primaryDark: "#12C85B",
  text: "#E8F0EB",
  secondary: "#A5B5AC",
  border: "#286D4C",
  darkText: "#052719",
};

const STATION_IMAGE =
  "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=700";

const cleanStationId = (station: HybridEVStation): string => {
  const raw = station.db_id ?? station.station_id ?? station.id;
  if (raw === undefined || raw === null) return "";
  const cleaned = String(raw).replace(/^db_/, "").trim();
  return cleaned === "NaN" ? "" : cleaned;
};

export default function BookSlotScreen() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Nearby");
  const [showFilters, setShowFilters] = useState(false);

  const {
    stations,
    loading,
    error,
    userCoords,
    loadNearbyStations,
    loadAllStations,
  } = useStations();

  useFocusEffect(
    useCallback(() => {
      loadNearbyStations(15);
    }, [loadNearbyStations])
  );

  const handleFilterChange = (selectedFilter: string) => {
    setFilter(selectedFilter);
    if (selectedFilter === "Nearby") {
      loadNearbyStations(15);
    } else if (selectedFilter === "All" && stations.length === 0) {
      loadAllStations();
    }
  };

  const filteredStations = useMemo(() => {
    return stations.filter((station) => {
      const name = (station.station_name || station.name || "").toLowerCase();
      const addr = `${station.address || ""} ${station.city || ""}`.toLowerCase();
      const query = search.toLowerCase();

      const matchesSearch = name.includes(query) || addr.includes(query);

      const typeStr = (station.charger_type || "").toUpperCase();
      const matchesFilter =
        filter === "All" ||
        filter === "Nearby" ||
        (filter === "AC" &&
          (typeStr.includes("AC") ||
            typeStr.includes("TYPE 2") ||
            typeStr.includes("BOTH"))) ||
        (filter === "DC" &&
          (typeStr.includes("DC") ||
            typeStr.includes("CCS") ||
            typeStr.includes("CHADEMO") ||
            typeStr.includes("BOTH")));

      return matchesSearch && matchesFilter;
    });
  }, [stations, search, filter]);

  const openStation = (station: HybridEVStation) => {
    const id = cleanStationId(station);
    if (!id) return;

    router.push({
      pathname: "/Users/station-details/[id]" as any,
      params: { id },
    });
  };

  const openDirections = (station: HybridEVStation) => {
    const lat = station.latitude ?? station.lat;
    const lng = station.longitude ?? station.lng;
    const originParam = userCoords
      ? `&origin=${userCoords.latitude},${userCoords.longitude}`
      : "";

    const url =
      lat !== undefined && lng !== undefined && lat !== null && lng !== null
        ? `https://www.google.com/maps/dir/?api=1${originParam}&destination=${lat},${lng}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${station.station_name || station.name}, ${station.address || station.city}`
          )}`;

    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* PAGE TITLE */}

        <View style={styles.pageHeader}>
          <View>
            <Text style={styles.pageTitle}>Book a Slot</Text>
            <Text style={styles.pageSubtitle}>
              {userCoords
                ? "Showing EV stations near your live GPS location"
                : "Find and reserve your nearest charging station"}
            </Text>
          </View>

          <Pressable
            style={styles.titleIcon}
            onPress={() => loadNearbyStations(15)}
          >
            <RefreshCw size={20} color={COLORS.primary} />
          </Pressable>
        </View>

        {/* SEARCH */}

        <BlurView intensity={45} tint="dark" style={styles.searchGlass}>
          <Search size={21} color={COLORS.primary} />

          <TextInput
            placeholder="Search nearby stations or area..."
            placeholderTextColor={COLORS.secondary}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <X size={19} color={COLORS.secondary} />
            </Pressable>
          )}

          <Pressable onPress={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal size={22} color={COLORS.text} />
          </Pressable>
        </BlurView>

        {/* FILTERS */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {["Nearby", "All", "AC", "DC"].map((item) => {
            const selected = filter === item;

            return (
              <Pressable
                key={item}
                onPress={() => handleFilterChange(item)}
                style={[
                  styles.filterButton,
                  selected && styles.activeFilter,
                ]}
              >
                {item === "Nearby" && (
                  <MapPin
                    size={15}
                    color={selected ? COLORS.primary : COLORS.secondary}
                  />
                )}

                {(item === "AC" || item === "DC") && (
                  <Zap
                    size={15}
                    color={selected ? COLORS.primary : COLORS.secondary}
                  />
                )}

                <Text
                  style={[
                    styles.filterText,
                    selected && styles.activeFilterText,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ADVANCED FILTER */}

        {showFilters && (
          <BlurView intensity={50} tint="dark" style={styles.advancedPanel}>
            <View style={styles.advancedInner}>
              <View style={styles.advancedHeader}>
                <Text style={styles.advancedTitle}>Filter Chargers</Text>

                <Pressable onPress={() => setShowFilters(false)}>
                  <X size={21} color={COLORS.text} />
                </Pressable>
              </View>

              {["Nearby", "All", "AC", "DC"].map((item) => (
                <Pressable
                  key={item}
                  style={styles.advancedOption}
                  onPress={() => {
                    handleFilterChange(item);
                    setShowFilters(false);
                  }}
                >
                  <Text style={styles.advancedOptionText}>
                    {item === "All"
                      ? "All Chargers"
                      : item === "Nearby"
                      ? "Nearby Stations (15 km)"
                      : `${item} Chargers`}
                  </Text>

                  {filter === item && (
                    <Zap size={18} color={COLORS.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          </BlurView>
        )}

        {/* STATION LIST */}

        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitle}>
            <MapPin size={22} color={COLORS.primary} />
            <Text style={styles.sectionText}>Nearby Stations</Text>
          </View>

          <Text style={styles.viewAll}>
            {filteredStations.length} stations
          </Text>
        </View>

        {loading && (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.emptyText}>
              Detecting GPS & finding nearby stations...
            </Text>
          </View>
        )}

        {!loading &&
          filteredStations.map((station, index) => {
            const stationId = cleanStationId(station);
            const displayName =
              station.station_name || station.name || "EV Charging Station";
            const distPrefix =
              typeof station.distance_km === "number" && station.distance_km > 0
                ? `${station.distance_km.toFixed(1)} km • `
                : "";
            const displayLocation =
              [station.address, station.city].filter(Boolean).join(", ") ||
              "Location available on map";
            const slotsCount =
              station.available_slots ?? station.total_slots ?? 4;

            return (
              <Pressable
                key={stationId || `station-${index}`}
                onPress={() => openStation(station)}
                style={({ pressed }) => [
                  styles.cardPressable,
                  pressed && styles.cardPressed,
                ]}
              >
                <BlurView
                  intensity={55}
                  tint="dark"
                  style={styles.stationCard}
                >
                  <View style={styles.stationCardInner}>
                    <View style={styles.stationTop}>
                      <Image
                        source={{ uri: STATION_IMAGE }}
                        style={styles.stationImage}
                      />

                      <View style={styles.stationInfo}>
                        <View style={styles.nameRow}>
                          <Text style={styles.stationName} numberOfLines={2}>
                            {displayName}
                          </Text>

                          <View style={styles.rating}>
                            <Star
                              size={12}
                              color={COLORS.primary}
                              fill={COLORS.primary}
                            />
                            <Text style={styles.ratingText}>
                              {station.rating || "New"}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.distanceRow}>
                          <MapPin size={14} color={COLORS.primary} />
                          <Text style={styles.distance} numberOfLines={2}>
                            {distPrefix}
                            {displayLocation}
                          </Text>
                        </View>

                        <View style={styles.chargerTypes}>
                          <View style={styles.acBadge}>
                            <Text style={styles.badgeText}>
                              {station.charger_type || "CCS2 / Type 2"} •{" "}
                              {station.power_kw ?? 30} kW
                            </Text>
                          </View>

                          <View style={styles.dcBadge}>
                            <Text style={styles.badgeText}>
                              ₹{station.price_per_kwh ?? 15}/kWh
                            </Text>
                          </View>
                        </View>

                        <View style={styles.availability}>
                          <Fuel size={15} color={COLORS.primary} />
                          <Text style={styles.availabilityText}>
                            {station.data_source === "external_map"
                              ? "Public Map Station"
                              : `${slotsCount} ${
                                  slotsCount === 1 ? "charger" : "chargers"
                                } available`}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.cardDivider} />

                    <View style={styles.actions}>
                      <Pressable
                        style={styles.directionButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          openDirections(station);
                        }}
                      >
                        <Navigation size={17} color={COLORS.primary} />
                        <Text style={styles.directionText}>
                          Get Directions
                        </Text>
                      </Pressable>

                      <Pressable
                        style={styles.directionButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          if (!stationId) return;
                          router.push({
                            pathname: "/Users/booking/reviews" as any,
                            params: {
                              stationId,
                              stationName: displayName,
                            },
                          });
                        }}
                      >
                        <Star size={17} color={COLORS.primary} />
                        <Text style={styles.directionText}>Reviews</Text>
                      </Pressable>

                      <Pressable
                        style={styles.bookButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          openStation(station);
                        }}
                      >
                        <CalendarDays size={17} color={COLORS.darkText} />
                        <Text style={styles.bookText}>Book Slot</Text>
                      </Pressable>
                    </View>
                  </View>
                </BlurView>
              </Pressable>
            );
          })}

        {!loading && filteredStations.length === 0 && (
          <View style={styles.emptyState}>
            <Search size={35} color={COLORS.secondary} />
            <Text style={styles.emptyText}>
              {error || "No nearby charging stations found within 15 km"}
            </Text>
            <Pressable
              style={styles.fallbackButton}
              onPress={() => loadAllStations()}
            >
              <Text style={styles.fallbackButtonText}>
                Show All Available Stations
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 35,
  },

  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  pageTitle: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: "800",
  },

  pageSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },

  titleIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.4)",
    backgroundColor: "rgba(57,239,117,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },

  searchGlass: {
    height: 55,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.35)",
    backgroundColor: "rgba(11,43,32,0.38)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 12,
    marginBottom: 19,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    height: "100%",
    paddingVertical: 0,
  },

  filters: {
    flexDirection: "row",
    gap: 10,
    paddingBottom: 5,
    marginBottom: 23,
  },

  filterButton: {
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.27)",
    backgroundColor: "rgba(11,43,32,0.45)",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 19,
    gap: 6,
  },

  activeFilter: {
    backgroundColor: "rgba(57,239,117,0.13)",
    borderColor: COLORS.primary,
  },

  filterText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "600",
  },

  activeFilterText: {
    color: COLORS.primary,
    fontWeight: "800",
  },

  advancedPanel: {
    borderRadius: 19,
    overflow: "hidden",
    marginBottom: 21,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.35)",
    backgroundColor: "rgba(11,43,32,0.40)",
  },

  advancedInner: {
    padding: 16,
    backgroundColor: "rgba(11,43,32,0.18)",
  },

  advancedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  advancedTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "bold",
  },

  advancedOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: "rgba(57,239,117,0.13)",
  },

  advancedOptionText: {
    color: COLORS.text,
    fontSize: 13,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },

  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  sectionText: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
  },

  viewAll: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  cardPressable: {
    borderRadius: 22,
    marginBottom: 22,
  },

  cardPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },

  stationCard: {
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.42)",
    backgroundColor: "rgba(11,43,32,0.32)",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 10,
  },

  stationCardInner: {
    padding: 15,
    backgroundColor: "rgba(11,43,32,0.20)",
    borderRadius: 21,
  },

  stationTop: {
    flexDirection: "row",
    gap: 13,
  },

  stationImage: {
    width: "38%",
    height: 132,
    borderRadius: 15,
    backgroundColor: COLORS.cardLight,
  },

  stationInfo: {
    flex: 1,
    justifyContent: "space-around",
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },

  stationName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
    flexShrink: 1,
  },

  rating: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(57,239,117,0.09)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.30)",
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 4,
    gap: 3,
  },

  ratingText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "bold",
  },

  distanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  distance: {
    color: COLORS.secondary,
    fontSize: 12,
    flexShrink: 1,
  },

  chargerTypes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },

  acBadge: {
    backgroundColor: "rgba(57,239,117,0.08)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.28)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  dcBadge: {
    backgroundColor: "rgba(57,239,117,0.06)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.35)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  badgeText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: "600",
  },

  availability: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  availabilityText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },

  cardDivider: {
    height: 1,
    backgroundColor: "rgba(57,239,117,0.18)",
    marginTop: 15,
    marginBottom: 13,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },

  directionButton: {
    flex: 1,
    height: 45,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.38)",
    backgroundColor: "rgba(11,43,32,0.28)",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },

  directionText: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 11,
  },

  bookButton: {
    flex: 1,
    height: 45,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.8)",
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },

  bookText: {
    color: COLORS.darkText,
    fontWeight: "800",
    fontSize: 12,
  },

  emptyState: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.35)",
    backgroundColor: "rgba(11,43,32,0.35)",
    alignItems: "center",
    paddingVertical: 45,
    paddingHorizontal: 20,
    gap: 12,
  },

  emptyText: {
    color: COLORS.secondary,
    fontSize: 14,
    textAlign: "center",
  },

  fallbackButton: {
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },

  fallbackButtonText: {
    color: COLORS.darkText,
    fontWeight: "800",
    fontSize: 12,
  },
});
