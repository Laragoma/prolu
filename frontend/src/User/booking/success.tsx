import React, { useEffect, useMemo } from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import {styles} from "./success.styles";

const BOOKING_STORAGE_KEY = "evconnect_confirmed_booking";

function getParam(
  value: string | string[] | undefined,
  fallback = ""
): string {
  if (Array.isArray(value)) {
    return String(value[0] ?? fallback);
  }
  return value !== undefined && value !== "" ? String(value) : fallback;
}

function getAmount(
  value: string | string[] | undefined,
  fallback: number
): number {
  const parsed = Number(getParam(value, String(fallback)));
  return Number.isFinite(parsed) ? parsed : fallback;
}

export default function BookingSuccess() {
  const p = useLocalSearchParams<Record<string, string | string[]>>();

  // BOOKING DETAILS
  const bookingId = getParam(p.bookingId, "EVB102964");

  const station = getParam(
    p.stationName || p.hub,
    "Gachibowli Fast Hub, Hyderabad"
  );

  const stationLocation = getParam(
    p.stationAddress || p.stationLocation,
    "Hyderabad, Telangana"
  );

  const vehicle = getParam(p.vehicle, "Tata Nexon EV");
  const stationRating = getParam(p.stationRating, "4.8");
  const stationDistance = getParam(p.stationDistance, "4.5 km");

  const date = getParam(p.date, "Today");
  const time = getParam(p.time, "04:30 PM IST");

  const rawDuration = getParam(p.duration, "38 min");
  const durationLabel = /min|h/i.test(rawDuration)
    ? rawDuration
    : `${rawDuration} min`;

  const energyKwh = getParam(p.energyKwh, "24");
  const connector = getParam(p.connector, "CCS2");

  const rawPower = getParam(p.power || p.powerKw, "60");
  const powerLabel = /kw/i.test(rawPower) ? rawPower : `${rawPower} kW`;

  // PAYMENT DETAILS
  const chargingAmount = getAmount(p.amount, 432);
  const fee = getAmount(p.fee, 10);
  const totalPaid = getAmount(p.total, chargingAmount + fee);

  const paymentMethod = getParam(
    p.paymentMethod,
    "Mastercard •••• 7425"
  );

  // Unified payload passed to AsyncStorage, HomeScreen & MyBooking
  const confirmedPayload = useMemo(
    () => ({
      bookingId,
      stationName: station,
      stationAddress: stationLocation,
      stationLocation,
      hub: station,
      vehicle,
      stationRating,
      stationDistance,
      date,
      time,
      duration: durationLabel,
      energyKwh,
      connector,
      connectorType: connector,
      power: powerLabel,
      powerKw: rawPower,
      amount: String(chargingAmount),
      chargingAmount: String(chargingAmount),
      fee: String(fee),
      total: String(totalPaid),
      totalAmount: String(totalPaid),
      paymentMethod,
      paymentStatus: "SUCCESS",
      bookingStatus: "CONFIRMED",
    }),
    [
      bookingId,
      station,
      stationLocation,
      vehicle,
      stationRating,
      stationDistance,
      date,
      time,
      durationLabel,
      energyKwh,
      connector,
      powerLabel,
      rawPower,
      chargingAmount,
      fee,
      totalPaid,
      paymentMethod,
    ]
  );

  // Persist confirmed booking immediately on load
  useEffect(() => {
    AsyncStorage.setItem(
      BOOKING_STORAGE_KEY,
      JSON.stringify(confirmedPayload)
    ).catch((err) => console.warn("Booking save error:", err));
  }, [confirmedPayload]);

  // VIEW MY BOOKINGS
  const handleViewBookings = async () => {
    try {
      await AsyncStorage.setItem(
        BOOKING_STORAGE_KEY,
        JSON.stringify(confirmedPayload)
      );
    } catch (err) {
      console.warn("Storage write error:", err);
    }

    router.replace({
      pathname: "/Users/booking/mybooking" as any,
      params: confirmedPayload,
    });
  };

  // BACK TO HOME (tabs)
  const handleBackHome = async () => {
    try {
      await AsyncStorage.setItem(
        BOOKING_STORAGE_KEY,
        JSON.stringify(confirmedPayload)
      );
    } catch (err) {
      console.warn("Storage write error:", err);
    }

    router.replace({
      pathname: "/Users/homescreen" as any,
      params: confirmedPayload,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#082E19" />

      {/* Forest Green Header matching BookSlotScreen */}
      <LinearGradient
        colors={["#082E19", "#10532E", "#197542"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={handleBackHome}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Back to home"
          >
            <Ionicons name="home-outline" size={19} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Booking Receipt</Text>
            <Text style={styles.headerSubtitle}>
              {station} · {vehicle}
            </Text>
          </View>

          <View style={styles.confirmedBadge}>
            <Ionicons name="checkmark-circle" size={13} color="#86EFAC" />
            <Text style={styles.confirmedBadgeText}>CONFIRMED</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Main Light Rounded Sheet matching BookSlotScreen */}
      <ScrollView
        style={styles.sheet}
        contentContainerStyle={styles.sheetContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Success Card */}
        <View style={styles.heroCard}>
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <Ionicons name="checkmark" size={34} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.successTitle}>Payment Successful!</Text>
          <Text style={styles.successSubtitle}>
            Your charging slot has been booked and confirmed.
          </Text>

          <View style={styles.bookingIdCard}>
            <Text style={styles.bookingIdLabel}>BOOKING ID</Text>
            <Text style={styles.bookingIdValue}>{bookingId}</Text>
            <View style={styles.statusTag}>
              <Ionicons name="checkmark-circle" size={13} color="#15803D" />
              <Text style={styles.statusTagText}>Booking Confirmed</Text>
            </View>
          </View>
        </View>

        {/* Station & Slot Details Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="calendar-outline" size={18} color="#15803D" />
            <Text style={styles.cardTitle}>Booking Details</Text>
          </View>

          <View style={styles.stationBanner}>
            <View style={styles.stationIconBox}>
              <Ionicons name="flash" size={22} color="#15803D" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.stationName}>{station}</Text>
              <View style={styles.addressRow}>
                <Ionicons name="location-outline" size={13} color="#6B7280" />
                <Text style={styles.stationAddress}>{stationLocation}</Text>
              </View>
              <Text style={styles.stationMeta}>
                Rating: ★ {stationRating} · Distance: {stationDistance}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Vehicle</Text>
            <Text style={styles.detailValue}>{vehicle}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Booking Date</Text>
            <Text style={styles.detailValue}>{date}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Time Slot</Text>
            <Text style={styles.detailValue}>{time}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Duration & Energy</Text>
            <Text style={styles.detailValue}>
              {durationLabel} · {energyKwh} kWh
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Connector Type</Text>
            <Text style={styles.detailValue}>
              {connector} ({powerLabel})
            </Text>
          </View>
        </View>

        {/* Payment Summary Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="card-outline" size={18} color="#15803D" />
            <Text style={styles.cardTitle}>Payment Summary</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Method</Text>
            <Text style={styles.detailValue}>{paymentMethod}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Charging Amount</Text>
            <Text style={styles.detailValue}>
              ₹{chargingAmount.toFixed(2)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Service Fee</Text>
            <Text style={styles.detailValue}>₹{fee.toFixed(2)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Amount Paid</Text>
            <Text style={styles.totalAmount}>₹{totalPaid.toFixed(2)}</Text>
          </View>
        </View>

        {/* Reminder Box */}
        <View style={styles.reminderCard}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color="#15803D"
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.reminderTitle}>Booking Reminder</Text>
            <Text style={styles.reminderText}>
              Your booking confirmation is saved in My Bookings and synced to
              your Home Screen. Please arrive at the charging station on time.
            </Text>
          </View>
        </View>

        <Text style={styles.footerText}>Thank you for choosing EVConnect</Text>
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View style={styles.footer}>
        {/* VIEW MY BOOKINGS */}
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          onPress={handleViewBookings}
          accessibilityRole="button"
          accessibilityLabel="View My Bookings"
        >
          <LinearGradient
            colors={["#0D3B22", "#166534"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryGradient}
          >
            <Ionicons name="calendar-outline" size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>View My Bookings</Text>
          </LinearGradient>
        </Pressable>

        {/* BACK TO HOME */}
        <Pressable
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.pressed,
          ]}
          onPress={handleBackHome}
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
        >
          <Ionicons name="home-outline" size={18} color="#0D3B22" />
          <Text style={styles.secondaryBtnText}>Back to Home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}