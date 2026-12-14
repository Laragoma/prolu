
import React, { useEffect, useMemo, useState } from "react";

import {
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from "react-native";

import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { styles, COLORS } from "./VehicleBrandScreen.styles";

import type { VehicleCategoryId } from "./types/VehicleCategory";
import type { Brand } from "./types/VehicleBrand";

import { vehicleBrandsByCategory } from "./data/VehicleBrands";

import VehicleRegistrationStepper from "./components/VehicleRegistrationStepper";

// --------------------------------------------------
// CATEGORY NORMALIZATION
// --------------------------------------------------

function normalizeCategory(value: string): VehicleCategoryId {
  const category = value.toLowerCase().trim();

  if (category.includes("scooter")) {
    return "scooters";
  }

  if (
    category === "bikes" ||
    category.includes("bike") ||
    category.includes("motorcycle")
  ) {
    return "bikes";
  }

  if (
    category.includes("auto") ||
    category.includes("3-wheel") ||
    category.includes("three-wheeler")
  ) {
    return "autos";
  }

  if (category.includes("bus")) {
    return "buses";
  }

  if (
    category.includes("truck") ||
    category.includes("heavy")
  ) {
    return "trucks";
  }

  if (
    category.includes("car") ||
    category.includes("4-wheel") ||
    category.includes("four-wheeler")
  ) {
    return "cars";
  }

  return "cars";
}

// --------------------------------------------------
// CATEGORY LABELS
// --------------------------------------------------

const CATEGORY_LABELS: Record<VehicleCategoryId, string> = {
  cars: "Cars",
  bikes: "Bikes",
  scooters: "Scooters",
  autos: "Autos",
  buses: "Buses",
  trucks: "Trucks",
};

// --------------------------------------------------
// MAIN SCREEN
// --------------------------------------------------

export default function VehicleBrandScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    [key: string]: string | string[] | undefined;
  }>();

  const getParam = (
    value: string | string[] | undefined
  ): string => {
    if (Array.isArray(value)) {
      return value[0] || "";
    }

    return String(value || "");
  };

  // ------------------------------------------------
  // CATEGORY INFORMATION
  // ------------------------------------------------

  const originalCategory =
    getParam(params.category) || "cars";

  const normalizedCategory = useMemo(
    () => normalizeCategory(originalCategory),
    [originalCategory]
  );

  const categoryLabel =
    CATEGORY_LABELS[normalizedCategory];

  const brands: Brand[] =
    vehicleBrandsByCategory[normalizedCategory] || [];

  // ------------------------------------------------
  // BRAND SELECTION
  // ------------------------------------------------

  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");

  useEffect(() => {
    setSelectedBrand(brands[0]?.id || "");
    setSearch("");
  }, [normalizedCategory]);

  // ------------------------------------------------
  // SEARCH
  // ------------------------------------------------

  const filteredBrands = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return brands.filter((brand) =>
      brand.name.toLowerCase().includes(searchValue)
    );
  }, [brands, search]);

  // ------------------------------------------------
  // CONTINUE TO MODEL SCREEN
  // ------------------------------------------------

  const continueToModels = () => {
    if (!selectedBrand) {
      return;
    }

    const selectedBrandData = brands.find(
      (brand) => brand.id === selectedBrand
    );

    if (!selectedBrandData) {
      return;
    }

    const mobile =
      getParam(params.mobile) ||
      getParam(params.phoneNumber);

    const email = getParam(params.email);

    const contact =
      getParam(params.contact) ||
      mobile ||
      email;

    const contactType =
      getParam(params.contactType) ||
      (mobile ? "mobile" : "email");

    router.push({
      pathname: "/Users/vehicle_registration/model",

      params: {
        ...params,

        // Account information
        accountType:
          getParam(params.accountType) || "EV User",

        // Contact information
        mobile,
        email,
        contact,
        contactType,

        // Personal information
        name: getParam(params.name),
        dateOfBirth: getParam(params.dateOfBirth),
        gender: getParam(params.gender),
        profilePhoto: getParam(params.profilePhoto),

        // Verification information
        verificationToken: getParam(params.verificationToken),
        verified: getParam(params.verified),
        acceptedTerms:
          getParam(params.acceptedTerms) || "true",

        // Address information
        address: getParam(params.address),
        currentAddress: getParam(params.currentAddress),
        city: getParam(params.city),
        pinCode: getParam(params.pinCode),

        // Vehicle information
        category: normalizedCategory,
        categoryName: categoryLabel,
        categoryGroup: normalizedCategory,

        brand: selectedBrandData.name,
        brandId: selectedBrandData.id,
      },
    } as any);
  };

  // --------------------------------------------------
  // SCREEN UI
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>

        {/* ------------------------------------------ */}
        {/* HEADER */}
        {/* ------------------------------------------ */}

        <View style={styles.header}>
          <View style={styles.headerTop}>

            {/* LEFT BACK ARROW */}
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => {
                router.replace({
                  pathname: "/Users/vehicle_registration/category",
                  params: {
                    ...params,
                  },
                });
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color={COLORS.text || "#111827"}
              />
            </TouchableOpacity>
            {/* CENTER TITLE */}
            <Text style={styles.headerTitle}>
              Select Brand
            </Text>

            {/* RIGHT SPACER FOR CENTER ALIGNMENT */}
            <View style={styles.headerButton}>
              <Ionicons
                name="car-outline"
                size={21}
                color={COLORS.primaryDark}
              />
            </View>

          </View>
        </View>

        {/* ------------------------------------------ */}
        {/* MAIN CONTENT */}
        {/* ------------------------------------------ */}

        <ScrollView
          style={styles.content}
          contentContainerStyle={{ paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* PROGRESS STEPPER */}
          <VehicleRegistrationStepper currentStep={2} />

          {/* HEADING */}
          <Text style={styles.heading}>
            Choose manufacturer
          </Text>

          <Text style={styles.subtitle}>
            Select your {categoryLabel} vehicle brand.
          </Text>

          {/* SEARCH BAR */}
          <View style={styles.searchBox}>
            <Ionicons
              name="search"
              size={21}
              color={COLORS.muted}
              style={{ marginRight: 10 }}
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search manufacturer..."
              placeholderTextColor={COLORS.muted}
              style={styles.searchInput}
              returnKeyType="search"
              autoCapitalize="none"
            />

            {!!search && (
              <TouchableOpacity
                onPress={() => setSearch("")}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={COLORS.muted}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* BRAND GRID */}
          <View style={styles.brandGrid}>
            {filteredBrands.map((brand) => {
              const selected =
                selectedBrand === brand.id;

              return (
                <TouchableOpacity
                  key={brand.id}
                  activeOpacity={0.85}
                  onPress={() => setSelectedBrand(brand.id)}
                  style={[
                    styles.brandCard,
                    selected && styles.brandCardSelected,
                  ]}
                >

                  {/* SELECTED CHECKMARK */}
                  {selected && (
                    <View style={styles.check}>
                      <Ionicons
                        name="checkmark"
                        size={15}
                        color={COLORS.white}
                      />
                    </View>
                  )}

                  {/* BRAND LOGO */}
                  <View
                    style={[
                      styles.logoContainer,
                      selected && styles.selectedLogoContainer,
                    ]}
                  >
                    {brand.logo ? (
                      <Image
                        source={brand.logo}
                        style={styles.brandLogo}
                        resizeMode="contain"
                      />
                    ) : (
                      <View style={styles.logoFallback}>
                        <Text style={styles.brandMark}>
                          {brand.mark}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* BRAND NAME */}
                  <Text
                    style={[
                      styles.brandName,
                      selected && styles.selectedBrandName,
                    ]}
                    numberOfLines={1}
                  >
                    {brand.name}
                  </Text>

                </TouchableOpacity>
              );
            })}
          </View>

          {/* EMPTY SEARCH RESULT */}
          {filteredBrands.length === 0 && (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="search-outline"
                size={36}
                color={COLORS.muted}
              />

              <Text style={styles.emptyText}>
                No manufacturers found.
              </Text>

              <Text style={styles.emptySubtitle}>
                Try searching with another name.
              </Text>
            </View>
          )}

        </ScrollView>

        {/* ------------------------------------------ */}
        {/* BOTTOM CONTINUE BUTTON */}
        {/* ------------------------------------------ */}

        <View style={styles.footer}>
          <TouchableOpacity
            onPress={continueToModels}
            disabled={!selectedBrand}
            activeOpacity={0.85}
            style={[
              styles.continueButton,
              !selectedBrand && { opacity: 0.5 },
            ]}
          >
            <Text style={styles.continueText}>
              Continue
            </Text>

            <Ionicons
              name="arrow-forward"
              size={20}
              color={COLORS.white}
              style={styles.continueArrow}
            />
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}
