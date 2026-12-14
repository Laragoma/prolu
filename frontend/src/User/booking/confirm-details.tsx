import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import { BlurView } from "expo-blur";

import {
  ArrowLeft,
  Star,
  Zap,
  ChevronRight,
} from "lucide-react-native";

import { styles } from "./confirm-details.styles";

const C = {
  bg: "#071B17",
  card: "#0B2B20",
  green: "#39EF75",
  text: "#E8F0EB",
  muted: "#A5B5AC",
  border: "#286D4C",
  dark: "#052719",
};

const money = (v: any) =>
  `₹${Number(v || 0).toFixed(2)}`;

function Glass({ children }: any) {
  return (
    <BlurView
      intensity={45}
      tint="dark"
      style={styles.glass}
    >
      <View style={styles.inner}>{children}</View>
    </BlurView>
  );
}

function Row({ label, value }: any) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function ConfirmDetails() {
  const p = useLocalSearchParams<any>();

  const amount = Number(p.amount || 315);
  const fee = 10;
  const total = amount + fee;

  // Navigate to Payment Method
  const handleProceedPayment = () => {
    router.push({
      pathname: "/Users/booking/paymentmethod",
      params: {
        ...p,

        stationName: String(p.stationName || "MSR Cosmos"),
        stationAddress: String(
          p.stationAddress || "Hyderabad, Telangana"
        ),
        stationRating: String(p.stationRating || "4.8"),
        stationDistance: String(p.stationDistance || "4.5 km"),

        date: String(p.date || "17 Oct 2026"),
        time: String(p.time || "09:00 – 10:00"),
        duration: String(p.duration || 45),
        connector: String(p.connector || "CCS2"),
        power: String(p.power || "60 kW"),

        amount: String(amount),
        fee: String(fee),
        total: String(total),
      },
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.top}>
        <Pressable
          onPress={() => router.back()}
          style={styles.back}
        >
          <ArrowLeft color={C.text} />
        </Pressable>

        <Text style={styles.title}>
          Confirm Details
        </Text>

        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {/* Station Details */}
        <Glass>
          <View style={styles.station}>
            <View style={styles.thumb}>
              <Zap color={C.green} size={25} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.stationName}>
                {String(p.stationName || "MSR Cosmos")}
              </Text>

              <Text style={styles.label}>
                {String(
                  p.stationAddress || "Hyderabad, Telangana"
                )}
              </Text>

              <View style={styles.meta}>
                <Star
                  size={13}
                  color={C.green}
                  fill={C.green}
                />

                <Text style={styles.label}>
                  {String(p.stationRating || "4.8")} ·{" "}
                  {String(p.stationDistance || "4.5 km")}
                </Text>
              </View>
            </View>
          </View>
        </Glass>

        {/* Booking Summary */}
        <Glass>
          <Row
            label="Date"
            value={String(p.date || "17 Oct 2026")}
          />

          <Row
            label="Time Slot"
            value={String(p.time || "09:00 – 10:00")}
          />

          <Row
            label="Duration"
            value={`${String(p.duration || 45)} min`}
          />

          <Row
            label="Connector"
            value={`${String(p.connector || "CCS2")} (${String(p.power || "60 kW")})`}
          />

          <View style={styles.line} />

          <Row
            label="Charging Amount"
            value={money(amount)}
          />

          <Row
            label="Service Fee"
            value={money(fee)}
          />

          <View style={styles.line} />

          <Row
            label="Total Payable"
            value={money(total)}
          />
        </Glass>

        {/* Estimated Amount */}
        <Glass>
          <View style={styles.total}>
            <Text style={styles.label}>
              Estimated Amount
            </Text>

            <Text style={styles.totalAmount}>
              {money(total)}
            </Text>
          </View>
        </Glass>

        <Text style={styles.note}>
          You selected a {String(p.duration || 45)} min
          charging slot at {String(p.stationName || "MSR Cosmos")}.
        </Text>

      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottom}>
        <Pressable
          style={styles.primary}
          onPress={handleProceedPayment}
        >
          <Text style={styles.primaryText}>
            Proceed to Payment
          </Text>

          <ChevronRight
            color={C.dark}
            size={19}
          />
        </Pressable>
      </View>
    </View>
  );
}