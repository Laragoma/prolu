
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import { useRouter } from "expo-router";

import {
  MapPin,
  Navigation,
  ChevronDown,
  ChevronRight,
  Zap,
  Flag,
  Lightbulb,
  BatteryCharging,
  Play,
  ArrowLeft,
  X,
} from "lucide-react-native";

const GREEN = "#39EF75";
const DARK = "#031D15";
const CARD = "#0A3023";
const BORDER = "#245D43";
const MUTED = "#8DA99A";

const chargingOptions = [
  "10%",
  "20%",
  "30%",
  "40%",
  "50%",
  "60%",
  "70%",
  "80%",
  "90%",
  "100%",
];

export default function TripsScreen() {
  const router = useRouter();

  const [from, setFrom] = useState("Hyderabad, Telangana");
  const [to, setTo] = useState("Warangal, Telangana");

  const [startCharging, setStartCharging] = useState("10%");
  const [endCharging] = useState("80%");
  const [batteryCapacity, setBatteryCapacity] = useState("");

  const [pickerVisible, setPickerVisible] = useState(false);

  const [suggestionsExpanded, setSuggestionsExpanded] = useState(false);

  const openChargingPicker = () => {
    setPickerVisible(true);
  };

  const selectCharging = (value: string) => {
    setStartCharging(value);
    setPickerVisible(false);
  };

  // NAVIGATE TO THE TRIP MAP
  const handleNewTrip = () => {
    if (!from.trim() || !to.trim()) {
      Alert.alert(
        "Location Required",
        "Please enter both starting and destination locations."
      );
      return;
    }

    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      Alert.alert(
        "Invalid Route",
        "Starting and destination locations cannot be the same."
      );
      return;
    }

    const capacity = batteryCapacity.trim()
      ? Number(batteryCapacity)
      : 40;

    if (!Number.isFinite(capacity) || capacity <= 0) {
      Alert.alert(
        "Invalid Battery Capacity",
        "Please enter a valid battery capacity in kWh."
      );
      return;
    }

    router.push({
      pathname: "/Users/TripMap",
      params: {
        from: from.trim(),
        to: to.trim(),
        startCharging: startCharging.replace("%", ""),
        endCharging: endCharging.replace("%", ""),
        batteryCapacity: String(capacity),
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft color="#FFFFFF" size={21} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Trips</Text>

          <View style={styles.headerRight}>
            <Navigation color={GREEN} size={21} />
          </View>
        </View>

        {/* PLAN YOUR JOURNEY */}
        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              Plan Your Journey
            </Text>

            <Text style={styles.sectionSubtitle}>
              Charge. Travel. Go Green. 🌿
            </Text>
          </View>

          <Text style={styles.carEmoji}>🚙</Text>
        </View>

        {/* LOCATION CARD */}
        <View style={styles.locationCard}>
          {/* FROM */}
          <View style={styles.locationRow}>
            <View style={styles.locationIcon}>
              <MapPin color={GREEN} size={20} />
            </View>

            <View style={styles.locationInputContainer}>
              <Text style={styles.fieldLabel}>From</Text>

              <TextInput
                style={styles.locationInput}
                value={from}
                onChangeText={setFrom}
                placeholder="Enter starting location"
                placeholderTextColor="#789087"
                returnKeyType="next"
              />
            </View>

            <MapPin color={MUTED} size={17} />
          </View>

          <View style={styles.locationDottedLine} />

          {/* TO */}
          <View style={styles.locationRow}>
            <View style={styles.locationIcon}>
              <MapPin color="#65DDB0" size={20} />
            </View>

            <View style={styles.locationInputContainer}>
              <Text style={styles.fieldLabel}>To</Text>

              <TextInput
                style={styles.locationInput}
                value={to}
                onChangeText={setTo}
                placeholder="Enter destination"
                placeholderTextColor="#789087"
                returnKeyType="done"
              />
            </View>

            <MapPin color={MUTED} size={17} />
          </View>
        </View>

        {/* CHARGING OPTIONS */}
        <View style={styles.chargingRow}>
          {/* START CHARGING - WITH DROPDOWN */}
          <TouchableOpacity
            style={styles.chargingCard}
            activeOpacity={0.8}
            onPress={openChargingPicker}
          >
            <View style={styles.chargingTop}>
              <Zap color={GREEN} size={20} />

              <Text style={styles.chargingTitle}>
                Start Charging
              </Text>
            </View>

            <View style={styles.chargingBottom}>
              <Text style={styles.chargingValue}>
                {startCharging}
              </Text>

              <ChevronDown color={GREEN} size={18} />
            </View>
          </TouchableOpacity>

          {/* END CHARGING - WITHOUT DROPDOWN */}
          <View style={styles.chargingCard}>
            <View style={styles.chargingTop}>
              <Flag color={GREEN} size={20} />

              <Text style={styles.chargingTitle}>
                End Charging
              </Text>
            </View>

            <View style={styles.chargingBottom}>
              <Text style={styles.chargingValue}>
                {endCharging}
              </Text>
            </View>
          </View>
        </View>

        {/* SUGGESTIONS */}
        <TouchableOpacity
          style={styles.suggestionsCard}
          activeOpacity={0.8}
          onPress={() =>
            setSuggestionsExpanded(!suggestionsExpanded)
          }
        >
          <View style={styles.suggestionIcon}>
            <Lightbulb color={GREEN} size={22} />
          </View>

          <View style={styles.suggestionContent}>
            <Text style={styles.suggestionTitle}>
              Suggestions
            </Text>

            <Text style={styles.suggestionSubtitle}>
              Try nearby stations for a smooth journey!
            </Text>
          </View>

          {suggestionsExpanded ? (
            <ChevronDown color={GREEN} size={20} />
          ) : (
            <ChevronRight color={GREEN} size={20} />
          )}
        </TouchableOpacity>

        {suggestionsExpanded && (
          <View style={styles.suggestionDetails}>
            <Text style={styles.suggestionDetailsText}>
              We will show nearby EV charging stations on your
              route after you start planning your trip.
            </Text>
          </View>
        )}

        {/* BATTERY CAPACITY */}
        <View style={styles.batteryCard}>
          <View style={styles.batteryHeading}>
            <BatteryCharging color={GREEN} size={21} />

            <Text style={styles.batteryTitle}>
              Battery Capacity
            </Text>
          </View>

          <View style={styles.batteryInputWrapper}>
            <TextInput
              style={styles.batteryInput}
              value={batteryCapacity}
              onChangeText={setBatteryCapacity}
              placeholder="Enter battery capacity (in kWh)"
              placeholderTextColor="#789087"
              keyboardType="decimal-pad"
            />

            <Text style={styles.kwhText}>kWh</Text>
          </View>
        </View>

        {/* START NEW TRIP */}
        <TouchableOpacity
          style={styles.startButton}
          activeOpacity={0.85}
          onPress={handleNewTrip}
        >
          <Play color={DARK} size={19} fill={DARK} />

          <Text style={styles.startButtonText}>
            Start a New Trip
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Every journey makes the future greener.
        </Text>
      </ScrollView>

      {/* START CHARGING SELECTOR MODAL */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Select Start Charging
              </Text>

              <TouchableOpacity
                onPress={() => setPickerVisible(false)}
              >
                <X color="#FFFFFF" size={23} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={chargingOptions}
              keyExtractor={(item) => item}
              numColumns={2}
              renderItem={({ item }) => {
                const selected = startCharging === item;

                return (
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      selected && styles.selectedOption,
                    ]}
                    onPress={() => selectCharging(item)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        selected && styles.selectedOptionText,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK,
  },

  scrollContent: {
    paddingHorizontal: 17,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 17,
    paddingBottom: 24,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: "#103B2A",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
  },

  headerRight: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: "#103B2A",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 6,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
  },

  sectionSubtitle: {
    color: GREEN,
    fontSize: 12,
    marginTop: 5,
  },

  carEmoji: {
    fontSize: 39,
  },

  locationCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "#267A54",
    borderRadius: 17,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 12,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 55,
  },

  locationIcon: {
    width: 31,
    alignItems: "center",
    marginRight: 8,
  },

  locationInputContainer: {
    flex: 1,
  },

  fieldLabel: {
    color: MUTED,
    fontSize: 10,
    marginBottom: 3,
  },

  locationInput: {
    color: "#FFFFFF",
    fontSize: 13,
    paddingVertical: 3,
  },

  locationDottedLine: {
    height: 1,
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: "#347454",
    marginLeft: 39,
  },

  chargingRow: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 11,
  },

  chargingCard: {
    flex: 1,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    padding: 12,
    minHeight: 76,
  },

  chargingTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  chargingTitle: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },

  chargingBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    paddingLeft: 27,
  },

  chargingValue: {
    color: GREEN,
    fontSize: 16,
    fontWeight: "bold",
  },

  suggestionsCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },

  suggestionIcon: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: "#164D32",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  suggestionContent: {
    flex: 1,
  },

  suggestionTitle: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },

  suggestionSubtitle: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },

  suggestionDetails: {
    backgroundColor: "#103B2A",
    borderRadius: 10,
    padding: 12,
    marginTop: -5,
    marginBottom: 12,
  },

  suggestionDetailsText: {
    color: "#B4C8BD",
    fontSize: 11,
    lineHeight: 17,
  },

  batteryCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    padding: 13,
    marginBottom: 16,
  },

  batteryHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 12,
  },

  batteryTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  batteryInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#286044",
    borderRadius: 9,
    paddingHorizontal: 11,
    backgroundColor: "#08271C",
  },

  batteryInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 12,
    paddingVertical: 11,
  },

  kwhText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: "bold",
  },

  startButton: {
    backgroundColor: GREEN,
    borderRadius: 28,
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 2,
  },

  startButtonText: {
    color: DARK,
    fontSize: 14,
    fontWeight: "bold",
  },

  footerText: {
    color: "#789087",
    textAlign: "center",
    fontSize: 10,
    marginTop: 17,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },

  modalCard: {
    backgroundColor: "#08271C",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 35,
    maxHeight: "65%",
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  modalTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },

  optionButton: {
    flex: 1,
    margin: 6,
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: "#103B2A",
    alignItems: "center",
    borderWidth: 1,
    borderColor: BORDER,
  },

  selectedOption: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },

  optionText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  selectedOptionText: {
    color: DARK,
  },
});
