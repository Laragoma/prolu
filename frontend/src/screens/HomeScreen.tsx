import React, { useCallback, useEffect, useMemo, useState } from "react";
import { reverseGeocodeLocation } from "../utils/location";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { listStations } from "../services/api/bookings";

import {
  MapPin,
  CarFront,
  Bell,
  UserRound,
  ChevronDown,
  Search,
  Wallet,
  ArrowRight,
  Leaf,
  Tag,
  Zap,
  RefreshCw,
} from "lucide-react-native";

import { router, useFocusEffect } from "expo-router";
import { getStoredAuthUser } from "../services/api/auth";
import styles from "./HomeScreen.styles";

const heroImage = require("../../assets/ev-hero.png");

// --------------------------------------------------
// DAILY GREEN QUOTES
// Original quotes maintained in one central collection.
// The selected quote changes automatically each day.
// --------------------------------------------------

const greenQuotes = [
  {
    quote: "Clean energy today creates a healthier tomorrow.",
    author: "EV Connect",
  },
  {
    quote: "Every sustainable choice moves us towards a greener future.",
    author: "EV Connect",
  },
  {
    quote: "The journey to a cleaner planet starts with one small step.",
    author: "EV Connect",
  },
  {
    quote: "Choose clean energy. Drive positive change.",
    author: "EV Connect",
  },
  {
    quote: "A greener world begins with the choices we make today.",
    author: "EV Connect",
  },
  {
    quote: "Let every journey leave a lighter footprint.",
    author: "EV Connect",
  },
  {
    quote: "The future is electric, sustainable and full of possibilities.",
    author: "EV Connect",
  },
  {
    quote: "Small actions today can create a brighter planet tomorrow.",
    author: "EV Connect",
  },
];

