
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  addVehicle,
  deleteVehicleById,
  listVehicles,
} from "../../services/api/evFeatures";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { styles } from "./AddVehiclescreen.styles";

type Vehicle = {
  id: string;
  registration: string;
  brand: string;
  model: string;
  vehicleType: string;
  evType: string;
  batteryCapacity: string;
  connectorType: string;
};

export default function AddVehicleScreen() {
  const router = useRouter();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [registration, setRegistration] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [vehicleType, setVehicleType] = useState("Car");
  const [evType, setEvType] = useState("Electric");
  const [batteryCapacity, setBatteryCapacity] = useState("");
  const [connectorType, setConnectorType] = useState("Type 2");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVehicles();
  }, []);

  const [message, setMessage] = useState("");

  const loadVehicles = async () => {
    try {
      const rows = await listVehicles();
      setVehicles(
        rows.map((v) => ({
          id: String(v.id),
          registration: v.registrationNumber ?? "",
          brand: v.vehicleBrand ?? "",
          model: v.vehicleModel ?? "",
          vehicleType: v.vehicleType ?? "",
          evType: v.evType ?? "",
          batteryCapacity: v.batteryCapacityKwh == null ? "" : String(v.batteryCapacityKwh),
          connectorType: v.connectorType ?? "",
        }))
      );
    } catch (error: any) {
      setMessage(error?.message ?? "Unable to load your vehicles.");
    }
  };

  const saveVehicle = async () => {
    if (
      !registration.trim() ||
      !brand.trim() ||
      !model.trim() ||
      !batteryCapacity.trim()
    ) {
      Alert.alert("Missing Details", "Please fill in all required fields.");
      return;
    }

    if (
      !Number.isFinite(Number(batteryCapacity)) ||
      Number(batteryCapacity) <= 0
    ) {
      Alert.alert("Invalid Capacity", "Enter a valid battery capacity in kWh.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      await addVehicle({
        registrationNumber: registration.trim().toUpperCase(),
        vehicleBrand: brand.trim(),
        vehicleModel: model.trim(),
        vehicleType,
        evType,
        batteryCapacityKwh: Number(batteryCapacity),
        connectorType,
      });
      setRegistration("");
      setBrand("");
      setModel("");
      setBatteryCapacity("");
      await loadVehicles();
      setMessage("Vehicle saved.");
    } catch (error: any) {
      setMessage(error?.message ?? "Unable to save the vehicle.");
    } finally {
      setLoading(false);
    }
  };

  const deleteVehicle = (id: string) => {
    const run = () =>
      deleteVehicleById(Number(id))
        .then(loadVehicles)
        .catch((error) => setMessage(error?.message ?? "Unable to delete the vehicle."));

    // Alert buttons do nothing on web
    if (Platform.OS === "web") {
      if ((globalThis as any).confirm("Delete this vehicle?")) run();
      return;
    }
    Alert.alert("Delete Vehicle", "Delete this vehicle?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: run },
    ]);
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    placeholder: string,
    required = true,
    keyboardType: "default" | "numeric" = "default",
    autoCapitalize: "none" | "characters" | "words" = "words"
  ) => (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>
        {label}{required ? " *" : ""}
      </Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#71877B"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );

  const renderChoice = (
  options: string[],
  selectedValue: string,
  onSelect: (value: string) => void
) => (
  <View style={styles.choiceContainer}>
    {options.map((option) => (
      <Pressable
        key={option}
        style={[
          styles.choiceButton,
          selectedValue === option && styles.choiceButtonActive,
        ]}
        onPress={() => onSelect(option)}
      >
        <Text
          style={[
            styles.choiceText,
            selectedValue === option && styles.choiceTextActive,
          ]}
        >
          {option}
        </Text>
      </Pressable>
    ))}
  </View>
);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back("/Users/profile" as any)}
          >
            <Ionicons name="arrow-back" size={22} color="#39EF75" />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>My Vehicles</Text>
            <Text style={styles.headerSubtitle}>
              Manage your electric vehicles
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons name="car-sport-outline" size={24} color="#39EF75" />
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {message ? (
            <Text style={{ color: "#15803D", textAlign: "center", marginBottom: 8 }}>{message}</Text>
          ) : null}
          <View style={styles.introCard}>
            <View style={styles.introIcon}>
              <Ionicons name="flash-outline" size={27} color="#39EF75" />
            </View>
            <View style={styles.introText}>
              <Text style={styles.introTitle}>Your EV Garage</Text>
              <Text style={styles.introSubtitle}>
                Add your vehicle details to manage your EV charging experience.
              </Text>
            </View>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.cardTitle}>Vehicle Information</Text>
            <Text style={styles.cardSubtitle}>
              Enter your vehicle details below
            </Text>

            {renderInput(
              "Registration Number",
              registration,
              setRegistration,
              "e.g. TS09AB1234",
              true,
              "default",
              "characters"
            )}

            {renderInput(
              "Vehicle Brand",
              brand,
              setBrand,
              "e.g. Tata, MG, BYD"
            )}

            {renderInput(
              "Vehicle Model",
              model,
              setModel,
              "e.g. Nexon EV, ZS EV"
            )}

            <Text style={styles.fieldLabel}>Vehicle Category</Text>
            {renderChoice(
              ["Car", "Bike", "Other"],
              vehicleType,
              setVehicleType
            )}

            <Text style={styles.fieldLabel}>Powertrain Type</Text>
            {renderChoice(
              ["Electric", "Hybrid"],
              evType,
              setEvType
            )}

            {renderInput(
              "Battery Capacity (kWh)",
              batteryCapacity,
              setBatteryCapacity,
              "e.g. 40.5",
              true,
              "numeric"
            )}

            <Text style={styles.fieldLabel}>Connector Type</Text>
            {renderChoice(
              ["Type 2", "CCS2", "CHAdeMO", "Bharat AC"],
              connectorType,
              setConnectorType
            )}

            <Pressable
              style={[
                styles.saveButton,
                loading && styles.saveButtonDisabled,
              ]}
              onPress={saveVehicle}
              disabled={loading}
            >
              <Ionicons name="add-circle-outline" size={21} color="#031D15" />
              <Text style={styles.saveButtonText}>
                {loading ? "Saving..." : "Save Vehicle"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.savedHeader}>
            <View>
              <Text style={styles.cardTitle}>Saved Vehicles</Text>
              <Text style={styles.cardSubtitle}>
                {vehicles.length} vehicle{vehicles.length === 1 ? "" : "s"} added
              </Text>
            </View>
            <Ionicons name="car-outline" size={23} color="#39EF75" />
          </View>

          {vehicles.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="car-outline" size={35} color="#71877B" />
              <Text style={styles.emptyTitle}>No vehicles added yet</Text>
              <Text style={styles.emptySubtitle}>
                Your saved vehicles will appear here.
              </Text>
            </View>
          ) : (
            vehicles.map(vehicle => (
              <View key={vehicle.id} style={styles.vehicleCard}>
                <View style={styles.vehicleIcon}>
                  <Ionicons
                    name="car-sport-outline"
                    size={27}
                    color="#39EF75"
                  />
                </View>

                <View style={styles.vehicleInfo}>
                  <Text style={styles.vehicleName}>
                    {vehicle.brand} {vehicle.model}
                  </Text>
                  <Text style={styles.vehicleRegistration}>
                    {vehicle.registration}
                  </Text>
                  <Text style={styles.vehicleDetails}>
                    {vehicle.vehicleType} · {vehicle.evType} ·{" "}
                    {vehicle.batteryCapacity} kWh
                  </Text>
                  <Text style={styles.vehicleDetails}>
                    Connector: {vehicle.connectorType}
                  </Text>
                </View>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => deleteVehicle(vehicle.id)}
                   hitSlop={10}
                >
                  <Ionicons name="trash-outline" size={19} color="#FF7777" />
                </Pressable>
              </View>
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
