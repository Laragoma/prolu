
import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import styles, { COLORS } from "./user-vehicles.styles";
import { modelScreenStyles as screenStyles } from "./VehicleModelScreen.styles";
import { vehicleModelImages } from "./data/vehicleModelImages";

// ========================================
// IMPORT EXISTING MODEL JSON FILES
// ========================================

// Cars
import tataCars from "../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/Tata/models.json";
import mgCars from "../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/MG/models.json";
import mahindraCars from "../../../assets/vehicle_catalogue/vehicle_type_companies/Cars/Mahindra/models.json";

// Scooters
import atherScooters from "../../../assets/vehicle_catalogue/vehicle_type_companies/Scooters/ather/models.json";

// Autos
import bajajAutos from "../../../assets/vehicle_catalogue/vehicle_type_companies/Autos/bajaj/models.json";
import mahindraAutos from "../../../assets/vehicle_catalogue/vehicle_type_companies/Autos/mahindra/models.json";

// Buses
import jbmBuses from "../../../assets/vehicle_catalogue/vehicle_type_companies/Buses/jbm/models.json";
import olectraBuses from "../../../assets/vehicle_catalogue/vehicle_type_companies/Buses/olectra/models.json";
import tataBuses from "../../../assets/vehicle_catalogue/vehicle_type_companies/Buses/tata/models.json";

// Trucks
import ashokLeylandTrucks from "../../../assets/vehicle_catalogue/vehicle_type_companies/Trucks/ashok leyland/models.json";
import eicherTrucks from "../../../assets/vehicle_catalogue/vehicle_type_companies/Trucks/eicher/models.json";
import tataTrucks from "../../../assets/vehicle_catalogue/vehicle_type_companies/Trucks/tata/models.json";

// Bikes
import bikesCatalog from "../../../assets/vehicle_catalogue/vehicle_type_companies/Bikes/models.json";

// ========================================
// TYPES
// ========================================

type VehicleModel = {
  id: string;
  name: string;
  image: string;
  manufacturerId?: string;
  manufacturerName?: string;
};

type ManufacturerCatalog = {
  manufacturerId?: string;
  manufacturerName?: string;
  vehicleType: string;
  models: VehicleModel[];
};

type CategoryKey =
  | "cars"
  | "bikes"
  | "scooters"
  | "autos"
  | "buses"
  | "trucks";

type CatalogRegistry = Record<
  string,
  Record<string, ManufacturerCatalog>
>;

// ========================================
// MANUFACTURER JSON REGISTRY
// ========================================

const modelCatalogs: CatalogRegistry = {
  cars: {
    tata: tataCars as ManufacturerCatalog,
    mg: mgCars as ManufacturerCatalog,
    mahindra: mahindraCars as ManufacturerCatalog,
  },

  scooters: {
    ather: atherScooters as ManufacturerCatalog,
  },

  autos: {
    bajaj: bajajAutos as ManufacturerCatalog,
    mahindra: mahindraAutos as ManufacturerCatalog,
  },

  buses: {
    jbm: jbmBuses as ManufacturerCatalog,
    olectra: olectraBuses as ManufacturerCatalog,
    tata: tataBuses as ManufacturerCatalog,
  },

  trucks: {
    ashokleyland: ashokLeylandTrucks as ManufacturerCatalog,
    eicher: eicherTrucks as ManufacturerCatalog,
    tata: tataTrucks as ManufacturerCatalog,
  },
};

// ========================================
// NORMALIZE CATEGORY
// ========================================

function getCategoryKey(category: string): CategoryKey {
  const value = category.toLowerCase().trim();

  if (value.includes("scooter")) {
    return "scooters";
  }

  if (
    value.includes("bike") ||
    value.includes("motorcycle") ||
    value.includes("2-wheel") ||
    value.includes("two-wheeler")
  ) {
    return "bikes";
  }

  if (
    value.includes("auto") ||
    value.includes("3-wheel") ||
    value.includes("three-wheeler")
  ) {
    return "autos";
  }

  if (value.includes("bus")) {
    return "buses";
  }

  if (value.includes("truck")) {
    return "trucks";
  }

  if (value.includes("heavy") || value.includes("commercial")) {
    return "trucks";
  }

  return "cars";
}