const getDailyQuote = () => {
  const today = new Date();

  const localMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const dayNumber = Math.floor(localMidnight.getTime() / 86400000);
  const quoteIndex = dayNumber % greenQuotes.length;

  return {
    ...greenQuotes[quoteIndex],
    date: today.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
};

type Station = {
  id: string;
  name: string;
  location: string;
  distance: string;
  available: string;
};

export default function HomeScreen() {
  const [search, setSearch] = useState("");
  const [stations, setStations] = useState<Station[]>([]);
  const [position, setPosition] = useState<{ lat: number; lng: number } | undefined>();
  const [vehicleMenu, setVehicleMenu] = useState(false);
  const [locationName, setLocationName] = useState("Detecting location...");
  const [locationLoading, setLocationLoading] = useState(false);

  const dailyQuote = useMemo(() => getDailyQuote(), []);

  const [isListening, setIsListening] = useState(false);
  const [userName, setUserName] = useState("");

  const loadUser = useCallback(() => {
    let active = true;
    getStoredAuthUser()
      .then((user) => {
        if (!active) return;
        setUserName(user?.name?.trim() || "");
      })
      .catch(() => {
        if (active) setUserName("");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => loadUser(), [loadUser]);
  useFocusEffect(loadUser);

  // --------------------------------------------------
  // CURRENT LOCATION (Web + Mobile safe)
  // --------------------------------------------------

  const getCurrentLocation = useCallback(async () => {
    try {
      setLocationLoading(true);

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        setLocationName("Enable location");
        Alert.alert(
          "Location permission",
          "Please allow location access to display your current city and state."
        );
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = currentPosition.coords;

      setPosition({
        lat: latitude,
        lng: longitude,
      });

      const readableLocation = await reverseGeocodeLocation(latitude, longitude);
      setLocationName(readableLocation || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    } catch (error) {
      console.log("Location error:", error);
      setLocationName("Location unavailable");
    } finally {
      setLocationLoading(false);
    }
  }, []);

  useEffect(() => {
    getCurrentLocation();
  }, [getCurrentLocation]);

  // Nearest first once the location is known
  useFocusEffect(
    useCallback(() => {
      listStations(position)
        .then((rows) =>
          setStations(
            rows.map((s, idx) => ({
              id: String(s.dbId ?? (s as any).id ?? `station-${idx}`),
              name: s.name,
              location: s.location,
              distance: s.distanceKm != null ? `${s.distanceKm} km` : s.location,
              available: `${s.total} ${s.total === 1 ? "charger" : "chargers"}`,
            }))
          )
        )
        .catch(() => setStations([]));
    }, [position])
  );

  // --------------------------------------------------
  // SEARCH
  // --------------------------------------------------

  const filteredStations = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return stations;
    }

    return stations.filter((station) => {
      return (
        station.name.toLowerCase().includes(query) ||
        station.location.toLowerCase().includes(query) ||
        station.distance.toLowerCase().includes(query)
      );
    });
  }, [search, stations]);

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

  const goToBookSlot = () => {
    router.push("/Users/book-slot" as any);
  };

  const goToWallet = () => {
    router.push("/Users/wallet" as any);
  };

  const goToOffers = () => {
    router.push("/Users/offers" as any);
  };

  const goToProfile = () => {
    router.push("/Users/Shop/profile" as any);
  };

  const goToNotifications = () => {
    router.push("/Users/user_profile/notification" as any);
  };

  // --------------------------------------------------
  // DASHBOARD UI
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar
        backgroundColor="#286B3B"
        barStyle="light-content"
      />

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* HEADER */}

        <LinearGradient
          colors={["#398B50", "#286B3B", "#205B32"]}
          locations={[0, 0.55, 1]}
          style={styles.header}
        >
          {/* TOP ROW */}

          <View style={styles.topRow}>
            {/* CURRENT LOCATION */}

            <TouchableOpacity
              style={styles.locationButton}
              activeOpacity={0.8}
              onPress={getCurrentLocation}
              disabled={locationLoading}
            >
              <View style={styles.locationIcon}>
                {locationLoading ? (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                  />
                ) : (
                  <MapPin
                    size={19}
                    color="#FFFFFF"
                    strokeWidth={2.2}
                  />
                )}
              </View>

              <View style={styles.locationTextWrap}>
                <Text
                  style={styles.locationName}
                  numberOfLines={1}
                >
                  {locationName}
                </Text>
              </View>

              <RefreshCw
                size={14}
                color="#D8F0DD"
              />
            </TouchableOpacity>

            {/* VEHICLE SELECTOR */}

            <TouchableOpacity
              style={styles.vehiclePill}
              onPress={() => setVehicleMenu(!vehicleMenu)}
              activeOpacity={0.85}
            >
              <CarFront size={20} color="#FFFFFF" />

              <View style={styles.vehicleDetails}>
                <Text style={styles.vehicleName}>
                  My Vehicle
                </Text>

                <Text style={styles.vehicleNumber}>
                  Select vehicle
                </Text>
              </View>

              <ChevronDown
                size={15}
                color="#E2F2E5"
              />
            </TouchableOpacity>

            {/* NOTIFICATION + PROFILE */}

            <View style={styles.topRightActions}>
              <TouchableOpacity
                style={styles.notificationButton}
                activeOpacity={0.8}
                onPress={goToNotifications}
              >
                <Bell size={21} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.profileTopButton}
                activeOpacity={0.8}
                onPress={goToProfile}
              >
                <UserRound
                  size={21}
                  color="#FFFFFF"
                  strokeWidth={2}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* VEHICLE DROPDOWN */}

          {vehicleMenu && (
            <View style={styles.vehicleDropdown}>
              <CarFront
                size={19}
                color="#398B50"
              />

              <Text style={styles.vehicleDropdownText}>
                Your registered vehicles will appear here.
              </Text>
            </View>
          )}

          {/* GREETING */}

          <View style={styles.greetingBlock}>
            <Text style={styles.greeting}>
              {userName ? `Hello, ${userName} 👋` : "Hello 👋"}
            </Text>

            <Text style={styles.greetingSubtitle}>
              Charge smart. Go green.
            </Text>
          </View>

          {/* SEARCH BAR */}

          <View style={styles.searchBar}>
            <Search
              size={19}
              color="#D7E9DB"
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search charging stations..."
              placeholderTextColor="#D0E3D5"
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
            />

            {search.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearch("")}
                activeOpacity={0.7}
              >
                <Text style={styles.clearSearch}>×</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* CHARGING STATION BANNER */}
          <TouchableOpacity
            style={styles.banner}
            activeOpacity={0.92}
            onPress={goToBookSlot}
          >
            <Image
              source={heroImage}
              style={styles.bannerImage}
              resizeMode="cover"
            />

            <LinearGradient
              colors={[
                "rgba(20,70,39,0.88)",
                "rgba(20,70,39,0.48)",
                "rgba(20,70,39,0.12)",
              ]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.bannerOverlay}
            >
              <View style={styles.nearbyText}>
                <Text style={styles.nearbyTitle}>
                  Nearby Stations
                </Text>

                <Text style={styles.nearbySubtitle}>
                  {stations.length}
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </LinearGradient>

        {/* CONTENT AREA */}

        <View style={styles.contentSheet}>
          {/* QUICK ACTIONS */}

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.actionItem}
              activeOpacity={0.8}
              onPress={goToOffers}
            >
              <View style={styles.actionCircle}>
                <Tag
                  size={22}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.actionLabel}>
                Offers
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              activeOpacity={0.8}
              onPress={goToWallet}
            >
              <View style={styles.actionCircle}>
                <Wallet
                  size={22}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.actionLabel}>
                Wallet
              </Text>
            </TouchableOpacity>

            {/* DRIVER - COMING SOON */}

            <View style={styles.actionItem}>
              <View
                style={[
                  styles.actionCircle,
                  styles.comingSoonCircle,
                ]}
              >
                <CarFront
                  size={22}
                  color="#398B50"
                />
              </View>

              <Text style={styles.actionLabel}>
                Driver
              </Text>

              <Text style={styles.comingSoonText}>
                Coming Soon
              </Text>
            </View>
          </View>

          {/* DAILY GREEN THOUGHT */}

          <View style={styles.quoteCard}>
            <LinearGradient
              colors={["#EAF7EC", "#D9EFDE"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.quoteGradient}
            >
              <View style={styles.quoteHeader}>
                <View style={styles.quoteHeading}>
                  <View style={styles.quoteIcon}>
                    <Leaf
                      size={17}
                      color="#286B3B"
                    />
                  </View>

                  <Text style={styles.quoteLabel}>
                    DAILY GREEN THOUGHT
                  </Text>
                </View>

                <Text style={styles.quoteDate}>
                  {dailyQuote.date}
                </Text>
              </View>

              <Text style={styles.quoteMark}>
                “
              </Text>

              <Text style={styles.quoteText}>
                {dailyQuote.quote}
              </Text>

              <View style={styles.quoteFooter}>
                <Text style={styles.quoteAuthor}>
                  — {dailyQuote.author}
                </Text>

                <Leaf
                  size={24}
                  color="#70AD79"
                />
              </View>
            </LinearGradient>
          </View>

          {/* Popular STATIONS */}

          <View style={styles.popularHeader}>
            <View>
              <Text style={styles.sectionTitle}>
                Popular Stations
              </Text>

              <Text style={styles.sectionSubtitle}>
                Charging stations around your location
              </Text>
            </View>

            <TouchableOpacity
              style={styles.viewAll}
              onPress={goToBookSlot}
              activeOpacity={0.8}
            >
              <Text style={styles.viewAllText}>
                View All
              </Text>

              <ArrowRight
                size={16}
                color="#398B50"
              />
            </TouchableOpacity>
          </View>

          {/* REAL STATION CARDS */}

          {filteredStations.map((station) => (
            <TouchableOpacity
              key={station.id}
              style={styles.stationCard}
              activeOpacity={0.88}
              onPress={() =>
                router.push({
                  pathname: "/Users/station-details/[id]" as any,
                  params: { id: station.id },
                })
              }
            >
              <View style={styles.stationThumbnail}>
                <Zap
                  size={23}
                  color="#FFFFFF"
                />
              </View>

              <View style={styles.stationInfo}>
                <Text
                  style={styles.stationName}
                  numberOfLines={1}
                >
                  {station.name}
                </Text>

                <Text style={styles.stationMeta}>
                  {station.distance} · {station.available}
                </Text>
              </View>

              <View style={styles.stationArrow}>
                <ArrowRight
                  size={18}
                  color="#286B3B"
                />
              </View>
            </TouchableOpacity>
          ))}

          {/* EMPTY STATION STATE */}

          {filteredStations.length === 0 && (
            <View style={styles.emptySearch}>
              <View style={styles.emptyIcon}>
                <MapPin
                  size={24}
                  color="#398B50"
                />
              </View>

              <Text style={styles.emptySearchText}>
                No charging stations found
              </Text>

              <Text style={styles.emptySearchSubtext}>
                Supplier-registered stations will appear here
                once they are approved and available.
              </Text>

              <TouchableOpacity
                style={styles.emptyAction}
                onPress={goToBookSlot}
                activeOpacity={0.85}
              >
                <Text style={styles.emptyActionText}>
                  Explore stations
                </Text>

                <ArrowRight
                  size={15}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.bottomSpace} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
