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
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import * as DocumentPicker from "expo-document-picker";

const GREEN = "#00F58A";
const TEAL = "#00C6B7";
const DARK = "#071311";
const DARK_GREEN = "#061E19";
const CARD = "#0C2420";
const WHITE = "#FFFFFF";
const MUTED = "#A0B8AE";
const BORDER = "rgba(0,245,138,0.35)";

export default function SupplierStationDetails() {
  const params = useLocalSearchParams();

  const [stationName, setStationName] = useState("");
  const [stationAddress, setStationAddress] = useState("");
  const [city, setCity] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [stationType, setStationType] = useState("");

  const [licenseDocument, setLicenseDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);

  const [chargerCount, setChargerCount] = useState("");
  const [chargerType, setChargerType] = useState("");
  const [chargerCapacity, setChargerCapacity] = useState("");
  const [operatingHours, setOperatingHours] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [stationPhone, setStationPhone] = useState("");

  // VALIDATION ERROR STATE
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showAllErrors, setShowAllErrors] = useState(false);

  // BACK TO SUPPLIER REGISTRATION PAGE
  const handleBack = () => {
    router.replace({
      pathname: "/registration",
      params: {
        ...params,
        accountType: "Supplier",
      },
    } as any);
  };

  // CLEAR ERROR WHEN FIELD IS UPDATED
  const clearError = (field: string) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;

      const updated = { ...previous };
      delete updated[field];
      return updated;
    });
  };

  // REUSABLE INPUT WITH INLINE VALIDATION
  const renderInput = (
    label: string,
    value: string,
    setter: (value: string) => void,
    placeholder: string,
    keyboardType: any = "default",
    multiline = false,
    errorKey = ""
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          multiline && styles.multilineInput,
          errors[errorKey] && styles.inputError,
        ]}
        value={value}
        onChangeText={(text) => {
          setter(text);
          clearError(errorKey);
        }}
        placeholder={placeholder}
        placeholderTextColor="#789087"
        keyboardType={keyboardType}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
      />

      {!!errors[errorKey] && (
        <Text style={styles.fieldErrorText}>{errors[errorKey]}</Text>
      )}
    </View>
  );

  // REUSABLE OPTION BUTTONS WITH INLINE VALIDATION
  const renderOptions = (
    label: string,
    options: string[],
    selected: string,
    setter: (value: string) => void,
    errorKey: string
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.optionRow}>
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.optionButton,
              errors[errorKey] && styles.optionError,
              selected === option && styles.selectedOption,
            ]}
            onPress={() => {
              setter(option);
              clearError(errorKey);
            }}
          >
            <Text
              style={[
                styles.optionText,
                selected === option && styles.selectedOptionText,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {!!errors[errorKey] && (
        <Text style={styles.fieldErrorText}>{errors[errorKey]}</Text>
      )}
    </View>
  );

  // SELECT STATION LICENSE DOCUMENT
  const handleLicenseUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets.length > 0) {
        setLicenseDocument(result.assets[0]);
        clearError("licenseDocument");
      }
    } catch (error) {
      Alert.alert(
        "Upload Error",
        "Unable to select the license document."
      );
    }
  };

  // FORMAT FILE SIZE
  const formatFileSize = (size?: number | null) => {
    if (size == null) return "Size unavailable";

    if (size < 1024) {
      return `${size} Bytes`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  // VALIDATE ALL FIELDS
  const handleContinue = () => {
    setShowAllErrors(true);

    const newErrors: Record<string, string> = {};

    // STATION INFORMATION
    if (!stationName.trim()) {
      newErrors.stationName = "Please enter station name.";
    }

    if (!stationAddress.trim()) {
      newErrors.stationAddress = "Please enter station address.";
    }

    if (!city.trim()) {
      newErrors.city = "Please enter city.";
    }

    if (!pinCode.trim()) {
      newErrors.pinCode = "Please enter PIN code.";
    } else if (!/^\d{6}$/.test(pinCode.trim())) {
      newErrors.pinCode = "Enter a valid 6-digit PIN code.";
    }

    if (!stationType) {
      newErrors.stationType = "Please select station type.";
    }

    if (!licenseDocument) {
      newErrors.licenseDocument = "Please upload station license document.";
    }

    // CHARGER INFORMATION
    if (!chargerCount.trim()) {
      newErrors.chargerCount = "Please enter number of chargers.";
    } else if (
      !/^\d+$/.test(chargerCount.trim()) ||
      Number(chargerCount) < 1
    ) {
      newErrors.chargerCount = "Enter a valid number of chargers.";
    }

    if (!chargerType) {
      newErrors.chargerType = "Please select charger type.";
    }

    if (!chargerCapacity.trim()) {
      newErrors.chargerCapacity = "Please enter charger capacity.";
    } else if (
      !/^\d+(\.\d+)?$/.test(chargerCapacity.trim()) ||
      Number(chargerCapacity) <= 0
    ) {
      newErrors.chargerCapacity = "Enter a valid charger capacity.";
    }

    // CONTACT INFORMATION
    if (!contactPerson.trim()) {
      newErrors.contactPerson = "Please enter contact person name.";
    }

    if (!stationPhone.trim()) {
      newErrors.stationPhone = "Please enter contact number.";
    } else if (!/^\d{10}$/.test(stationPhone.trim())) {
      newErrors.stationPhone = "Enter a valid 10-digit mobile number.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    // NAVIGATE TO BANK DETAILS PAGE
    router.push({
      pathname: "/supplier-bankdetails" as any,
      params: {
        ...params,

        stationName: stationName.trim(),
        stationAddress: stationAddress.trim(),
        stationCity: city.trim(),
        stationPinCode: pinCode.trim(),
        stationType,

        stationLicenseName: licenseDocument!.name,
        stationLicenseUri: licenseDocument!.uri,
        stationLicenseSize: String(licenseDocument!.size ?? ""),
        stationLicenseMimeType: licenseDocument!.mimeType ?? "",

        chargerCount: chargerCount.trim(),
        chargerType,
        chargerCapacity: chargerCapacity.trim(),
        operatingHours: operatingHours.trim(),
        contactPerson: contactPerson.trim(),
        stationPhone: stationPhone.trim(),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* HEADER */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
              activeOpacity={0.7}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.brand}>EVCONNECT</Text>

            <Text style={styles.title}>Station Registration</Text>

            <Text style={styles.subtitle}>
              Add your EV charging station details to complete your supplier
              registration.
            </Text>
          </View>

          {/* PROGRESS */}
          <View style={styles.progressContainer}>
            <View style={styles.progressRow}>
              <View style={styles.progressCompleted} />
              <View style={styles.progressActive} />
              <View style={styles.progressInactive} />
            </View>

            <Text style={styles.progressText}>
              STEP 2 OF 3 · STATION DETAILS
            </Text>
          </View>

          {/* STATION INFORMATION */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Station Information</Text>

            {renderInput(
              "Charging Station Name *",
              stationName,
              setStationName,
              "Enter station name",
              "default",
              false,
              "stationName"
            )}

            {renderInput(
              "Station Address *",
              stationAddress,
              setStationAddress,
              "Street, area, landmark",
              "default",
              true,
              "stationAddress"
            )}

            {renderInput(
              "City *",
              city,
              setCity,
              "Enter city",
              "default",
              false,
              "city"
            )}

            {/* PIN CODE - ONLY 6 DIGITS */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>PIN Code *</Text>

              <TextInput
                style={[
                  styles.input,
                  errors.pinCode && styles.inputError,
                ]}
                value={pinCode}
                onChangeText={(text) => {
                  const onlySixDigits = text
                    .replace(/[^0-9]/g, "")
                    .slice(0, 6);

                  setPinCode(onlySixDigits);
                  clearError("pinCode");
                }}
                placeholder="6-digit PIN code"
                placeholderTextColor="#789087"
                keyboardType="number-pad"
                maxLength={6}
              />

              {!!errors.pinCode && (
                <Text style={styles.fieldErrorText}>
                  {errors.pinCode}
                </Text>
              )}
            </View>

            {renderOptions(
              "Station Type *",
              ["Public", "Private"],
              stationType,
              setStationType,
              "stationType"
            )}

            {/* STATION LICENSE DOCUMENT */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                Station License Document *
              </Text>

              <TouchableOpacity
                style={[
                  styles.uploadBox,
                  errors.licenseDocument && styles.inputError,
                ]}
                activeOpacity={0.8}
                onPress={handleLicenseUpload}
              >
                <View style={styles.uploadIconCircle}>
                  <Text style={styles.uploadIcon}>📄</Text>
                </View>

                <Text style={styles.uploadTitle}>
                  {licenseDocument
                    ? "Change License Document"
                    : "Upload License Document"}
                </Text>

                <Text style={styles.uploadSubtitle}>
                  Select image or PDF file
                </Text>

                <View style={styles.uploadBottomRow}>
                  <Text style={styles.uploadHint}>JPG, PNG or PDF</Text>

                  {licenseDocument && (
                    <Text style={styles.uploadFileSize}>
                      {formatFileSize(licenseDocument.size)}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>

              {!!errors.licenseDocument && (
                <Text style={styles.fieldErrorText}>
                  {errors.licenseDocument}
                </Text>
              )}

              {licenseDocument && (
                <View style={styles.fileInfoBox}>
                  <View style={styles.fileIconBox}>
                    <Text style={styles.fileIcon}>📎</Text>
                  </View>

                  <View style={styles.fileDetails}>
                    <Text style={styles.fileName} numberOfLines={2}>
                      {licenseDocument.name}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => {
                      setLicenseDocument(null);

                      if (showAllErrors) {
                        setErrors((previous) => ({
                          ...previous,
                          licenseDocument:
                            "Please upload station license document.",
                        }));
                      }
                    }}
                    style={styles.removeButton}
                  >
                    <Text style={styles.removeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* CHARGER INFORMATION */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Charger Information</Text>

            {renderInput(
              "Number of Chargers *",
              chargerCount,
              setChargerCount,
              "Enter charger count",
              "numeric",
              false,
              "chargerCount"
            )}

            {renderOptions(
              "Charger Type *",
              ["AC", "DC", "Both"],
              chargerType,
              setChargerType,
              "chargerType"
            )}

            {renderInput(
              "Charger Capacity (kW) *",
              chargerCapacity,
              setChargerCapacity,
              "Example: 7.4, 30, 60, 120",
              "decimal-pad",
              false,
              "chargerCapacity"
            )}

            {renderInput(
              "Operating Hours",
              operatingHours,
              setOperatingHours,
              "Example: 24 Hours or 6 AM - 11 PM"
            )}
          </View>

          {/* CONTACT INFORMATION */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Station Contact Details</Text>

            {renderInput(
              "Contact Person *",
              contactPerson,
              setContactPerson,
              "Station manager / owner name",
              "default",
              false,
              "contactPerson"
            )}

            {/* STATION CONTACT NUMBER - ONLY 10 DIGITS */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                Station Contact Number *
              </Text>

              <TextInput
                style={[
                  styles.input,
                  errors.stationPhone && styles.inputError,
                ]}
                value={stationPhone}
                onChangeText={(text) => {
                  const onlyTenDigits = text
                    .replace(/[^0-9]/g, "")
                    .slice(0, 10);

                  setStationPhone(onlyTenDigits);
                  clearError("stationPhone");
                }}
                placeholder="10-digit mobile number"
                placeholderTextColor="#789087"
                keyboardType="number-pad"
                maxLength={10}
              />

              {!!errors.stationPhone && (
                <Text style={styles.fieldErrorText}>
                  {errors.stationPhone}
                </Text>
              )}
            </View>
          </View>

          {/* CONTINUE BUTTON */}
          <TouchableOpacity
            style={styles.continueButton}
            activeOpacity={0.8}
            onPress={handleContinue}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            EVCONNECT · SUPPLIER REGISTRATION
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DARK,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    marginTop: 10,
    marginBottom: 25,
  },

  // BACK ARROW BUTTON STYLES
  backButton: {
    alignSelf: "flex-start",
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: DARK_GREEN,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  backButtonText: {
    color: GREEN,
    fontSize: 26,
    fontWeight: "800",
  },

  brand: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 3,
    marginBottom: 15,
  },

  title: {
    color: WHITE,
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 10,
  },

  subtitle: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 22,
  },

  progressContainer: {
    marginBottom: 25,
  },

  progressRow: {
    flexDirection: "row",
    gap: 6,
    height: 5,
    marginBottom: 10,
  },

  progressCompleted: {
    flex: 1,
    backgroundColor: GREEN,
    borderRadius: 10,
  },

  progressActive: {
    flex: 1,
    backgroundColor: TEAL,
    borderRadius: 10,
  },

  progressInactive: {
    flex: 1,
    backgroundColor: "#1B352D",
    borderRadius: 10,
  },

  progressText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },

  card: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },

  sectionTitle: {
    color: GREEN,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 20,
  },

  inputContainer: {
    marginBottom: 18,
  },

  label: {
    color: WHITE,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 9,
  },

  input: {
    backgroundColor: DARK_GREEN,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 14,
    color: WHITE,
    fontSize: 14,
  },

  inputError: {
    borderColor: "#FF5555",
    borderWidth: 1.5,
  },

  fieldErrorText: {
    color: "#FF6666",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 4,
    marginLeft: 4,
  },

  multilineInput: {
    height: 90,
    paddingTop: 14,
  },

  optionRow: {
    flexDirection: "row",
    gap: 10,
  },

  optionButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: DARK_GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  optionError: {
    borderColor: "#FF5555",
    borderWidth: 1.5,
  },

  selectedOption: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },

  optionText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "700",
  },

  selectedOptionText: {
    color: DARK,
  },

  uploadBox: {
    backgroundColor: DARK_GREEN,
    borderWidth: 1,
    borderColor: BORDER,
    borderStyle: "dashed",
    borderRadius: 12,
    minHeight: 115,
    paddingVertical: 13,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  uploadIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,245,138,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },

  uploadIcon: {
    fontSize: 17,
  },

  uploadTitle: {
    color: GREEN,
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },

  uploadSubtitle: {
    color: WHITE,
    fontSize: 11,
    marginTop: 4,
  },

  uploadBottomRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginTop: 7,
  },

  uploadHint: {
    color: MUTED,
    fontSize: 10,
  },

  uploadFileSize: {
    color: GREEN,
    fontSize: 10,
    fontWeight: "800",
  },

  fileInfoBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,245,138,0.08)",
    borderWidth: 1,
    borderColor: "rgba(0,245,138,0.25)",
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
  },

  fileIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: "rgba(0,245,138,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  fileIcon: {
    fontSize: 16,
  },

  fileDetails: {
    flex: 1,
  },

  fileName: {
    color: WHITE,
    fontSize: 12,
    fontWeight: "700",
  },

  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,80,80,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  removeButtonText: {
    color: "#FF7777",
    fontSize: 15,
    fontWeight: "800",
  },

  continueButton: {
    height: 55,
    backgroundColor: GREEN,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },

  continueButtonText: {
    color: DARK,
    fontSize: 16,
    fontWeight: "900",
  },

  footerText: {
    color: MUTED,
    fontSize: 11,
    textAlign: "center",
    marginTop: 25,
    letterSpacing: 1,
  },
});