// ========================================
// NORMALIZE MANUFACTURER ID
// ========================================

function normalizeBrandId(value: string): string {
  const normalized = value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  if (normalized.includes("ashokleyland")) {
    return "ashokleyland";
  }

  if (normalized.includes("jbm")) {
    return "jbm";
  }

  if (normalized.includes("tata")) {
    return "tata";
  }

  return normalized;
}

// ========================================
// REGISTRATION PROGRESS
// ========================================

function RegistrationProgress() {
  const steps = ["Category", "Brand", "Model", "Details"];

  return (
    <View style={screenStyles.progressContainer}>
      <Text style={screenStyles.progressHeading}>
        VEHICLE REGISTRATION · 03 / 04
      </Text>

      <View style={screenStyles.progressRow}>
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const completed = stepNumber < 3;
          const active = stepNumber === 3;

          return (
            <React.Fragment key={step}>
              <View style={screenStyles.progressStep}>
                <View
                  style={[
                    screenStyles.progressCircle,
                    completed || active
                      ? screenStyles.progressCompleted
                      : screenStyles.progressPending,
                  ]}
                >
                  {completed ? (
                    <Ionicons
                      name="checkmark"
                      size={21}
                      color="#FFFFFF"
                    />
                  ) : (
                    <Text
                      style={[
                        screenStyles.progressNumber,
                        {
                          color: active ? "#FFFFFF" : "#758078",
                        },
                      ]}
                    >
                      {stepNumber}
                    </Text>
                  )}
                </View>

                <Text
                  style={[
                    screenStyles.progressLabel,
                    {
                      fontWeight:
                        active || completed ? "800" : "500",
                      color:
                        active || completed ? "#17231C" : "#87918A",
                    },
                  ]}
                >
                  {step}
                </Text>
              </View>

              {index !== steps.length - 1 && (
                <View
                  style={[
                    screenStyles.progressLine,
                    {
                      backgroundColor:
                        stepNumber < 3 ? "#55B96D" : "#DCE4DE",
                    },
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

// ========================================
// MAIN SCREEN
// ========================================

export default function SelectModelScreen() {
  const params = useLocalSearchParams<{
    category?: string | string[];
    categoryName?: string | string[];
    categoryGroup?: string | string[];
    brand?: string | string[];
    brandId?: string | string[];

    accountType?: string | string[];
    mobile?: string | string[];
    phoneNumber?: string | string[];
    email?: string | string[];
    contact?: string | string[];
    contactType?: string | string[];

    name?: string | string[];
    dateOfBirth?: string | string[];
    gender?: string | string[];
    profilePhoto?: string | string[];

    verificationToken?: string | string[];
    verified?: string | string[];
    acceptedTerms?: string | string[];

    address?: string | string[];
    currentAddress?: string | string[];
    city?: string | string[];
    pinCode?: string | string[];
  }>();

  // ========================================
  // SAFELY READ ROUTE PARAMETERS
  // ========================================

  const getParam = (value?: string | string[]) => {
    return Array.isArray(value) ? value[0] || "" : value || "";
  };

  const category = getParam(params.category) || "cars";
  const categoryName = getParam(params.categoryName);
  const brand = getParam(params.brand);
  const incomingBrandId = getParam(params.brandId);

  const categoryKey = useMemo(
    () => getCategoryKey(category),
    [category]
  );

  const manufacturerKey = useMemo(
    () => normalizeBrandId(incomingBrandId || brand),
    [incomingBrandId, brand]
  );

  const [search, setSearch] = useState("");
  const [selectedModelId, setSelectedModelId] = useState("");

  // ========================================
  // LOAD MODELS FROM JSON
  // ========================================

  const models = useMemo<VehicleModel[]>(() => {
    // Bikes use one category-level JSON file.
    if (categoryKey === "bikes") {
      const catalog = bikesCatalog as ManufacturerCatalog;

      return catalog.models.filter(
        (model) =>
          normalizeBrandId(model.manufacturerId || "") ===
          manufacturerKey
      );
    }

    // Other categories use manufacturer-wise JSON files.
    const categoryCatalogs = modelCatalogs[categoryKey];

    if (!categoryCatalogs) {
      return [];
    }

    const matchingCatalog = categoryCatalogs[manufacturerKey];

    if (!matchingCatalog) {
      return [];
    }

    return matchingCatalog.models || [];
  }, [categoryKey, manufacturerKey]);

  // ========================================
  // SEARCH FILTER
  // ========================================

  const filteredModels = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return models;
    }

    return models.filter(
      (model) =>
        model.name.toLowerCase().includes(searchValue) ||
        (model.manufacturerName || "")
          .toLowerCase()
          .includes(searchValue)
    );
  }, [models, search]);

  // ========================================
  // SELECTED MODEL
  // ========================================

  const selected = models.find(
    (model) => model.id === selectedModelId
  );

  // ========================================
  // CATEGORY DISPLAY
  // ========================================

  const displayCategory =
    categoryName ||
    ({
      cars: "Cars",
      bikes: "Bikes",
      scooters: "Scooters",
      autos: "Autos",
      buses: "Buses",
      trucks: "Trucks",
    }[categoryKey]);

  const vehicleIcon =
    categoryKey === "bikes" || categoryKey === "scooters"
      ? "bicycle-outline"
      : categoryKey === "autos"
      ? "car-outline"
      : categoryKey === "buses"
      ? "bus-outline"
      : "car-sport-outline";

  // ========================================
  // CONTINUE TO VEHICLE DETAILS
  // ========================================

  const continueToVehicleDetails = () => {
    if (!selected) {
      return;
    }

    const incomingMobile =
      getParam(params.mobile).trim() ||
      getParam(params.phoneNumber).trim();

    const incomingEmail = getParam(params.email).trim();
    const incomingContact = getParam(params.contact).trim();

    const incomingContactType =
      getParam(params.contactType).trim().toLowerCase();

    const mobile =
      incomingMobile ||
      (incomingContact && !incomingContact.includes("@")
        ? incomingContact
        : "");

    const email =
      incomingEmail ||
      (incomingContact.includes("@") ? incomingContact : "");

    const contact = mobile || email;

    const contactType =
      incomingContactType || (mobile ? "mobile" : "email");

    router.push({
      pathname: "/Users/vehicle_registration/vehicle-details" as any,

      params: {
        ...params,

        // ACCOUNT INFORMATION
        accountType: getParam(params.accountType) || "EV User",

        // CONTACT INFORMATION
        mobile,
        phoneNumber: mobile,
        email,
        contact,
        contactType,

        // PERSONAL INFORMATION
        name: getParam(params.name),
        dateOfBirth: getParam(params.dateOfBirth),
        gender: getParam(params.gender),
        profilePhoto: getParam(params.profilePhoto),

        // VERIFICATION INFORMATION
        verificationToken: getParam(params.verificationToken),
        verified: getParam(params.verified),
        acceptedTerms:
          getParam(params.acceptedTerms) || "true",

        // ADDRESS INFORMATION
        address: getParam(params.address),
        currentAddress: getParam(params.currentAddress),
        city: getParam(params.city),
        pinCode: getParam(params.pinCode),

        // VEHICLE INFORMATION
        category,
        categoryName: displayCategory,
        brand,
        brandId: incomingBrandId || manufacturerKey,
        model: selected.name,
        modelId: selected.id,
        modelImage: selected.image,
        modelType: "Electric vehicle",
      },
    } as any);
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity
  style={styles.headerButton}
  onPress={() => {
    router.replace({
      pathname: "/Users/vehicle_registration/brand",
      params: {
        ...params,
      },
    });
  }}
  activeOpacity={0.7}
>
  <Ionicons
    name="arrow-back"
    size={27}
    color={COLORS.white}
  />
</TouchableOpacity>

            <Text style={styles.headerTitle}>
              Select Model
            </Text>

            <View style={styles.headerButton}>
              <Ionicons
                name="car-sport-outline"
                size={27}
                color={COLORS.white}
              />
            </View>
          </View>

          <View style={styles.wave} />
        </View>

        {/* CONTENT */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={{ paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <RegistrationProgress />

          {/* HEADING */}
          <View style={screenStyles.headingBlock}>
            <Text style={screenStyles.heading}>
              Choose your vehicle model
            </Text>

            <Text style={screenStyles.subtitle}>
              Select your {brand || "vehicle"} electric vehicle model.
            </Text>
          </View>

          {/* SEARCH */}
          <View style={screenStyles.searchBox}>
            <Ionicons
              name="search"
              size={21}
              color={COLORS.muted}
              style={{ marginRight: 10 }}
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search model..."
              placeholderTextColor="#89938D"
              style={screenStyles.searchInput}
            />

            {!!search && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons
                  name="close-circle"
                  size={19}
                  color={COLORS.muted}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* MODEL LIST */}
          <View style={screenStyles.modelList}>
            {filteredModels.map((model) => {
              const isSelected = selectedModelId === model.id;

              const modelImage =
                vehicleModelImages[categoryKey]?.[
                  manufacturerKey
                ]?.[model.image];

              return (
                <TouchableOpacity
                  key={model.id}
                  activeOpacity={0.8}
                  onPress={() => setSelectedModelId(model.id)}
                  style={[
                    screenStyles.modelCard,
                    isSelected && screenStyles.modelCardSelected,
                  ]}
                >
                  {/* VEHICLE IMAGE */}
                  <View style={screenStyles.modelImageContainer}>
                    {modelImage ? (
                      <Image
                        source={modelImage}
                        style={screenStyles.modelImage}
                        resizeMode="contain"
                      />
                    ) : (
                      <Ionicons
                        name={vehicleIcon as any}
                        size={38}
                        color={COLORS.green}
                      />
                    )}
                  </View>

                  {/* MODEL INFORMATION */}
                  <View style={screenStyles.modelInfo}>
                    <Text style={screenStyles.modelName}>
                      {model.name}
                    </Text>

                    <Text style={screenStyles.modelType}>
                      Electric vehicle
                    </Text>
                  </View>

                  {/* SELECTED INDICATOR */}
                  {isSelected ? (
                    <View style={screenStyles.selectedCheck}>
                      <Text style={screenStyles.selectedCheckText}>
                        ✓
                      </Text>
                    </View>
                  ) : (
                    <Text style={screenStyles.chevron}>›</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* EMPTY RESULTS */}
          {filteredModels.length === 0 && (
            <Text style={screenStyles.emptyText}>
              {models.length === 0
                ? `No models are currently listed for ${brand} in ${displayCategory}.`
                : "No models found. Try another search."}
            </Text>
          )}

          {/* SELECTED MODEL SUMMARY */}
          {selected && (
            <View style={screenStyles.selectedSummary}>
              <Text style={screenStyles.summaryText}>
                Selected: {brand} {selected.name}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* FOOTER */}
        <View style={styles.footer}>
          <TouchableOpacity
            onPress={continueToVehicleDetails}
            disabled={!selected}
            activeOpacity={0.85}
            style={[
              styles.continueButton,
              !selected && styles.continueDisabled,
            ]}
          >
            <Text style={styles.continueText}>
              Continue
            </Text>

            <Ionicons
              name="arrow-forward"
              size={21}
              color={COLORS.white}
              style={{ marginLeft: 12 }}
            />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
