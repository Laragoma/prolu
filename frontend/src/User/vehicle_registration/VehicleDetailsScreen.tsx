import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Modal,
  StatusBar,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import styles, { COLORS } from "./VehicleDetailsScreen.styles";

// ========================================
// HELPER FUNCTIONS
// ========================================

const getParam = (value?: string | string[]) => {
  if (Array.isArray(value)) {
    return value[0] || "";
  }

  return value || "";
};

const isEmail = (value: string) => value.includes("@");

// ========================================
// REGISTRATION PROGRESS
// ========================================

function RegistrationProgress() {
  const steps = ["Category", "Brand", "Model", "Details"];

  return (
    <View style={styles.progressContainer}>
      <Text style={styles.progressLabel}>
        VEHICLE REGISTRATION · 04 / 04
      </Text>

      <View style={styles.progressRow}>
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const completed = stepNumber < 4;
          const active = stepNumber === 4;

          return (
            <React.Fragment key={step}>
              <View style={styles.progressStep}>
                <View
                  style={[
                    styles.progressCircle,
                    completed || active
                      ? styles.progressCircleActive
                      : styles.progressCircleInactive,
                  ]}
                >
                  {completed ? (
                    <Ionicons
                      name="checkmark"
                      size={21}
                      color={COLORS.white}
                    />
                  ) : (
                    <Text
                      style={[
                        styles.progressNumber,
                        active && styles.progressNumberActive,
                      ]}
                    >
                      {stepNumber}
                    </Text>
                  )}
                </View>

                <Text
                  style={[
                    styles.progressStepLabel,
                    (completed || active) &&
                      styles.progressStepLabelActive,
                  ]}
                >
                  {step}
                </Text>
              </View>

              {index !== steps.length - 1 && (
                <View
                  style={[
                    styles.progressLine,
                    stepNumber < 4 && styles.progressLineActive,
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

export default function VehicleDetailsScreen() {
  const params = useLocalSearchParams<{
    category?: string | string[];
    brand?: string | string[];
    model?: string | string[];

    accountType?: string | string[];
    mobile?: string | string[];
    email?: string | string[];
    contact?: string | string[];
    contactType?: string | string[];
    phoneNumber?: string | string[];

    name?: string | string[];
    dateOfBirth?: string | string[];
    gender?: string | string[];
    profilePhoto?: string | string[];
    verificationToken?: string | string[];
    verified?: string | string[];

    address?: string | string[];
    currentAddress?: string | string[];
    city?: string | string[];
    pinCode?: string | string[];
    acceptedTerms?: string | string[];

    vehicleType?: string | string[];
    connectorType?: string | string[];
    chargingPreference?: string | string[];
    licenseNumber?: string | string[];
  }>();

  // ========================================
  // VEHICLE INFORMATION
  // ========================================

  const category = getParam(params.category) || "4-Wheelers";
  const brand = getParam(params.brand);
  const model = getParam(params.model);

  // ========================================
  // CONTACT INFORMATION
  // ========================================

  const incomingMobile =
    getParam(params.mobile).trim() ||
    getParam(params.phoneNumber).trim();

  const incomingEmail = getParam(params.email).trim();
  const incomingContact = getParam(params.contact).trim();

  const incomingContactType = getParam(params.contactType)
    .trim()
    .toLowerCase();

  const registeredMobile =
    incomingMobile ||
    (incomingContact &&
    !isEmail(incomingContact) &&
    incomingContactType !== "email"
      ? incomingContact
      : "");

  const registeredEmail =
    incomingEmail ||
    (isEmail(incomingContact) ? incomingContact : "");

  const contactType =
    incomingContactType ||
    (registeredMobile ? "mobile" : "email");

  // ========================================
  // FORM STATES
  // ========================================

  const [registrationNumber, setRegistrationNumber] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");

  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [savedRegistration, setSavedRegistration] = useState("");

  // ========================================
  // REGISTRATION NUMBER VALIDATION
  // ========================================

  const validateRegistrationNumber = (value: string) => {
    const cleaned = value.toUpperCase().replace(/\s/g, "");

    // Example: AP09AB1234
    const pattern = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/;

    return pattern.test(cleaned);
  };

  // ========================================
  // ADD VEHICLE TO GARAGE
  // ========================================

  const handleAddToGarage = () => {
    const cleanedRegistration = registrationNumber
      .toUpperCase()
      .replace(/\s/g, "")
      .trim();

    if (!cleanedRegistration) {
      setError("Please enter your vehicle registration number.");
      return;
    }

    if (!validateRegistrationNumber(cleanedRegistration)) {
      setError(
        "Please enter a valid registration number. Example: AP09AB1234"
      );
      return;
    }

    if (!brand || !model) {
      setError(
        "Vehicle brand and model information is missing. Please go back and select them."
      );
      return;
    }

    setError("");
    setSavedRegistration(cleanedRegistration);
    setSuccessModalVisible(true);
  };

  // ========================================
  // CONTINUE TO CREATE PASSWORD
  // ========================================

  const goToCreatePassword = () => {
    setSuccessModalVisible(false);

    router.replace({
      pathname: "/create-password",
      params: {
        ...params,

        // ACCOUNT INFORMATION
        accountType: getParam(params.accountType) || "EV User",

        // CONTACT INFORMATION
        mobile: registeredMobile,
        phoneNumber: registeredMobile,
        email: registeredEmail,
        contact: registeredMobile || registeredEmail,
        contactType,

        // PERSONAL INFORMATION
        name: getParam(params.name),
        dateOfBirth: getParam(params.dateOfBirth),
        gender: getParam(params.gender),
        profilePhoto: getParam(params.profilePhoto),

        // VERIFICATION INFORMATION
        verificationToken: getParam(params.verificationToken),
        verified: getParam(params.verified),
        acceptedTerms: getParam(params.acceptedTerms) || "true",

        // ADDRESS INFORMATION
        address: getParam(params.address),
        currentAddress: getParam(params.currentAddress),
        city: getParam(params.city),
        pinCode: getParam(params.pinCode),

        // VEHICLE INFORMATION
        category,
        brand,
        model,
        vehicleCategory: category,
        vehicleBrand: brand,
        selectedVehicleModel: model,
        vehicleRegistrationNumber: savedRegistration,
        vehicleNickname: nickname.trim(),

        // EXISTING VEHICLE PREFERENCES
        vehicleType: getParam(params.vehicleType),
        connectorType: getParam(params.connectorType),
        chargingPreference: getParam(params.chargingPreference),
        licenseNumber: getParam(params.licenseNumber),
      },
    } as any);
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.green}
      />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.screen}>
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <TouchableOpacity
  style={styles.headerButton}
  onPress={() => {
    router.replace({
      pathname: "/Users/vehicle_registration/model",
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
                Vehicle Details
              </Text>

              <View style={styles.headerButton}>
                <Ionicons
                  name="car-outline"
                  size={25}
                  color={COLORS.white}
                />
              </View>
            </View>

            <View style={styles.wave} />
          </View>

          {/* MAIN CONTENT */}
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <RegistrationProgress />

            {/* HEADING */}
            <Text style={styles.heading}>
              Complete your vehicle details
            </Text>

            <Text style={styles.subtitle}>
              Add your registration number to add your vehicle to your garage.
            </Text>

            {/* REGISTRATION NUMBER */}
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>
                Vehicle Registration Number
                <Text style={styles.requiredMark}> *</Text>
              </Text>

              <View
                style={[
                  styles.inputBox,
                  error ? styles.inputError : null,
                ]}
              >
                <Ionicons
                  name="card-outline"
                  size={21}
                  color={COLORS.muted}
                />

                <TextInput
                  value={registrationNumber}
                  onChangeText={(value) => {
                    setRegistrationNumber(
                      value.toUpperCase().replace(/\s/g, "")
                    );
                    setError("");
                  }}
                  placeholder="e.g. AP09AB1234"
                  placeholderTextColor="#89938D"
                  style={styles.textInput}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={13}
                />
              </View>

              {error ? (
                <Text style={styles.errorText}>
                  {error}
                </Text>
              ) : (
                <Text style={styles.helperText}>
                  Enter your vehicle's registered number.
                </Text>
              )}
            </View>

            {/* VEHICLE NICKNAME */}
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>
                Vehicle Nickname
                <Text style={styles.optionalText}>
                  {" "} (Optional)
                </Text>
              </Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name="pricetag-outline"
                  size={21}
                  color={COLORS.muted}
                />

                <TextInput
                  value={nickname}
                  onChangeText={setNickname}
                  placeholder="e.g. My Car, Office Bike"
                  placeholderTextColor="#89938D"
                  style={styles.textInput}
                  autoCapitalize="words"
                  maxLength={30}
                />
              </View>

              <Text style={styles.helperText}>
                Give your vehicle a name to identify it easily.
              </Text>
            </View>
          </ScrollView>

          {/* FOOTER */}
          <View style={styles.footer}>
            <TouchableOpacity
              onPress={handleAddToGarage}
              activeOpacity={0.85}
              style={styles.continueButton}
            >
              <Text style={styles.continueText}>
                Add to My Vehicles
              </Text>

              <Ionicons
                name="arrow-forward"
                size={21}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* SUCCESS POPUP */}
      <Modal
        visible={successModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSuccessModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successModal}>
            <View style={styles.successIconBox}>
              <Ionicons
                name="checkmark-circle"
                size={58}
                color="#16C75A"
              />
            </View>

            <Text style={styles.successTitle}>
              Vehicle Added Successfully!
            </Text>

            <Text style={styles.successDescription}>
              Your vehicle has been successfully added to My Vehicles.
            </Text>

            <View style={styles.registrationSummary}>
              <Text style={styles.registrationSummaryLabel}>
                VEHICLE REGISTRATION NUMBER
              </Text>

              <Text style={styles.registrationSummaryValue}>
                {savedRegistration}
              </Text>
            </View>

            <TouchableOpacity
              onPress={goToCreatePassword}
              activeOpacity={0.85}
              style={styles.successButton}
            >
              <Text style={styles.successButtonText}>
                OK
              </Text>

              <Ionicons
                name="arrow-forward"
                size={20}
                color={COLORS.white}
                style={styles.successButtonIcon}
              />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}