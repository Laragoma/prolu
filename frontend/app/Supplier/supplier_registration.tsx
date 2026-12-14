
import React, { useState } from "react";
import { clearDocuments, setDocument } from "../../src/services/api/documents";
import { clearPendingBankAccounts } from "../../src/services/api/supplierBankState";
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

import {
  ArrowLeft,
  Camera,
  Upload,
  CheckCircle2,
  CalendarDays,
} from "lucide-react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

const GREEN = "#55B96B";
const SOFT_GREEN = "#8BD49A";
const LIGHT_GREEN = "#EAF7EC";
const WHITE = "#FFFFFF";
const TEXT = "#26352A";
const MUTED = "#718174";
const BORDER = "#D8E9DB";
const ERROR = "#D94B4B";

export default function SupplierRegistrationScreen() {
  const params = useLocalSearchParams();

  const verifiedMobile = Array.isArray(params.mobile)
    ? params.mobile[0] || ""
    : String(params.mobile || "");

  const verifiedEmail = Array.isArray(params.email)
    ? params.email[0] || ""
    : String(params.email || "");

  const verificationToken = Array.isArray(params.verificationToken)
    ? params.verificationToken[0] || ""
    : String(params.verificationToken || "");

  const verified = Array.isArray(params.verified)
    ? params.verified[0] || ""
    : String(params.verified || "");

  const [mobile, setMobile] = useState(verifiedMobile);

  const [name, setName] = useState("");
  const [email, setEmail] = useState(verifiedEmail);

  // DATE OF BIRTH
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerDate, setDatePickerDate] = useState(
    new Date(2000, 0, 1)
  );

  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [currentAddress, setCurrentAddress] = useState("");
  const [city, setCity] = useState("");
  const [pinCode, setPinCode] = useState("");

  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [aadhaarDocument, setAadhaarDocument] = useState<string | null>(null);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const genderOptions = [
    "Male",
    "Female",
    "Other",
    "Prefer not to say",
  ];

  // CLEAR VALIDATION ERROR
  const clearError = (field: string) => {
    setErrors((previous) => ({
      ...previous,
      [field]: false,
    }));
  };

  // FORMAT DATE AS DD/MM/YYYY
  const formatDate = (date: Date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  // CONVERT DD/MM/YYYY TO YYYY-MM-DD FOR WEB
  const toISODate = (value: string) => {
    if (!value) return "";

    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (!match) return "";

    const [, day, month, year] = match;

    return `${year}-${month}-${day}`;
  };

  // GET TODAY'S DATE IN LOCAL TIME
  const getTodayISODate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // VALIDATE DD/MM/YYYY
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

  // OPEN ANDROID / IOS CALENDAR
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

  // ANDROID / IOS DATE SELECTION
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

  // WEB DATE SELECTION
  const handleWebDateChange = (event: any) => {
    const value = event.target.value;

    if (!value) {
      setDateOfBirth("");
      clearError("dateOfBirth");
      return;
    }

    const [year, month, day] = value.split("-").map(Number);

    const selectedDate = new Date(year, month - 1, day);

    if (
      isNaN(selectedDate.getTime()) ||
      selectedDate > new Date()
    ) {
      return;
    }

    setDatePickerDate(selectedDate);
    setDateOfBirth(formatDate(selectedDate));
    clearError("dateOfBirth");
  };

  // IMAGE PICKER
  const pickImage = async (
    setter: (uri: string | null) => void,
    title: string,
    aspect?: [number, number]
  ) => {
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
        ...(aspect ? { aspect } : {}),
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        setter(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Error", `Unable to select ${title}.`);
    }
  };

  // FORM VALIDATION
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

    if (!gender) newErrors.gender = true;

    if (!address.trim()) newErrors.address = true;
    if (!currentAddress.trim()) newErrors.currentAddress = true;
    if (!city.trim()) newErrors.city = true;

    if (!/^\d{6}$/.test(pinCode.trim())) {
      newErrors.pinCode = true;
    }

    if (!aadhaarDocument) {
      newErrors.aadhaarDocument = true;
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

  // CONTINUE TO STATION DETAILS
  const handleContinue = () => {
    if (!validateForm()) {
      Alert.alert(
        "Incomplete Details",
        "Please check the highlighted fields."
      );
      return;
    }

    clearDocuments();
    clearPendingBankAccounts();
    setDocument("aadhaar", aadhaarDocument ? { uri: aadhaarDocument } : null);
    setDocument("profile_photo", profilePhoto ? { uri: profilePhoto } : null);

    router.push({
      pathname: "/Supplier/supplier-station-details",
      params: {
        accountType: "Supplier",
        verificationToken,
        verified,
        mobile: mobile.trim(),
        acceptedTerms: "true",
        email: email.trim(),
        name: name.trim(),
        dateOfBirth: dateOfBirth.trim(),
        gender,
        profilePhoto: profilePhoto || "",
        aadhaarDocument: aadhaarDocument || "",
        address: address.trim(),
        currentAddress: currentAddress.trim(),
        city: city.trim(),
        pinCode: pinCode.trim(),
      },
    } as any);
  };

  // REUSABLE TEXT INPUT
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
          setter(text);
          clearError(errorKey);
        }}
        placeholder={placeholder}
        placeholderTextColor="#9AA99D"
        keyboardType={keyboardType}
        autoCapitalize="none"
        selectionColor={GREEN}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={WHITE} />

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
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <ArrowLeft size={21} color={TEXT} />
            </TouchableOpacity>

            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                Supplier Registration
              </Text>

              <Text style={styles.headerSubtitle}>
                Let's set up your supplier profile
              </Text>
            </View>

            <View style={styles.headerIcon}>
              <CheckCircle2 size={23} color={GREEN} />
            </View>
          </View>

          {/* PROGRESS */}
          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>

            <Text style={styles.progressText}>
              Step 1 of 3 · Personal details
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Personal Information
            </Text>

            {/* PROFILE PHOTO */}
            <View style={styles.photoSection}>
              <TouchableOpacity
                style={styles.profileUpload}
                onPress={() =>
                  pickImage(setProfilePhoto, "profile photo", [1, 1])
                }
              >
                {profilePhoto ? (
                  <Image
                    source={{ uri: profilePhoto }}
                    style={styles.profileImage}
                  />
                ) : (
                  <Camera size={25} color={GREEN} />
                )}

                <View style={styles.photoPlus}>
                  <Text style={styles.photoPlusText}>+</Text>
                </View>
              </TouchableOpacity>

              <View style={{ flex: 1 }}>
                <Text style={styles.photoTitle}>
                  Profile Photo
                </Text>

                <Text style={styles.photoHint}>
                  Add a clear photo for your supplier profile
                </Text>

                {profilePhoto && (
                  <TouchableOpacity
                    onPress={() => setProfilePhoto(null)}
                  >
                    <Text style={styles.removeText}>
                      Remove photo
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {renderInput(
              "Full Name *",
              name,
              setName,
              "Enter your full name",
              "name"
            )}

            {/* VERIFIED MOBILE */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {verifiedMobile ? "Verified Mobile Number" : "Mobile Number *"}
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
                  setErrors((previous) => ({ ...previous, mobile: false }));
                }}
                editable={!verifiedMobile}
                keyboardType="phone-pad"
                maxLength={13}
                placeholder="10-digit mobile number"
                placeholderTextColor="#9AA99D"
              />

              {!!verifiedMobile && (
                <Text style={styles.helperText}>
                  Your mobile number has been verified.
                </Text>
              )}
            </View>

            {verifiedEmail ? (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Verified Email Address</Text>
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
                  // REAL BROWSER DATE INPUT
                  React.createElement("input" as any, {
                    type: "date",
                    value: toISODate(dateOfBirth),
                    max: getTodayISODate(),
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
                      color: TEXT,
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
                      placeholderTextColor="#9AA99D"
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

            {/* GENDER */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Gender *</Text>

              <TouchableOpacity
                style={[
                  styles.dropdown,
                  errors.gender && styles.inputError,
                ]}
                onPress={() => setDropdownOpen(!dropdownOpen)}
              >
                <Text
                  style={[
                    styles.dropdownText,
                    !gender && styles.placeholderText,
                  ]}
                >
                  {gender || "Select gender"}
                </Text>

                <Text style={styles.dropdownArrow}>
                  {dropdownOpen ? "⌃" : "⌄"}
                </Text>
              </TouchableOpacity>

              {dropdownOpen && (
                <View style={styles.dropdownOptions}>
                  {genderOptions.map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={styles.dropdownOption}
                      onPress={() => {
                        setGender(item);
                        setDropdownOpen(false);
                        clearError("gender");
                      }}
                    >
                      <Text style={styles.dropdownOptionText}>
                        {item}
                      </Text>

                      {gender === item && (
                        <CheckCircle2 size={17} color={GREEN} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* ADDRESS */}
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

            {/* IDENTITY VERIFICATION */}
            <Text style={styles.sectionTitle}>
              Identity Verification
            </Text>

            <Text style={styles.documentDescription}>
              Upload a clear image of your Aadhaar document for identity
              verification.
            </Text>

            <TouchableOpacity
              style={[
                styles.uploadBox,
                errors.aadhaarDocument && styles.inputError,
              ]}
              onPress={() =>
                pickImage(setAadhaarDocument, "Aadhaar document")
              }
              activeOpacity={0.8}
            >
              {aadhaarDocument ? (
                <View style={styles.uploadedDocument}>
                  <Image
                    source={{ uri: aadhaarDocument }}
                    style={styles.documentPreview}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.uploadSuccess}>
                      Document Uploaded
                    </Text>

                    <Text style={styles.uploadHint}>
                      Tap to change document
                    </Text>
                  </View>

                  <CheckCircle2 size={22} color={GREEN} />
                </View>
              ) : (
                <>
                  <View style={styles.uploadIcon}>
                    <Upload size={23} color={GREEN} />
                  </View>

                  <Text style={styles.uploadTitle}>
                    Upload Aadhaar Document
                  </Text>

                  <Text style={styles.uploadHint}>
                    Tap here to select your document image
                  </Text>

                  <Text style={styles.uploadFormat}>
                    JPG or PNG image
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {aadhaarDocument && (
              <TouchableOpacity
                style={styles.removeDocument}
                onPress={() => setAadhaarDocument(null)}
              >
                <Text style={styles.removeText}>
                  Remove uploaded document
                </Text>
              </TouchableOpacity>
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
                onPress={() => router.push("/terms/supplier")}
              >
                Supplier Terms & Conditions
              </Text>
            </TouchableOpacity>

            {/* CONTINUE */}
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
              activeOpacity={0.85}
            >
              <Text style={styles.continueText}>
                Continue to Station Details
              </Text>

              <Text style={styles.continueArrow}>→</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footerText}>
            Your information will be used for supplier verification.
          </Text>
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
    backgroundColor: "#F6FBF6",
  },

  scrollContainer: {
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    backgroundColor: WHITE,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: LIGHT_GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  headerText: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    color: TEXT,
    fontSize: 20,
    fontWeight: "800",
  },

  headerSubtitle: {
    color: MUTED,
    fontSize: 12,
    marginTop: 4,
  },

  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: LIGHT_GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 15,
  },

  progressTrack: {
    height: 7,
    borderRadius: 10,
    backgroundColor: "#DCEEDF",
    overflow: "hidden",
  },

  progressFill: {
    width: "33.33%",
    height: "100%",
    backgroundColor: GREEN,
    borderRadius: 10,
  },

  progressText: {
    color: MUTED,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 8,
  },

  card: {
    marginHorizontal: 14,
    backgroundColor: WHITE,
    borderRadius: 22,
    padding: 19,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: "#6B9C73",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },

  sectionTitle: {
    color: GREEN,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 21,
    marginBottom: 15,
  },

  photoSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 22,
    padding: 13,
    backgroundColor: "#F7FBF7",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: BORDER,
  },

  profileUpload: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: LIGHT_GREEN,
    borderWidth: 1.5,
    borderColor: SOFT_GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  profileImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },

  photoPlus: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  photoPlusText: {
    color: WHITE,
    fontSize: 17,
    fontWeight: "800",
  },

  photoTitle: {
    color: TEXT,
    fontSize: 14,
    fontWeight: "800",
  },

  photoHint: {
    color: MUTED,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },

  inputGroup: {
    marginBottom: 15,
  },

  label: {
    color: TEXT,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
  },

  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    paddingHorizontal: 14,
    color: TEXT,
    backgroundColor: "#FBFDFB",
    fontSize: 14,
  },

  inputError: {
    borderColor: ERROR,
    borderWidth: 1.5,
  },

  disabledInput: {
    color: MUTED,
    backgroundColor: "#F1F5F1",
  },

  helperText: {
    color: MUTED,
    fontSize: 11,
    marginTop: 6,
  },

  dropdown: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    paddingHorizontal: 14,
    backgroundColor: "#FBFDFB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  dropdownText: {
    color: TEXT,
    fontSize: 14,
  },

  placeholderText: {
    color: "#9AA99D",
  },

  dropdownArrow: {
    color: GREEN,
    fontSize: 22,
    fontWeight: "bold",
  },

  dropdownOptions: {
    marginTop: 7,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    backgroundColor: WHITE,
    overflow: "hidden",
  },

  dropdownOption: {
    minHeight: 47,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#EDF4ED",
  },

  dropdownOptionText: {
    color: TEXT,
    fontSize: 14,
  },

  documentDescription: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },

  uploadBox: {
    minHeight: 145,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: SOFT_GREEN,
    borderRadius: 15,
    backgroundColor: "#F8FCF8",
    justifyContent: "center",
    alignItems: "center",
    padding: 14,
  },

  uploadIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: LIGHT_GREEN,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 9,
  },

  uploadTitle: {
    color: TEXT,
    fontSize: 14,
    fontWeight: "800",
  },

  uploadHint: {
    color: MUTED,
    fontSize: 11,
    marginTop: 5,
  },

  uploadFormat: {
    color: "#9AAA9D",
    fontSize: 10,
    marginTop: 5,
  },

  uploadedDocument: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  documentPreview: {
    width: 62,
    height: 62,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: BORDER,
  },

  uploadSuccess: {
    color: GREEN,
    fontSize: 13,
    fontWeight: "800",
  },

  removeDocument: {
    alignSelf: "flex-end",
    marginTop: 9,
  },

  removeText: {
    color: ERROR,
    fontSize: 11,
    fontWeight: "700",
  },

  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 22,
    marginBottom: 20,
    padding: 6,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 8,
  },

  termsError: {
    borderColor: ERROR,
  },

  checkbox: {
    width: 21,
    height: 21,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: GREEN,
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxChecked: {
    backgroundColor: GREEN,
  },

  checkMark: {
    color: WHITE,
    fontSize: 13,
    fontWeight: "900",
  },

  termsText: {
    color: MUTED,
    fontSize: 11,
  },

  termsLink: {
    color: GREEN,
    fontWeight: "800",
    fontSize: 11,
    textDecorationLine: "underline",
  },

  continueButton: {
    minHeight: 55,
    backgroundColor: GREEN,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },

  continueText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "800",
  },

  continueArrow: {
    color: WHITE,
    fontSize: 21,
    fontWeight: "bold",
    marginLeft: 10,
  },

  footerText: {
    color: MUTED,
    fontSize: 11,
    textAlign: "center",
    marginTop: 17,
    marginHorizontal: 25,
  },

  // DATE OF BIRTH CALENDAR
  dobContainer: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    paddingLeft: 14,
    paddingRight: 10,
    backgroundColor: "#FBFDFB",
    flexDirection: "row",
    alignItems: "center",
  },

  dobInput: {
    flex: 1,
    color: TEXT,
    fontSize: 14,
    paddingVertical: 14,
  },

  calendarButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  dateModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },

  dateModalContent: {
    backgroundColor: WHITE,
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
    color: TEXT,
    fontSize: 17,
    fontWeight: "800",
  },

  dateDoneText: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "800",
  },
});
