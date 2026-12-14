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
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";

const GREEN = "#00F58A";
const DARK = "#071311";
const CARD = "#0C2420";
const WHITE = "#FFFFFF";
const MUTED = "#A0B8AE";
const BORDER = "rgba(0,245,138,0.35)";
const ERROR = "#FF4D4D";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function RegistrationScreen() {
  const params = useLocalSearchParams();

  const getParam = (value: string | string[] | undefined): string => {
    if (Array.isArray(value)) return value[0] || "";
    return value || "";
  };

  const accountType =
    getParam(params.accountType) ||
    getParam(params.type) ||
    "EV User";

  const incomingContactType = getParam(params.contactType).toLowerCase();

  const verifiedMobile =
    getParam(params.mobile) ||
    getParam(params.phoneNumber) ||
    (incomingContactType === "mobile" ? getParam(params.contact) : "");

  const verifiedEmail =
    getParam(params.email) ||
    (incomingContactType === "email" ? getParam(params.contact) : "");

  const [mobile, setMobile] = useState(verifiedMobile);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(verifiedEmail);

  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");

  const [vehicleType, setVehicleType] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [connectorType, setConnectorType] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");

  const [city, setCity] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [address, setAddress] = useState("");
  const [currentAddress, setCurrentAddress] = useState("");
  const [chargingPreference, setChargingPreference] = useState("");

  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [aadhaarDocument, setAadhaarDocument] = useState<string | null>(null);
  const [driverLicenseDocument, setDriverLicenseDocument] =
    useState<string | null>(null);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [dropdownType, setDropdownType] = useState("");

  const [calendarVisible, setCalendarVisible] = useState(false);
  const [monthPickerVisible, setMonthPickerVisible] = useState(false);
  const [yearPickerVisible, setYearPickerVisible] = useState(false);

  const today = new Date();

  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());

  const isUser = accountType.toLowerCase().includes("user");
  const isSupplier = accountType.toLowerCase().includes("supplier");
  const isDriver = accountType.toLowerCase().includes("driver");

  const clearError = (field: string) => {
    setErrors((previous) => ({
      ...previous,
      [field]: false,
    }));
  };

  const handleBack = () => {
    router.back();
  };

  const options: Record<string, string[]> = {
    vehicleType: ["2 Wheeler", "3 Wheeler", "4 Wheeler"],
    connectorType: ["CCS2", "CHAdeMO", "Type 2", "Bharat DC001", "Other"],
    chargingPreference: ["Fast Charging", "Slow Charging", "Both"],
    gender: ["Male", "Female", "Other", "Prefer not to say"],
  };

  const openDropdown = (field: string) => {
    setDropdownType((previous) => previous === field ? "" : field);
  };

  const isValidDate = (dateString: string) => {
    const match = dateString.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (!match) return false;

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    const date = new Date(year, month - 1, day);

    const valid =
      date.getDate() === day &&
      date.getMonth() === month - 1 &&
      date.getFullYear() === year;

    if (!valid) return false;

    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    return date <= currentDate;
  };

  const openCalendar = () => {
    const match = dateOfBirth.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (match && isValidDate(dateOfBirth)) {
      setCalendarMonth(Number(match[2]) - 1);
      setCalendarYear(Number(match[3]));
    } else {
      setCalendarMonth(today.getMonth());
      setCalendarYear(today.getFullYear());
    }

    setCalendarVisible(true);
  };

  const changeMonth = (direction: number) => {
    let newMonth = calendarMonth + direction;
    let newYear = calendarYear;

    if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }

    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    }

    if (
      newYear > today.getFullYear() ||
      (newYear === today.getFullYear() && newMonth > today.getMonth())
    ) {
      return;
    }

    setCalendarMonth(newMonth);
    setCalendarYear(newYear);
  };

  const selectCalendarDate = (day: number) => {
    const formattedDate =
      String(day).padStart(2, "0") +
      "/" +
      String(calendarMonth + 1).padStart(2, "0") +
      "/" +
      calendarYear;

    if (isValidDate(formattedDate)) {
      setDateOfBirth(formattedDate);
      clearError("dateOfBirth");
      setCalendarVisible(false);
      setMonthPickerVisible(false);
      setYearPickerVisible(false);
    }
  };

  const getCalendarDays = () => {
    const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

    const days: (number | null)[] = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return days;
  };

  const pickProfilePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access to upload your profile photo."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setProfilePhoto(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Error", "Unable to select profile photo.");
    }
  };

  const pickAadhaarDocument = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access to upload your Aadhaar document."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setAadhaarDocument(result.assets[0].uri);
        clearError("aadhaarDocument");
      }
    } catch {
      Alert.alert("Error", "Unable to select Aadhaar document.");
    }
  };

  const pickDriverLicenseDocument = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access to upload your Driving License."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setDriverLicenseDocument(result.assets[0].uri);
        clearError("driverLicenseDocument");
      }
    } catch {
      Alert.alert("Error", "Unable to select Driving License document.");
    }
  };

  const openTerms = () => {
    const termsType = isSupplier
      ? "supplier"
      : isDriver
      ? "driver"
      : "user";

    router.push(`/terms/${termsType}` as any);
  };

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {};

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedAddress = address.trim();
    const trimmedCurrentAddress = currentAddress.trim();
    const trimmedCity = city.trim();
    const trimmedPin = pinCode.trim();

    if (!trimmedName || trimmedName.length < 3) {
      newErrors.name = true;
    }

    const hasMobile = mobile.trim().length > 0;
    const hasEmail = trimmedEmail.length > 0;

    if (hasMobile) {
      if (!/^(\+91)?[6-9]\d{9}$/.test(mobile.trim())) {
        newErrors.mobile = true;
      }
    }

    if (hasEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        newErrors.email = true;
      }
    }

    if (!hasMobile && !hasEmail) {
      newErrors.mobile = true;
      newErrors.email = true;
    }

    if (!dateOfBirth.trim() || !isValidDate(dateOfBirth.trim())) {
      newErrors.dateOfBirth = true;
    }

    if (!gender) {
      newErrors.gender = true;
    }

    if (isUser) {
      if (!vehicleType) newErrors.vehicleType = true;
      if (!vehicleModel.trim()) newErrors.vehicleModel = true;
      if (!connectorType) newErrors.connectorType = true;
      if (!chargingPreference) newErrors.chargingPreference = true;
    }

    if (isSupplier && !aadhaarDocument) {
      newErrors.aadhaarDocument = true;
    }

    if (isDriver) {
      if (!licenseNumber.trim()) newErrors.licenseNumber = true;
      if (!driverLicenseDocument) {
        newErrors.driverLicenseDocument = true;
      }
    }

    if (!trimmedAddress) newErrors.address = true;
    if (!trimmedCurrentAddress) newErrors.currentAddress = true;
    if (!trimmedCity) newErrors.city = true;

    if (!trimmedPin || !/^\d{6}$/.test(trimmedPin)) {
      newErrors.pinCode = true;
    }

    if (!acceptedTerms) {
      newErrors.terms = true;
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateForm()) return;

    const finalMobile = mobile.trim();
    const finalEmail = email.trim();

    const finalContact = finalMobile || finalEmail;
    const finalContactType = finalMobile ? "mobile" : "email";

    const registrationParams = {
      ...params,

      accountType,

      mobile: finalMobile,
      phoneNumber: finalMobile,
      email: finalEmail,

      contact: finalContact,
      contactType: finalContactType,

      verificationToken: getParam(params.verificationToken),
      verified: getParam(params.verified) || "true",

      name: name.trim(),
      dateOfBirth: dateOfBirth.trim(),
      gender,

      profilePhoto: profilePhoto || "",

      aadhaarDocument: isSupplier ? aadhaarDocument || "" : "",

      driverLicenseDocument: isDriver
        ? driverLicenseDocument || ""
        : "",

      vehicleType: isUser ? vehicleType : "",
      vehicleModel: isUser ? vehicleModel.trim() : "",
      connectorType: isUser ? connectorType : "",
      chargingPreference: isUser ? chargingPreference : "",

      licenseNumber: isDriver ? licenseNumber.trim() : "",

      address: address.trim(),
      currentAddress: currentAddress.trim(),
      city: city.trim(),
      pinCode: pinCode.trim(),

      acceptedTerms: "true",
    };

    if (isSupplier) {
      router.push({
        pathname: "/supplier-station-details",
        params: registrationParams,
      } as any);
      return;
    }

    if (isUser) {
      router.push({
        pathname: "/Users/vehicle_registration/category",
        params: registrationParams,
      } as any);
      return;
    }

    router.push({
      pathname: "/create-password",
      params: registrationParams,
    } as any);
  };

  const renderInput = (
    label: string,
    value: string,
    setter: (text: string) => void,
    placeholder: string,
    keyboardType: any = "default",
    errorKey: string = ""
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          errorKey && errors[errorKey] && styles.inputError,
        ]}
        value={value}
        onChangeText={(text) => {
          setter(text);
          if (errorKey) clearError(errorKey);
        }}
        placeholder={placeholder}
        placeholderTextColor="#78938A"
        keyboardType={keyboardType}
        autoCapitalize="none"
        selectionColor={GREEN}
      />
    </View>
  );

  const renderDropdown = (
    label: string,
    value: string,
    field: string,
    placeholder: string
  ) => {
    const isExpanded = dropdownType === field;

    return (
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{label}</Text>

        <View
          style={[
            styles.dropdown,
            isExpanded && styles.dropdownExpanded,
            errors[field] && styles.inputError,
          ]}
        >
          <TouchableOpacity
            style={styles.dropdownContent}
            onPress={() => openDropdown(field)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.dropdownText,
                !value && styles.placeholderText,
              ]}
            >
              {value || placeholder}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dropdownArrowButton}
            onPress={() => openDropdown(field)}
            activeOpacity={0.7}
          >
            <Text style={styles.arrow}>
              {isExpanded ? "⌃" : "⌄"}
            </Text>
          </TouchableOpacity>
        </View>

        {isExpanded && (
          <View style={styles.dropdownOptions}>
            <Text style={styles.dropdownOptionsTitle}>
              Select Option
            </Text>

            {getOptionsForField(field).map((item, index) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.dropdownOptionItem,
                  index !== getOptionsForField(field).length - 1 &&
                    styles.dropdownOptionDivider,
                ]}
                onPress={() => selectOptionForField(field, item)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.dropdownOptionText,
                    value === item && styles.dropdownSelectedOptionText,
                  ]}
                >
                  {item}
                </Text>

                {value === item && (
                  <Text style={styles.dropdownOptionCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  const getOptionsForField = (field: string) => options[field] || [];

  const selectOptionForField = (field: string, value: string) => {
    if (field === "vehicleType") setVehicleType(value);
    if (field === "connectorType") setConnectorType(value);
    if (field === "chargingPreference") setChargingPreference(value);
    if (field === "gender") setGender(value);

    clearError(field);
    setDropdownType("");
  };

  const renderDocumentUpload = (
    title: string,
    document: string | null,
    uploadFunction: () => void,
    setter: (value: string | null) => void,
    errorKey: string
  ) => (
    <>
      <Text style={styles.sectionTitle}>{title}</Text>

      <TouchableOpacity
        style={[
          styles.uploadBox,
          errors[errorKey] && styles.inputError,
        ]}
        onPress={uploadFunction}
        activeOpacity={0.8}
      >
        {document ? (
          <View style={styles.uploadedDocument}>
            <Image
              source={{ uri: document }}
              style={styles.documentPreview}
            />

            <View style={styles.uploadedInfo}>
              <Text style={styles.uploadSuccess}>
                ✓ Document Uploaded
              </Text>
              <Text style={styles.uploadSubText}>
                Tap to change document
              </Text>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.uploadIconCircle}>
              <Text style={styles.uploadIcon}>↑</Text>
            </View>

            <Text style={styles.uploadTitle}>
              Upload {title}
            </Text>

            <Text style={styles.uploadSubText}>
              Tap here to select your document image
            </Text>
          </>
        )}
      </TouchableOpacity>

      {document && (
        <TouchableOpacity
          style={styles.removeDocumentButton}
          onPress={() =>
            Alert.alert(
              "Remove Document",
              "Remove this document?",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Remove",
                  style: "destructive",
                  onPress: () => setter(null),
                },
              ]
            )
          }
        >
          <Text style={styles.removeDocumentText}>
            Remove uploaded document
          </Text>
        </TouchableOpacity>
      )}
    </>
  );

  const years = Array.from(
    { length: today.getFullYear() - 1899 },
    (_, index) => today.getFullYear() - index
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
          <View style={styles.topHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
              activeOpacity={0.8}
            >
              <Text style={styles.backButtonArrow}>‹</Text>
            </TouchableOpacity>

            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>
                Create Your Profile
              </Text>

              <Text style={styles.headerSubtitle}>
                Complete your registration details
              </Text>
            </View>

            <TouchableOpacity
              style={styles.profileUpload}
              onPress={pickProfilePhoto}
              activeOpacity={0.85}
            >
              {profilePhoto ? (
                <Image
                  source={{ uri: profilePhoto }}
                  style={styles.profileImage}
                />
              ) : (
                <View style={styles.profilePlaceholder}>
                  <Text style={styles.profileIcon}>👤</Text>
                </View>
              )}

              <View style={styles.plusButton}>
                <Text style={styles.plusText}>
                  {profilePhoto ? "↻" : "+"}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {profilePhoto && (
            <TouchableOpacity
              style={styles.removePhotoButton}
              onPress={() =>
                Alert.alert("Remove Photo", "Remove profile photo?", [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Remove",
                    style: "destructive",
                    onPress: () => setProfilePhoto(null),
                  },
                ])
              }
            >
              <Text style={styles.removePhotoText}>
                Remove profile photo
              </Text>
            </TouchableOpacity>
          )}

          <View style={styles.card}>
            <View style={styles.accountBadge}>
              <Text style={styles.accountBadgeText}>
                {accountType}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>
              Personal Information
            </Text>

            {renderInput(
              "Full Name *",
              name,
              setName,
              "Enter your full name",
              "default",
              "name"
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {verifiedMobile
                  ? "Verified Mobile Number"
                  : "Mobile Number"}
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
                  clearError("mobile");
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
                <Text style={styles.helperText}>
                  Your email address has been verified.
                </Text>
              </View>
            ) : (
              renderInput(
                "Email Address",
                email,
                setEmail,
                "Enter your email address",
                "email-address",
                "email"
              )
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Date of Birth *
              </Text>

              <View
                style={[
                  styles.dateInputContainer,
                  errors.dateOfBirth && styles.inputError,
                ]}
              >
                <TextInput
                  style={styles.dateInput}
                  value={dateOfBirth}
                  onChangeText={(text) => {
                    setDateOfBirth(text);
                    clearError("dateOfBirth");
                  }}
                  placeholder="DD/MM/YYYY"
                  placeholderTextColor="#78938A"
                  keyboardType="numeric"
                  maxLength={10}
                  selectionColor={GREEN}
                />

                <TouchableOpacity
                  style={styles.calendarInsideButton}
                  onPress={openCalendar}
                  activeOpacity={0.7}
                >
                  <Text style={styles.calendarIcon}>▦</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.helperText}>
                Enter manually or tap the calendar icon to select your date of birth.
              </Text>
            </View>

            {renderDropdown(
              "Gender *",
              gender,
              "gender",
              "Select gender"
            )}

            {isUser && (
              <>
                <Text style={styles.sectionTitle}>
                  Vehicle Information
                </Text>

                {renderDropdown(
                  "Vehicle Type *",
                  vehicleType,
                  "vehicleType",
                  "Select vehicle type"
                )}

                {renderInput(
                  "Vehicle Model *",
                  vehicleModel,
                  setVehicleModel,
                  "Enter vehicle model",
                  "default",
                  "vehicleModel"
                )}

                {renderDropdown(
                  "Connector Type *",
                  connectorType,
                  "connectorType",
                  "Select connector type"
                )}

                {renderDropdown(
                  "Charging Preference *",
                  chargingPreference,
                  "chargingPreference",
                  "Select charging preference"
                )}
              </>
            )}

            {isDriver && (
              <>
                <Text style={styles.sectionTitle}>
                  Driver Information
                </Text>

                {renderInput(
                  "Driving License Number *",
                  licenseNumber,
                  setLicenseNumber,
                  "Enter license number",
                  "default",
                  "licenseNumber"
                )}
              </>
            )}

            <Text style={styles.sectionTitle}>
              Address Information
            </Text>

            {renderInput(
              "Address *",
              address,
              setAddress,
              "Enter your permanent address",
              "default",
              "address"
            )}

            {renderInput(
              "Current Address *",
              currentAddress,
              setCurrentAddress,
              "Enter your current address",
              "default",
              "currentAddress"
            )}

            {renderInput(
              "City *",
              city,
              setCity,
              "Enter your city",
              "default",
              "city"
            )}

            {renderInput(
              "PIN Code *",
              pinCode,
              setPinCode,
              "Enter 6-digit PIN code",
              "numeric",
              "pinCode"
            )}

            {isSupplier &&
              renderDocumentUpload(
                "Aadhaar Document",
                aadhaarDocument,
                pickAadhaarDocument,
                setAadhaarDocument,
                "aadhaarDocument"
              )}

            {isDriver &&
              renderDocumentUpload(
                "Driving License Document",
                driverLicenseDocument,
                pickDriverLicenseDocument,
                setDriverLicenseDocument,
                "driverLicenseDocument"
              )}

            <TouchableOpacity
              style={[
                styles.termsRow,
                errors.terms && styles.termsError,
              ]}
              onPress={() => {
                setAcceptedTerms(!acceptedTerms);
                clearError("terms");
              }}
              activeOpacity={0.8}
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

              <TouchableOpacity onPress={openTerms}>
                <Text style={styles.termsLink}>
                  Terms & Conditions
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>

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

      <Modal
        visible={calendarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarVisible(false)}
      >
        <View style={styles.calendarOverlay}>
          <View style={styles.calendarContainer}>
            <Text style={styles.calendarTitle}>
              Select Date of Birth
            </Text>

            <View style={styles.calendarHeader}>
              <TouchableOpacity
                style={styles.monthArrowButton}
                onPress={() => changeMonth(-1)}
              >
                <Text style={styles.monthArrow}>‹</Text>
              </TouchableOpacity>

              <View style={styles.monthYearButtons}>
                <TouchableOpacity
                  style={styles.monthYearButton}
                  onPress={() => setMonthPickerVisible(true)}
                >
                  <Text style={styles.monthYearText}>
                    {MONTHS[calendarMonth]} ▾
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.monthYearButton}
                  onPress={() => setYearPickerVisible(true)}
                >
                  <Text style={styles.monthYearText}>
                    {calendarYear} ▾
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.monthArrowButton}
                onPress={() => changeMonth(1)}
              >
                <Text style={styles.monthArrow}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((day) => (
                <View key={day} style={styles.weekdayCell}>
                  <Text style={styles.weekdayText}>{day}</Text>
                </View>
              ))}
            </View>

            <View style={styles.calendarGrid}>
              {getCalendarDays().map((day, index) => {
                if (day === null) {
                  return (
                    <View
                      key={`empty-${index}`}
                      style={styles.calendarDayCell}
                    />
                  );
                }

                const dateString =
                  String(day).padStart(2, "0") +
                  "/" +
                  String(calendarMonth + 1).padStart(2, "0") +
                  "/" +
                  calendarYear;

                const selected = dateOfBirth === dateString;

                const selectedDate = new Date(
                  calendarYear,
                  calendarMonth,
                  day
                );

                const currentDate = new Date();
                currentDate.setHours(0, 0, 0, 0);

                const futureDate = selectedDate > currentDate;

                return (
                  <TouchableOpacity
                    key={`day-${day}`}
                    style={[
                      styles.calendarDayCell,
                      selected && styles.selectedCalendarDay,
                      futureDate && styles.disabledCalendarDay,
                    ]}
                    disabled={futureDate}
                    onPress={() => selectCalendarDate(day)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.calendarDayText,
                        selected && styles.selectedCalendarDayText,
                        futureDate && styles.disabledCalendarDayText,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.calendarCloseButton}
              onPress={() => setCalendarVisible(false)}
            >
              <Text style={styles.calendarCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={monthPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMonthPickerVisible(false)}
      >
        <View style={styles.calendarOverlay}>
          <View style={styles.pickerContainer}>
            <Text style={styles.calendarTitle}>
              Select Month
            </Text>

            <View style={styles.monthSelectionGrid}>
              {MONTHS.map((month, index) => {
                const isFutureMonth =
                  calendarYear === today.getFullYear() &&
                  index > today.getMonth();

                return (
                  <TouchableOpacity
                    key={month}
                    disabled={isFutureMonth}
                    style={[
                      styles.monthSelectionItem,
                      calendarMonth === index && styles.pickerSelected,
                      isFutureMonth && styles.pickerDisabled,
                    ]}
                    onPress={() => {
                      setCalendarMonth(index);
                      setMonthPickerVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.monthSelectionText,
                        calendarMonth === index &&
                          styles.pickerSelectedText,
                      ]}
                    >
                      {month.substring(0, 3)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.calendarCloseButton}
              onPress={() => setMonthPickerVisible(false)}
            >
              <Text style={styles.calendarCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={yearPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setYearPickerVisible(false)}
      >
        <View style={styles.calendarOverlay}>
          <View style={styles.pickerContainer}>
            <Text style={styles.calendarTitle}>
              Select Year
            </Text>

            <FlatList
              data={years}
              keyExtractor={(item) => String(item)}
              initialScrollIndex={Math.max(
                0,
                years.indexOf(calendarYear)
              )}
              getItemLayout={(_, index) => ({
                length: 55,
                offset: 55 * index,
                index,
              })}
              style={styles.yearList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.yearItem,
                    calendarYear === item && styles.pickerSelected,
                  ]}
                  onPress={() => {
                    setCalendarYear(item);

                    if (
                      item === today.getFullYear() &&
                      calendarMonth > today.getMonth()
                    ) {
                      setCalendarMonth(today.getMonth());
                    }

                    setYearPickerVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.yearText,
                      calendarYear === item && styles.pickerSelectedText,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />

            <TouchableOpacity
              style={styles.calendarCloseButton}
              onPress={() => setYearPickerVisible(false)}
            >
              <Text style={styles.calendarCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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

  topHeader: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  backButton: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#102C23",
    borderWidth: 1,
    borderColor: "rgba(0,245,138,0.20)",
    justifyContent: "center",
    alignItems: "center",
  },

  backButtonArrow: {
    color: WHITE,
    fontSize: 34,
    fontWeight: "500",
    lineHeight: 38,
    marginTop: -4,
  },

  headerTextContainer: {
    flex: 1,
    paddingRight: 2,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: WHITE,
    letterSpacing: 0.2,
  },

  headerSubtitle: {
    color: "#A6C6B9",
    fontSize: 11,
    marginTop: 5,
  },

  profileUpload: {
    width: 55,
    height: 55,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },

  profilePlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#102C23",
    borderWidth: 1.5,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  profileIcon: {
    fontSize: 23,
    color: WHITE,
  },

  profileImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: GREEN,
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
    borderWidth: 2,
    borderColor: DARK,
  },

  plusText: {
    color: "#032116",
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 20,
  },

  removePhotoButton: {
    alignSelf: "flex-end",
    marginTop: -14,
    marginRight: 24,
    marginBottom: 12,
  },

  removePhotoText: {
    color: "#FF8585",
    fontSize: 12,
    fontWeight: "600",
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
    letterSpacing: 0.4,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: GREEN,
    marginTop: 18,
    marginBottom: 16,
    letterSpacing: 0.3,
  },

  inputGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#C3D9CF",
    marginBottom: 8,
    letterSpacing: 0.5,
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
    marginBottom: 10,
  },

  dropdown: {
    minHeight: 54,
    borderWidth: 1.2,
    borderColor: BORDER,
    borderRadius: 14,
    paddingLeft: 15,
    paddingRight: 8,
    backgroundColor: "#102B24",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  dropdownExpanded: {
    borderColor: GREEN,
  },

  dropdownContent: {
    flex: 1,
    minHeight: 54,
    justifyContent: "center",
  },

  dropdownArrowButton: {
    width: 42,
    height: 48,
    justifyContent: "center",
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
    marginTop: 10,
    backgroundColor: "#103B30",
    borderWidth: 1,
    borderColor: "rgba(0,245,138,0.15)",
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 5,
    overflow: "hidden",
  },

  dropdownOptionsTitle: {
    color: GREEN,
    fontSize: 16,
    fontWeight: "800",
    paddingVertical: 13,
  },

  dropdownOptionItem: {
    minHeight: 58,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
  },

  dropdownOptionDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,245,138,0.12)",
  },

  dropdownOptionText: {
    fontSize: 15,
    color: WHITE,
  },

  dropdownSelectedOptionText: {
    color: GREEN,
    fontWeight: "700",
  },

  dropdownOptionCheck: {
    color: GREEN,
    fontSize: 18,
    fontWeight: "900",
  },

  dateInputContainer: {
    minHeight: 54,
    borderWidth: 1.2,
    borderColor: BORDER,
    borderRadius: 14,
    backgroundColor: "#102B24",
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },

  dateInput: {
    flex: 1,
    minHeight: 54,
    paddingLeft: 15,
    paddingRight: 5,
    color: WHITE,
    fontSize: 14,
  },

  calendarInsideButton: {
    width: 50,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
  },

  calendarIcon: {
    color: GREEN,
    fontSize: 23,
  },

  uploadBox: {
    minHeight: 115,
    borderWidth: 1.5,
    borderColor: BORDER,
    borderStyle: "dashed",
    borderRadius: 14,
    backgroundColor: "#102B24",
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
    marginBottom: 10,
  },

  uploadIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#12442F",
    borderWidth: 1,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  uploadIcon: {
    fontSize: 20,
    color: GREEN,
    fontWeight: "bold",
  },

  uploadTitle: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 5,
  },

  uploadSubText: {
    color: MUTED,
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
  },

  uploadedDocument: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },

  documentPreview: {
    width: 65,
    height: 65,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GREEN,
  },

  uploadedInfo: {
    marginLeft: 12,
    flex: 1,
  },

  uploadSuccess: {
    color: GREEN,
    fontWeight: "bold",
    fontSize: 14,
  },

  removeDocumentButton: {
    alignSelf: "flex-end",
    marginBottom: 10,
  },

  removeDocumentText: {
    color: "#FF8585",
    fontSize: 12,
    fontWeight: "600",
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

  calendarOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  calendarContainer: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#0B211A",
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: BORDER,
  },

  pickerContainer: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#0B211A",
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: BORDER,
    maxHeight: "75%",
  },

  calendarTitle: {
    color: GREEN,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 20,
  },

  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  monthArrowButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#12442F",
    borderWidth: 1,
    borderColor: BORDER,
    justifyContent: "center",
    alignItems: "center",
  },

  monthArrow: {
    color: GREEN,
    fontSize: 27,
    fontWeight: "bold",
  },

  monthYearButtons: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },

  monthYearButton: {
    backgroundColor: "#12442F",
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },

  monthYearText: {
    color: GREEN,
    fontWeight: "bold",
    fontSize: 14,
  },

  weekRow: {
    flexDirection: "row",
    marginBottom: 8,
  },

  weekdayCell: {
    width: "14.2857%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },

  weekdayText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "bold",
  },

  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  calendarDayCell: {
    width: "14.2857%",
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 2,
  },

  calendarDayText: {
    color: WHITE,
    fontSize: 14,
  },

  selectedCalendarDay: {
    backgroundColor: GREEN,
    borderRadius: 22,
  },

  selectedCalendarDayText: {
    color: DARK,
    fontWeight: "900",
  },

  disabledCalendarDay: {
    opacity: 0.25,
  },

  disabledCalendarDayText: {
    color: MUTED,
  },

  calendarCloseButton: {
    marginTop: 18,
    paddingVertical: 14,
    backgroundColor: "#12442F",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    alignItems: "center",
  },

  calendarCloseText: {
    color: GREEN,
    fontSize: 14,
    fontWeight: "bold",
  },

  monthSelectionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  monthSelectionItem: {
    width: "31%",
    height: 55,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: "#102B24",
    justifyContent: "center",
    alignItems: "center",
  },

  monthSelectionText: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "600",
  },

  yearList: {
    maxHeight: 330,
  },

  yearItem: {
    height: 55,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,245,138,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },

  yearText: {
    color: WHITE,
    fontSize: 16,
    fontWeight: "600",
  },

  pickerSelected: {
    backgroundColor: GREEN,
    borderColor: GREEN,
    borderRadius: 12,
  },

  pickerSelectedText: {
    color: DARK,
    fontWeight: "900",
  },

  pickerDisabled: {
    opacity: 0.3,
  },
});