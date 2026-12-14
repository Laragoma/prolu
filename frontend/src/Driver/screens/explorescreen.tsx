import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import {
  Search,
  MapPin,
  Zap,
  BatteryCharging,
  Navigation,
  Clock,
  SlidersHorizontal,
  PlugZap,
  LocateFixed,
} from "lucide-react-native";
import {styles} from "./explorescreen.styles";

const GREEN = "#39EF75";
const BG = "#071B17";
const CARD = "rgba(35,75,60,0.35)";

type FilterType = "All" | "Available" | "Fast Charging";

type Station = {
  id: string;
  name: string;
  location: string;
  distance: string;
  power: string;
  connector: string;
  price: string;
  status: "Available" | "Occupied";
  chargingType: "Fast Charging" | "Normal Charging";
  rating: string;
  operatingHours: string;
};

const stations: Station[] = [
  {
    id: "ST001",
    name: "EVConnect Green Hub",
    location: "Gachibowli, Hyderabad",
    distance: "1.2 km",
    power: "60 kW",
    connector: "CCS2",
    price: "₹18 / kWh",
    status: "Available",
    chargingType: "Fast Charging",
    rating: "4.8",
    operatingHours: "24 Hours",
  },
  {
    id: "ST002",
    name: "PowerCharge Station",
    location: "Madhapur, Hyderabad",
    distance: "2.5 km",
    power: "22 kW",
    connector: "Type 2",
    price: "₹14 / kWh",
    status: "Occupied",
    chargingType: "Normal Charging",
    rating: "4.5",
    operatingHours: "6 AM - 11 PM",
  },
  {
    id: "ST003",
    name: "Green Energy Point",
    location: "Kondapur, Hyderabad",
    distance: "3.1 km",
    power: "120 kW",
    connector: "CCS2",
    price: "₹20 / kWh",
    status: "Available",
    chargingType: "Fast Charging",
    rating: "4.9",
    operatingHours: "24 Hours",
  },
  {
    id: "ST004",
    name: "City EV Charging",
    location: "Hitech City, Hyderabad",
    distance: "4.0 km",
    power: "30 kW",
    connector: "CCS2",
    price: "₹16 / kWh",
    status: "Available",
    chargingType: "Fast Charging",
    rating: "4.6",
    operatingHours: "24 Hours",
  },
];

export default function DriverExplore() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<FilterType>("All");

  const filteredStations = useMemo(() => {
    return stations.filter((station) => {
      const matchesSearch =
        station.name.toLowerCase().includes(search.toLowerCase()) ||
        station.location.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Available" &&
          station.status === "Available") ||
        (activeFilter === "Fast Charging" &&
          station.chargingType === "Fast Charging");

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={BG}
      />

      <LinearGradient
        colors={["#071B17", "#0A211A", "#071B17"]}
        style={styles.container}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.heading}>Explore</Text>
              <Text style={styles.subHeading}>
                Discover nearby EV charging stations
              </Text>
            </View>

            <View style={styles.headerIcon}>
              <MapPin size={23} color={GREEN} />
            </View>
          </View>

          {/* Location */}
          <View style={styles.locationCard}>
            <View style={styles.locationIcon}>
              <LocateFixed size={20} color={GREEN} />
            </View>

            <View style={styles.locationText}>
              <Text style={styles.locationLabel}>
                YOUR LOCATION
              </Text>
              <Text style={styles.locationValue}>
                Hyderabad, Telangana
              </Text>
            </View>

            <Navigation size={19} color={GREEN} />
          </View>

          {/* Search */}
          <View style={styles.searchContainer}>
            <Search size={20} color="#91A49B" />

            <TextInput
              style={styles.searchInput}
              placeholder="Search stations or locations..."
              placeholderTextColor="#91A49B"
              value={search}
              onChangeText={setSearch}
            />

            <SlidersHorizontal
              size={19}
              color={GREEN}
            />
          </View>

          {/* Filter */}
          <View style={styles.filterHeader}>
            <Text style={styles.sectionTitle}>
              Charging Stations
            </Text>

            <Text style={styles.stationCount}>
              {filteredStations.length} Found
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContainer}
          >
            {(["All", "Available", "Fast Charging"] as FilterType[]).map(
              (filter) => {
                const selected = activeFilter === filter;

                return (
                  <TouchableOpacity
                    key={filter}
                    style={[
                      styles.filterButton,
                      selected && styles.activeFilter,
                    ]}
                    onPress={() => setActiveFilter(filter)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        selected && styles.activeFilterText,
                      ]}
                    >
                      {filter}
                    </Text>
                  </TouchableOpacity>
                );
              }
            )}
          </ScrollView>

          {/* Station List */}
          <View style={styles.stationList}>
            {filteredStations.length > 0 ? (
              filteredStations.map((station) => (
                <View
                  key={station.id}
                  style={styles.stationCard}
                >

                  {/* Station Header */}
                  <View style={styles.stationHeader}>
                    <View style={styles.stationIcon}>
                      <BatteryCharging
                        size={24}
                        color={GREEN}
                      />
                    </View>

                    <View style={styles.stationMainInfo}>
                      <Text style={styles.stationName}>
                        {station.name}
                      </Text>

                      <View style={styles.stationLocation}>
                        <MapPin
                          size={13}
                          color="#91A49B"
                        />

                        <Text style={styles.stationLocationText}>
                          {station.location}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        station.status === "Available"
                          ? styles.availableStatus
                          : styles.occupiedStatus,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          station.status === "Available"
                            ? styles.availableText
                            : styles.occupiedText,
                        ]}
                      >
                        {station.status}
                      </Text>
                    </View>
                  </View>

                  {/* Station Details */}
                  <View style={styles.detailsGrid}>
                    <StationDetail
                      icon={<Zap size={16} color={GREEN} />}
                      label="Power"
                      value={station.power}
                    />

                    <StationDetail
                      icon={<PlugZap size={16} color={GREEN} />}
                      label="Connector"
                      value={station.connector}
                    />

                    <StationDetail
                      icon={<Navigation size={16} color={GREEN} />}
                      label="Distance"
                      value={station.distance}
                    />

                    <StationDetail
                      icon={<Clock size={16} color={GREEN} />}
                      label="Hours"
                      value={station.operatingHours}
                    />
                  </View>

                  {/* Pricing and Rating */}
                  <View style={styles.stationFooter}>
                    <View>
                      <Text style={styles.priceLabel}>
                        Charging Price
                      </Text>

                      <Text style={styles.priceValue}>
                        {station.price}
                      </Text>
                    </View>

                    <View style={styles.ratingContainer}>
                      <Text style={styles.ratingStar}>★</Text>
                      <Text style={styles.ratingValue}>
                        {station.rating}
                      </Text>
                    </View>
                  </View>

                  {/* Station Action */}
                  <TouchableOpacity
                    style={styles.detailsButton}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.detailsButtonText}>
                      Station Information
                    </Text>

                    <Navigation size={16} color={BG} />
                  </TouchableOpacity>

                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Search size={35} color="#91A49B" />

                <Text style={styles.emptyTitle}>
                  No Stations Found
                </Text>

                <Text style={styles.emptySubtitle}>
                  Try another search or change your filters.
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.footerText}>
            EVConnect • Explore smarter, drive greener
          </Text>

        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}


// Reusable Station Detail Component
function StationDetail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailItem}>
      <View style={styles.detailIcon}>
        {icon}
      </View>

      <View style={styles.detailText}>
        <Text style={styles.detailLabel}>
          {label}
        </Text>

        <Text style={styles.detailValue}>
          {value}
        </Text>
      </View>
    </View>
  );
}