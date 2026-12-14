import React, { useState, useEffect } from "react";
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
  Image,
  Modal,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";

import { ArrowLeft, CalendarDays } from "lucide-react-native";

const GREEN = "#00F58A";
const DARK = "#071311";
const CARD = "#0C2420";
const WHITE = "#FFFFFF";
const MUTED = "#A0B8AE";
const BORDER = "rgba(0,245,138,0.35)";
const ERROR = "#FF4D4D";

export default function UserRegistrationScreen() {
  const params = useLocalSearchParams();

  // FETCH VERIFIED MOBILE AND EMAIL
  const getParam = (value: string | string[] | undefined) => {
    if (Array.isArray(value)) {
      return value[0] || "";
    }

    return String(value || "");
  };

  const incomingContact = getParam(params.contact).trim();
  const incomingContactType = getParam(params.contactType).toLowerCase();

  const verifiedMobile =
    getParam(params.mobile).trim() ||
    getParam(params.phoneNumber).trim() ||
    (incomingContactType !== "email" && !incomingContact.includes("@")
      ? incomingContact
      : "");

  const verifiedEmail =
    getParam(params.email).trim() ||
    (incomingContact.includes("@") ? incomingContact : "");

  const verificationToken = getParam(params.verificationToken);
  const verified = getParam(params.verified);

  const [mobile, setMobile] = useState(verifiedMobile);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(verifiedEmail);
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");

  // UPDATE FETCHED CONTACT DETAILS
  useEffect(() => {
    if (verifiedMobile) {
      setMobile(verifiedMobile);
    }

    if (verifiedEmail) {
      setEmail(verifiedEmail);
    }
  }, [verifiedMobile, verifiedEmail]);

  const [city, setCity] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [address, setAddress] = useState("");
  const [currentAddress, setCurrentAddress] = useState("");

  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [dropdownType, setDropdownType] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerDate, setDatePickerDate] = useState(
    new Date(2000, 0, 1)
  );

  const options: Record<string, string[]> = {
    gender: ["Male", "Female", "Other", "Prefer not to say"],
  };

  const clearError = (field: string) => {
    setErrors((previous) => ({
      ...previous,
      [field]: false,
    }));
  };

  const isValidDate = (value: string) => {
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (!match) return false;

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    const date = new Date(year, month - 1, day);

    return (
      date.getDate() === day &&
      date.getMonth() === month - 1 &&
      date.getFullYear() === year &&
      date <= new Date()
    );
  };

  const formatDate = (date: Date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const toISODate = (value: string) => {
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    return match
      ? `${match[3]}-${match[2]}-${match[1]}`
      : "";
  };

  const handleWebDateChange = (event: any) => {
    const [year, month, day] = String(event.target.value).split("-");

    setDateOfBirth(day ? `${day}/${month}/${year}` : "");
    clearError("dateOfBirth");
  };

  const openDatePicker = () => {
    if (dateOfBirth) {
      const [day, month, year] = dateOfBirth.split("/").map(Number);
      const existingDate = new Date(year, month - 1, day);

      if (
        !isNaN(existingDate.getTime()) &&
        existingDate.getDate() === day &&
        existingDate.getMonth() === month - 1 &&
        existingDate.getFullYear() === year &&
        existingDate <= new Date()
      ) {
        setDatePickerDate(existingDate);
      }
    }

    setShowDatePicker(true);
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }

    if (event.type === "set" && selectedDate) {
      setDatePickerDate(selectedDate);
      setDateOfBirth(formatDate(selectedDate));
      clearError("dateOfBirth");
    }
  };

  const pickProfilePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        setProfilePhoto(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Error", "Unable to select profile photo.");
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {};

    if (name.trim().length < 3) {
      newErrors.name = true;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = true;
    }

    if (!isValidDate(dateOfBirth.trim())) {
      newErrors.dateOfBirth = true;
    }

    if (!gender) {
      newErrors.gender = true;
    }

    if (!address.trim()) {
      newErrors.address = true;
    }

    if (!currentAddress.trim()) {
      newErrors.currentAddress = true;
    }

    if (!city.trim()) {
      newErrors.city = true;
    }

    if (!/^\d{6}$/.test(pinCode)) {
      newErrors.pinCode = true;
    }

    if (!acceptedTerms) {
      newErrors.terms = true;
    }

    if (!/^(\+91)?[6-9]\d{9}$/.test(mobile.trim())) {
      newErrors.mobile = true;
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // NAVIGATE TO VEHICLE CATEGORY AFTER SUCCESSFUL VALIDATION
  const handleContinue = () => {
    if (!validateForm()) {
      Alert.alert(
        "Incomplete Details",
        "Please check the highlighted fields."
      );
      return;
    }

    const finalMobile = mobile.trim();
    const finalEmail = email.trim();

    router.push({
      pathname: "/Users/vehicle_registration/category" as any,
      params: {
        accountType: "EV User",
        verificationToken,
        verified,
        mobile: finalMobile,
        acceptedTerms: "true",
        email: finalEmail,
        contact: finalMobile || finalEmail,
        contactType: finalMobile ? "mobile" : "email",
        name: name.trim(),
        dateOfBirth: dateOfBirth.trim(),
        gender,
        profilePhoto: profilePhoto || "",
        address: address.trim(),
        currentAddress: currentAddress.trim(),
        city: city.trim(),
        pinCode: pinCode.trim(),
      },
    } as any);
  };

  const renderInput = (
    label: string,
    value: string,
    setter: (value: string) => void,
    placeholder: string,
    errorKey: string,
    keyboardType: any = "default"
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          errors[errorKey] && styles.inputError,
        ]}
        value={value}
        onChangeText={(text) => {
          if (errorKey === "pinCode") {
            setter(text.replace(/[^0-9]/g, "").slice(0, 6));
          } else {
            setter(text);
          }

          clearError(errorKey);
        }}
        placeholder={placeholder}
        placeholderTextColor="#78938A"
        keyboardType={keyboardType}
        maxLength={errorKey === "pinCode" ? 6 : undefined}
        autoCapitalize="none"
        selectionColor={GREEN}
      />

      {errorKey === "pinCode" && (
        <Text style={styles.helperText}>
          Enter exactly 6 digits.
        </Text>
      )}
    </View>
  );

  const renderDropdown = (
    label: string,
    value: string,
    field: string,
    placeholder: string
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        style={[
          styles.dropdown,
          errors[field] && styles.inputError,
        ]}
        onPress={() =>
          setDropdownType((previous) =>
            previous === field ? "" : field
          )
        }
      >
        <Text
          style={[
            styles.dropdownText,
            !value && styles.placeholderText,
          ]}
        >
          {value || placeholder}
        </Text>

        <Text style={styles.arrow}>
          {dropdownType === field ? "⌃" : "⌄"}
        </Text>
      </TouchableOpacity>

      {dropdownType === field && (
        <View style={styles.dropdownOptions}>
          {options[field].map((item) => (
            <TouchableOpacity
              key={item}
              style={styles.dropdownOption}
              onPress={() => {
                if (field === "gender") {
                  setGender(item);
                }

                clearError(field);
                setDropdownType("");
              }}
            >
              <Text style={styles.dropdownOptionText}>
                {item}
              </Text>

              {value === item && (
                <Text style={styles.selectedTick}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <View style={styles.headingRow}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => router.back()}
                  activeOpacity={0.7}
                >
                  <ArrowLeft size={21} color={WHITE} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                  Create Your Profile
                </Text>
              </View>

              <Text style={styles.headerSubtitle}>
                Complete your EV User registration
              </Text>
            </View>

            <TouchableOpacity
              style={styles.profileUpload}
              onPress={pickProfilePhoto}
            >
              {profilePhoto ? (
                <Image
                  source={{ uri: profilePhoto }}
                  style={styles.profileImage}
                />
              ) : (
                <Text style={styles.profileIcon}>👤</Text>
              )}

              <View style={styles.plusButton}>
                <Text style={styles.plusText}>+</Text>
              </View>
            </TouchableOpacity>
          </View>

          {profilePhoto && (
            <TouchableOpacity
              style={styles.removePhoto}
              onPress={() => setProfilePhoto(null)}
            >
              <Text style={styles.removeText}>
                Remove profile photo
              </Text>
            </TouchableOpacity>
          )}

          <View style={styles.card}>
            <View style={styles.accountBadge}>
              <Text style={styles.accountBadgeText}>
                EV USER
              </Text>
            </View>

            {/* PERSONAL INFORMATION */}
            <Text style={styles.sectionTitle}>
              Personal Information
            </Text>

            {renderInput(
              "Full Name *",
              name,
              setName,
              "Enter your full name",
              "name"
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {verifiedMobile
                  ? "Verified Mobile Number"
                  : "Mobile Number *"}
              </Text>

              <TextInput
                style={[
                  styles.input,
                  !!verifiedMobile && styles.disabledInput,
                  errors.mobile && styles.inputError,
                ]}
                value={mobile}
                onChangeText={(text) => {
                  setMobile(text);
                  setErrors((previous) => ({
                    ...previous,
                    mobile: false,
                  }));
                }}
                editable={!verifiedMobile}
                keyboardType="phone-pad"
                maxLength={13}
                placeholder="10-digit mobile number"
                placeholderTextColor="#78938A"
              />

              {!!verifiedMobile && (
                <Text style={styles.helperText}>
                  Your mobile number has been verified.
                </Text>
              )}
            </View>

            {verifiedEmail ? (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  Verified Email Address
                </Text>

                <TextInput
                  style={[styles.input, styles.disabledInput]}
                  value={email}
                  editable={false}
                />
              </View>
            ) : (
              renderInput(
                "Email Address *",
                email,
                setEmail,
                "Enter your email address",
                "email",
                "email-address"
              )
            )}

            {/* DATE OF BIRTH */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Date of Birth *
              </Text>

              <View
                style={[
                  styles.dobContainer,
                  errors.dateOfBirth && styles.inputError,
                ]}
              >
                {Platform.OS === "web" ? (
                  React.createElement("input" as any, {
                    type: "date",
                    value: toISODate(dateOfBirth),
                    max: toISODate(formatDate(new Date())),
                    onChange: handleWebDateChange,
                    "aria-label": "Select your date of birth",
                    style: {
                      flex: 1,
                      width: "100%",
                      minWidth: 0,
                      height: 48,
                      padding: "0 4px",
                      border: "none",
                      outline: "none",
                      backgroundColor: "transparent",
                      color: "#FFFFFF",
                      colorScheme: "dark",
                      fontSize: 14,
                      fontFamily: "inherit",
                      cursor: "pointer",
                      boxSizing: "border-box",
                    },
                  })
                ) : (
                  <>
                    <TextInput
                      style={styles.dobInput}
                      value={dateOfBirth}
                      editable={false}
                      placeholder="Select your date of birth"
                      placeholderTextColor="#78938A"
                    />

                    <TouchableOpacity
                      style={styles.calendarButton}
                      onPress={openDatePicker}
                      activeOpacity={0.7}
                    >
                      <CalendarDays size={22} color={GREEN} />
                    </TouchableOpacity>
                  </>
                )}
              </View>

              <Text style={styles.helperText}>
                Select your date of birth from the calendar.
              </Text>
            </View>

            {renderDropdown(
              "Gender *",
              gender,
              "gender",
              "Select gender"
            )}

            {/* ADDRESS INFORMATION */}
            <Text style={styles.sectionTitle}>
              Address Information
            </Text>

            {renderInput(
              "Permanent Address *",
              address,
              setAddress,
              "Enter your permanent address",
              "address"
            )}

            {renderInput(
              "Current Address *",
              currentAddress,
              setCurrentAddress,
              "Enter your current address",
              "currentAddress"
            )}

            {renderInput(
              "City *",
              city,
              setCity,
              "Enter your city",
              "city"
            )}

            {renderInput(
              "PIN Code *",
              pinCode,
              setPinCode,
              "Enter 6-digit PIN code",
              "pinCode",
              "numeric"
            )}

            {/* TERMS */}
            <TouchableOpacity
              style={[
                styles.termsRow,
                errors.terms && styles.termsError,
              ]}
              onPress={() => {
                setAcceptedTerms(!acceptedTerms);
                clearError("terms");
              }}
            >
              <View
                style={[
                  styles.checkbox,
                  acceptedTerms && styles.checkboxChecked,
                ]}
              >
                {acceptedTerms && (
                  <Text style={styles.checkMark}>✓</Text>
                )}
              </View>

              <Text style={styles.termsText}>
                I agree to the{" "}
              </Text>

              <Text
                style={styles.termsLink}
                onPress={() => router.push("/terms/user")}
              >
                Terms & Conditions
              </Text>
            </TouchableOpacity>

            {/* CONTINUE */}
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
              activeOpacity={0.85}
            >
              <Text style={styles.continueText}>
                Continue
              </Text>

              <Text style={styles.continueArrow}>→</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* IOS DATE PICKER */}
      {showDatePicker && Platform.OS === "ios" && (
        <Modal
          transparent
          animationType="slide"
          visible={showDatePicker}
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.dateModalOverlay}>
            <View style={styles.dateModalContent}>
              <View style={styles.dateModalHeader}>
                <Text style={styles.dateModalTitle}>
                  Select Date of Birth
                </Text>

                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                >
                  <Text style={styles.dateDoneText}>Done</Text>
                </TouchableOpacity>
              </View>

              <DateTimePicker
                value={datePickerDate}
                mode="date"
                display="spinner"
                maximumDate={new Date()}
                onChange={handleDateChange}
              />
            </View>
          </View>
        </Modal>
      )}

      {/* ANDROID DATE PICKER */}
      {showDatePicker && Platform.OS === "android" && (
        <DateTimePicker
          value={datePickerDate}
          mode="date"
          display="calendar"
          maximumDate={new Date()}
          onChange={handleDateChange}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DARK,
  },

  scrollContainer: {
    paddingBottom: 40,
    backgroundColor: DARK,
  },

  header: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: WHITE,
  },

  headerSubtitle: {
    color: "#A6C6B9",
    fontSize: 13,
    marginTop: 7,
  },

  profileUpload: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#102C23",
    borderWidth: 1.5,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  profileIcon: {
    fontSize: 27,
  },

  profileImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },

  plusButton: {
    position: "absolute",
    bottom: -1,
    right: -1,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  plusText: {
    color: "#032116",
    fontSize: 18,
    fontWeight: "900",
  },

  removePhoto: {
    alignSelf: "flex-end",
    marginTop: -15,
    marginRight: 24,
    marginBottom: 12,
  },

  removeText: {
    color: "#FF8585",
    fontSize: 12,
  },

  card: {
    marginHorizontal: 14,
    backgroundColor: CARD,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(0,245,138,0.20)",
  },

  accountBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#103B2A",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 22,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: BORDER,
  },

  accountBadgeText: {
    color: GREEN,
    fontWeight: "800",
    fontSize: 13,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: GREEN,
    marginTop: 18,
    marginBottom: 16,
  },

  inputGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#C3D9CF",
    marginBottom: 8,
  },

  input: {
    minHeight: 54,
    borderWidth: 1.2,
    borderColor: BORDER,
    borderRadius: 14,
    paddingHorizontal: 15,
    color: WHITE,
    backgroundColor: "#102B24",
    fontSize: 14,
  },

  inputError: {
    borderColor: ERROR,
    borderWidth: 1.8,
  },

  disabledInput: {
    color: "#8FA99F",
    backgroundColor: "#0A1F18",
  },

  helperText: {
    color: MUTED,
    fontSize: 11,
    marginTop: 6,
  },

  dobContainer: {
    minHeight: 54,
    borderWidth: 1.2,
    borderColor: BORDER,
    borderRadius: 14,
    paddingLeft: 15,
    paddingRight: 10,
    backgroundColor: "#102B24",
    flexDirection: "row",
    alignItems: "center",
  },

  dobInput: {
    flex: 1,
    color: WHITE,
    fontSize: 14,
    paddingVertical: 14,
  },

  calendarButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  dropdown: {
    minHeight: 54,
    borderWidth: 1.2,
    borderColor: BORDER,
    borderRadius: 14,
    paddingHorizontal: 15,
    backgroundColor: "#102B24",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  dropdownText: {
    fontSize: 14,
    color: WHITE,
  },

  placeholderText: {
    color: "#78938A",
  },

  arrow: {
    color: GREEN,
    fontSize: 23,
    fontWeight: "bold",
  },

  dropdownOptions: {
    marginTop: 8,
    backgroundColor: "#103B30",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    paddingHorizontal: 14,
  },

  dropdownOption: {
    minHeight: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,245,138,0.12)",
  },

  dropdownOptionText: {
    color: WHITE,
    fontSize: 14,
  },

  selectedTick: {
    color: GREEN,
    fontWeight: "900",
  },

  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 20,
    marginBottom: 22,
    padding: 5,
    borderWidth: 1.5,
    borderColor: "transparent",
    borderRadius: 8,
  },

  termsError: {
    borderColor: ERROR,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: GREEN,
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  checkboxChecked: {
    backgroundColor: GREEN,
  },

  checkMark: {
    color: DARK,
    fontSize: 14,
    fontWeight: "bold",
  },

  termsText: {
    fontSize: 12,
    color: "#B6CDC2",
  },

  termsLink: {
    color: GREEN,
    fontWeight: "bold",
    fontSize: 12,
    textDecorationLine: "underline",
  },

  continueButton: {
    backgroundColor: GREEN,
    height: 56,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },

  continueText: {
    color: "#032116",
    fontSize: 16,
    fontWeight: "900",
  },

  continueArrow: {
    color: "#032116",
    fontSize: 21,
    marginLeft: 10,
    fontWeight: "bold",
  },

  dateModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "flex-end",
  },

  dateModalContent: {
    backgroundColor: CARD,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
  },

  dateModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  dateModalTitle: {
    color: WHITE,
    fontSize: 17,
    fontWeight: "800",
  },

  dateDoneText: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "800",
  },
});