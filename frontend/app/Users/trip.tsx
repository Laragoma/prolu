import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  MapPin,
  Zap,
  Flag,
  Lightbulb,
  BatteryFull,
  Navigation,
  ArrowRight,
} from "lucide-react-native";

export default function TripScreen() {
  const router = useRouter();

  const [from, setFrom] = useState("Hyderabad, Telangana");
  const [to, setTo] = useState("Warangal, Telangana");
  const [startCharging, setStartCharging] = useState("80");
  const [endCharging, setEndCharging] = useState("20");
  const [batteryCapacity, setBatteryCapacity] = useState("");

  const [suggestion, setSuggestion] = useState(
    "Find nearby charging stations along your route for a smooth journey."
  );

  // BACK BUTTON
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/(tabs)");
    }
  };

  // START NEW TRIP
  const handleStartTrip = () => {
    const start = Number(startCharging);
    const end = Number(endCharging);
    const capacity = Number(batteryCapacity);

    if (!from.trim() || !to.trim()) {
      Alert.alert("Required", "Please enter both From and To addresses.");
      return;
    }

    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      Alert.alert("Invalid Route", "From and To addresses cannot be the same.");
      return;
    }

    if (
      !startCharging.trim() ||
      !endCharging.trim() ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      start > 100 ||
      end < 0 ||
      end > 100
    ) {
      Alert.alert(
        "Invalid Charging",
        "Enter charging percentages between 0 and 100."
      );
      return;
    }

    if (
      !batteryCapacity.trim() ||
      !Number.isFinite(capacity) ||
      capacity <= 0
    ) {
      Alert.alert(
        "Battery Capacity",
        "Please enter your battery capacity in kWh."
      );
      return;
    }

    // PASS ALL DETAILS TO THE MAP PAGE
    router.push({
      pathname: "/Users/trip-map",
      params: {
        from: from.trim(),
        to: to.trim(),
        startCharging,
        endCharging,
        batteryCapacity,
      },
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#031D15" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
        >
          <ArrowLeft color="#39EF75" size={23} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Trips</Text>

        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HERO */}
        <View style={styles.hero}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>Plan Your Journey</Text>
            <Text style={styles.heroSubtitle}>
              Charge. Travel. Go Green.
            </Text>
          </View>
          <Zap color="#39EF75" size={42} />
        </View>

        {/* FROM AND TO */}
        <View style={styles.routeCard}>
          <View style={styles.routeRow}>
            <MapPin color="#39EF75" size={25} />

            <View style={styles.inputContainer}>
              <Text style={styles.fieldLabel}>From Address</Text>
              <TextInput
                style={styles.input}
                value={from}
                onChangeText={setFrom}
                placeholder="Enter starting location"
                placeholderTextColor="#789087"
              />
            </View>
          </View>

          <View style={styles.routeLine} />

          <View style={styles.routeRow}>
            <MapPin color="#65DDB0" size={25} />

            <View style={styles.inputContainer}>
              <Text style={styles.fieldLabel}>To Address</Text>
              <TextInput
                style={styles.input}
                value={to}
                onChangeText={setTo}
                placeholder="Enter destination"
                placeholderTextColor="#789087"
              />
            </View>
          </View>
        </View>

        {/* CHARGING DETAILS */}
        <Text style={styles.sectionTitle}>Charging Details</Text>

        <View style={styles.chargingRow}>
          <View style={styles.chargingCard}>
            <Zap color="#39EF75" size={27} />
            <Text style={styles.cardTitle}>Start Charging</Text>

            <View style={styles.percentageRow}>
              <TextInput
                style={styles.percentageInput}
                value={startCharging}
                onChangeText={setStartCharging}
                keyboardType="numeric"
                maxLength={3}
              />
              <Text style={styles.percentText}>%</Text>
            </View>
          </View>

          <View style={styles.chargingCard}>
            <Flag color="#39EF75" size={27} />
            <Text style={styles.cardTitle}>End Charging</Text>

            <View style={styles.percentageRow}>
              <TextInput
                style={styles.percentageInput}
                value={endCharging}
                onChangeText={setEndCharging}
                keyboardType="numeric"
                maxLength={3}
              />
              <Text style={styles.percentText}>%</Text>
            </View>
          </View>
        </View>

        {/* SUGGESTIONS */}
        <View style={styles.suggestionCard}>
          <View style={styles.suggestionHeader}>
            <Lightbulb color="#39EF75" size={28} />
            <Text style={styles.cardTitle}>Suggestions</Text>
          </View>

          <Text style={styles.suggestionText}>{suggestion}</Text>

          <TouchableOpacity
            style={styles.suggestionAction}
            onPress={() =>
              setSuggestion(
                "Travel tip: Check charging station availability before starting your journey. Keep enough battery reserve for unexpected delays."
              )
            }
          >
            <Text style={styles.suggestionLink}>View Travel Tips</Text>
            <ArrowRight color="#39EF75" size={18} />
          </TouchableOpacity>
        </View>

        {/* BATTERY CAPACITY */}
        <View style={styles.batteryCard}>
          <View style={styles.suggestionHeader}>
            <BatteryFull color="#39EF75" size={27} />
            <Text style={styles.cardTitle}>Battery Capacity</Text>
          </View>

          <Text style={styles.fieldLabel}>
            What is your vehicle battery capacity?
          </Text>

          <TextInput
            style={styles.batteryInput}
            value={batteryCapacity}
            onChangeText={setBatteryCapacity}
            keyboardType="decimal-pad"
            placeholder="Enter capacity (e.g. 40 kWh)"
            placeholderTextColor="#789087"
          />

          <Text style={styles.helperText}>
            Enter your vehicle battery capacity in kWh.
          </Text>
        </View>

        {/* START TRIP */}
        <TouchableOpacity
          style={styles.startButton}
          activeOpacity={0.85}
          onPress={handleStartTrip}
        >
          <Navigation color="#031D15" size={22} />
          <Text style={styles.startButtonText}>
            Start a New Trip
          </Text>
        </TouchableOpacity>

        <Text style={styles.bottomText}>
          Your journey starts with a smart charge.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#031D15",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#0B3527",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "bold",
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 35,
  },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#082A1E",
    padding: 18,
    borderRadius: 18,
    marginBottom: 20,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
  },
  heroSubtitle: {
    color: "#39EF75",
    fontSize: 14,
    marginTop: 7,
  },
  routeCard: {
    backgroundColor: "#0A3023",
    borderWidth: 1,
    borderColor: "#267A54",
    borderRadius: 18,
    padding: 17,
    marginBottom: 22,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  inputContainer: {
    flex: 1,
  },
  fieldLabel: {
    color: "#A9C7B8",
    fontSize: 13,
    marginBottom: 5,
  },
  input: {
    color: "#FFFFFF",
    fontSize: 15,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: "#315B48",
  },
  routeLine: {
    height: 28,
    borderLeftWidth: 2,
    borderStyle: "dashed",
    borderColor: "#39EF75",
    marginLeft: 11,
    marginVertical: 5,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 12,
  },
  chargingRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  chargingCard: {
    flex: 1,
    backgroundColor: "#0A3023",
    borderWidth: 1,
    borderColor: "#237E52",
    borderRadius: 17,
    padding: 15,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 9,
  },
  percentageRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  percentageInput: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    padding: 0,
    minWidth: 45,
  },
  percentText: {
    color: "#39EF75",
    fontSize: 15,
  },
  suggestionCard: {
    backgroundColor: "#0A3023",
    borderWidth: 1,
    borderColor: "#267A54",
    borderRadius: 17,
    padding: 16,
    marginBottom: 18,
  },
  suggestionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  suggestionText: {
    color: "#B7CEC2",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 12,
  },
  suggestionAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 13,
  },
  suggestionLink: {
    color: "#39EF75",
    fontSize: 13,
    fontWeight: "bold",
  },
  batteryCard: {
    backgroundColor: "#0A3023",
    borderWidth: 1,
    borderColor: "#267A54",
    borderRadius: 17,
    padding: 16,
    marginBottom: 22,
  },
  batteryInput: {
    borderWidth: 1,
    borderColor: "#376C53",
    borderRadius: 12,
    padding: 13,
    marginTop: 13,
    color: "#FFFFFF",
    fontSize: 14,
  },
  helperText: {
    color: "#91A99B",
    fontSize: 11,
    marginTop: 8,
  },
  startButton: {
    backgroundColor: "#39EF75",
    borderRadius: 35,
    padding: 17,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  startButtonText: {
    color: "#031D15",
    fontSize: 17,
    fontWeight: "bold",
  },
  bottomText: {
    color: "#789087",
    textAlign: "center",
    marginTop: 17,
    fontSize: 12,
  },
});