
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  StatusBar,
} from "react-native";
import { BlurView } from "expo-blur";
import { router } from "expo-router";

import {
  Search,
  ArrowLeft,
  SlidersHorizontal,
  MapPin,
  Zap,
  Star,
  Fuel,
  Navigation,
  CalendarDays,
  X,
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

// type Stations = {
//   id: string;
//   name: string;
//   distance: string;
//   rating: string;
//   ac: string;
//   dc: string;
//   available: string;
//   image: string;
// };

const stations =[
  {
    id: "1",
    name: "MSR Cosmos",
    distance: "4.5 km",
    rating: "4.8",
    ac: "AC 7 kW",
    dc: "DC 60 kW",
    available: "3/4 Available",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=700",
  },
];

export default function BookSlotScreen() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  const filteredStations = useMemo(() => {
    return stations.filter((station) => {
      const matchesSearch = station.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        filter === "Nearby" ||
        (filter === "AC" && station.ac !== "") ||
        (filter === "DC" && station.dc !== "");

      return matchesSearch && matchesFilter;
    });
  }, [search, filter]);

  const openStation = (id: string) => {
    router.push({
      pathname: "Users/station-details/[id]",
      params: { id },
    });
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
  <View style={styles.headerLeft}>
    <Pressable
      onPress={() => router.back()}
      style={styles.backButton}
      hitSlop={10}
    >
      <ArrowLeft size={22} color={COLORS.text} />
    </Pressable>

    <View style={styles.headerText}>
      <Text style={styles.pageTitle}>Book a Slot</Text>
      <Text style={styles.pageSubtitle}>
        Find and reserve your nearest charging station
      </Text>
    </View>
  </View>

  <View style={styles.titleIcon}>
    <Zap size={23} color={COLORS.primary} />
  </View>
</View>
        {/* SEARCH */}

        <BlurView intensity={45} tint="dark" style={styles.searchGlass}>
          <Search size={21} color={COLORS.primary} />

          <TextInput
            placeholder="Search charging stations..."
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
          {["All", "Nearby", "AC", "DC"].map((item) => {
            const selected = filter === item;

            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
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

              {["All", "Nearby", "AC", "DC"].map((item) => (
                <Pressable
                  key={item}
                  style={styles.advancedOption}
                  onPress={() => {
                    setFilter(item);
                    setShowFilters(false);
                  }}
                >
                  <Text style={styles.advancedOptionText}>
                    {item === "All"
                      ? "All Chargers"
                      : item === "Nearby"
                      ? "Nearby Stations"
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

        {filteredStations.map((station) => (
          <Pressable
            key={station.id}
            onPress={() => openStation(station.id)}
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
                    source={{ uri: station.image }}
                    style={styles.stationImage}
                  />

                  <View style={styles.stationInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.stationName}>
                        {station.name}
                      </Text>

                      <View style={styles.rating}>
                        <Star
                          size={12}
                          color={COLORS.primary}
                          fill={COLORS.primary}
                        />
                        <Text style={styles.ratingText}>
                          {station.rating}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.distanceRow}>
                      <MapPin size={14} color={COLORS.primary} />
                      <Text style={styles.distance}>
                        {station.distance}
                      </Text>
                    </View>

                    <View style={styles.chargerTypes}>
                      <View style={styles.acBadge}>
                        <Text style={styles.badgeText}>
                          {station.ac}
                        </Text>
                      </View>

                      <View style={styles.dcBadge}>
                        <Text style={styles.badgeText}>
                          {station.dc}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.availability}>
                      <Fuel size={15} color={COLORS.primary} />
                      <Text style={styles.availabilityText}>
                        {station.available}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.cardDivider} />

                <View style={styles.actions}>
                  <View style={styles.directionButton}>
                    <Navigation size={17} color={COLORS.primary} />
                    <Text style={styles.directionText}>
                      Get Directions
                    </Text>
                  </View>

                  {/* Tapping this area also opens station details */}

                  <Pressable
  style={styles.bookButton}
  onPress={() => openStation(station.id)}
>
  <CalendarDays size={17} color={COLORS.darkText} />
  <Text style={styles.bookText}>Book Slot</Text>
</Pressable>
                </View>
              </View>
            </BlurView>
          </Pressable>
        ))}

        {filteredStations.length === 0 && (
  <View style={styles.emptyState}>
    <MapPin size={35} color={COLORS.secondary} />

    <Text style={styles.emptyText}>
      No charging stations found
    </Text>

    <Text style={styles.emptySubText}>
      Supplier-registered charging stations will appear here
      once they are approved and available.
    </Text>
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
headerLeft: {
  flexDirection: "row",
  alignItems: "center",
  flex: 1,
  gap: 12,
},

backButton: {
  width: 40,
  height: 40,
  borderRadius: 13,
  backgroundColor: COLORS.cardLight,
  borderWidth: 1,
  borderColor: COLORS.border,
  alignItems: "center",
  justifyContent: "center",
},

headerText: {
  flex: 1,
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
emptySubText: {
  color: COLORS.secondary,
  fontSize: 12,
  textAlign: "center",
  lineHeight: 19,
  paddingHorizontal: 20,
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
  },

  chargerTypes: {
    flexDirection: "row",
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
    gap: 12,
  },

  emptyText: {
    color: COLORS.secondary,
    fontSize: 14,
  },
});
