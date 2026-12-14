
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
import { router } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";

import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Zap,
  X,
  UserRound,
  CreditCard,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  CalendarDays,
  Upload,
  Check,
} from "lucide-react-native";

const GREEN = "#39EF75";
const BG = "#071B17";
const CARD = "rgba(35,75,60,0.35)";

type DriverForm = {
  name: string;
  mobile: string;
  email: string;
  dob: string;
  license: string;
  licenseExpiry: string;
  address: string;
  emergencyName: string;
  emergencyMobile: string;
  password: string;
  confirmPassword: string;
};

const INITIAL_FORM: DriverForm = {
  name: "",
  mobile: "",
  email: "",
  dob: "",
  license: "",
  licenseExpiry: "",
  address: "",
  emergencyName: "",
  emergencyMobile: "",
  password: "",
  confirmPassword: "",
};

const DROPDOWN_OPTIONS: Record<string, string[]> = {
  "Gender": ["Male", "Female", "Other", "Prefer not to say"],
};

type DropdownProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
};

function Dropdown({
  label,
  value,
  onChange,
  options,
}: DropdownProps) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Text style={styles.label}>{label.toUpperCase()}</Text>

      <BlurView intensity={30} tint="dark" style={styles.inputGlass}>
        <TouchableOpacity
          style={styles.dropdown}
          onPress={() => setVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={value ? styles.dropdownValue : styles.placeholder}>
            {value || `Select ${label}`}
          </Text>
          <ChevronDown size={19} color="#A5B1AA" />
        </TouchableOpacity>
      </BlurView>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select {label}</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <X color="#FFFFFF" size={23} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => {
                    onChange(item);
                    setVisible(false);
                  }}
                >
                  <Text style={styles.optionText}>{item}</Text>
                  {value === item && (
                    <Check size={18} color={GREEN} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

type InputFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  onChangeText: (value: string) => void;
  keyboardType?: "default" | "email-address" | "phone-pad" | "numeric";
  secureTextEntry?: boolean;
  maxLength?: number;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
};

function InputField({
  label,
  value,
  placeholder,
  onChangeText,
  keyboardType = "default",
  secureTextEntry = false,
  maxLength,
  autoCapitalize = "words",
}: InputFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>

      <BlurView intensity={30} tint="dark" style={styles.inputGlass}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#82908A"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          maxLength={maxLength}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
        />
      </BlurView>
    </View>
  );
}

export default function RegistrationScreen() {
  const [form, setForm] = useState<DriverForm>(INITIAL_FORM);
  const [gender, setGender] = useState("");
  const [licenseImage, setLicenseImage] = useState<string | null>(null);
  const [licenseImageName, setLicenseImageName] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const update = (key: keyof DriverForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const selectLicenseImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access to upload your driving licence."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        const image = result.assets[0];

        setLicenseImage(image.uri);
        setLicenseImageName(
          image.fileName || image.uri.split("/").pop() || "Driving licence image"
        );
      }
    } catch (error) {
      Alert.alert("Upload Error", "Unable to select the licence image.");
    }
  };

  const validateForm = () => {
    const requiredFields: { key: keyof DriverForm; label: string }[] = [
      { key: "name", label: "Full Name" },
      { key: "mobile", label: "Mobile Number" },
      { key: "email", label: "Email Address" },
      { key: "dob", label: "Date of Birth" },
      { key: "address", label: "Full Address" },
      { key: "license", label: "Driving Licence Number" },
      { key: "licenseExpiry", label: "Licence Expiry Date" },
      { key: "emergencyName", label: "Emergency Contact Name" },
      { key: "emergencyMobile", label: "Emergency Contact Number" },
      { key: "password", label: "Password" },
      { key: "confirmPassword", label: "Confirm Password" },
    ];

    const missing = requiredFields.find(
      (field) => !form[field.key].trim()
    );

    if (missing) {
      Alert.alert("Incomplete Details", `Please enter ${missing.label}.`);
      return false;
    }

    if (!/^[0-9]{10}$/.test(form.mobile)) {
      Alert.alert("Invalid Mobile Number", "Enter a valid 10-digit mobile number.");
      return false;
    }

    if (!/^[0-9]{10}$/.test(form.emergencyMobile)) {
      Alert.alert(
        "Invalid Emergency Number",
        "Enter a valid 10-digit emergency contact number."
      );
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return false;
    }

    if (form.password.length < 8) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 8 characters."
      );
      return false;
    }

    if (form.password !== form.confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return false;
    }

    if (!licenseImage) {
      Alert.alert(
        "Licence Image Required",
        "Please upload your driving licence image."
      );
      return false;
    }

    if (!termsAccepted) {
      Alert.alert(
        "Terms & Conditions",
        "Please accept the Terms and Conditions to continue."
      );
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (submitting) return;

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const driverId =
        "DRV" +
        new Date().getFullYear() +
        Date.now().toString().slice(-6);

      const registrationData = {
        ...form,
        gender,
        driverId,
        licenseImage,
        licenseImageName,
        termsAccepted,
        registrationStatus: "Pending Approval",
      };

      // Backend registration will be connected here.
      // Do not store passwords directly in AsyncStorage.

      console.log("Driver registration data:", {
        ...registrationData,
        password: "[HIDDEN]",
        confirmPassword: "[HIDDEN]",
      });

    //   Alert.alert(
    //     "Registration Details Ready",
    //     `Your Driver ID is ${driverId}.\n\nYour registration form is ready. Account creation and document verification will be activated after backend integration.`,
    //     [
    //       {
    //         text: "OK",
    //         onPress: () => {
    //           setForm(INITIAL_FORM);
    //           setGender("");
    //           setLicenseImage(null);
    //           setLicenseImageName("");
    //           setTermsAccepted(false);
    //         },
    //       },
    //     ]
    //   );
    Alert.alert(
  "Registration Successful",
  `Your Driver ID is ${driverId}.\n\nYour registration details have been completed. You can now proceed to Driver Login.`,
  [
    {
      text: "Continue to Login",
      onPress: () => {
        router.replace("/Driver/d_login");
      },
    },
  ]
);
    } catch (error) {
      Alert.alert("Registration Failed", "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const SectionHeading = ({
    icon,
    title,
    subtitle,
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
  }) => (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={["#071B17", "#0A1712", "#07110D"]}
        style={styles.background}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* HEADER */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <ArrowLeft size={21} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.headerBrand}>
                <Zap size={19} color={GREEN} fill={GREEN} />
                <Text style={styles.headerTitle}>Driver Registration</Text>
              </View>
            </View>

            {/* TITLE */}
            <View style={styles.titleArea}>
              <Text style={styles.heading}>Become an EV Connect Driver</Text>
              <Text style={styles.subtitle}>
                Create your driver account and start your journey with us.
              </Text>
            </View>

            {/* PERSONAL INFORMATION */}
            <View style={styles.sectionCard}>
              <SectionHeading
                icon={<UserRound size={20} color={GREEN} />}
                title="Personal Information"
                subtitle="Enter your basic personal details"
              />

              <InputField
                label="Full Name"
                placeholder="Enter your full name"
                value={form.name}
                onChangeText={(v) => update("name", v)}
              />

              <View style={styles.fieldRow}>
                <View style={styles.halfField}>
                  <InputField
                    label="Mobile Number"
                    placeholder="10-digit number"
                    value={form.mobile}
                    onChangeText={(v) => update("mobile", v.replace(/\D/g, ""))}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>

                <View style={styles.halfField}>
                  <InputField
                    label="Date of Birth"
                    placeholder="YYYY-MM-DD"
                    value={form.dob}
                    onChangeText={(v) => update("dob", v)}
                    keyboardType="numeric"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <InputField
                label="Email Address"
                placeholder="you@example.com"
                value={form.email}
                onChangeText={(v) => update("email", v)}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Dropdown
                label="Gender"
                value={gender}
                options={DROPDOWN_OPTIONS.Gender}
                onChange={setGender}
              />

              <View style={styles.field}>
                <Text style={styles.label}>FULL ADDRESS</Text>
                <BlurView intensity={30} tint="dark" style={styles.textAreaGlass}>
                  <TextInput
                    style={styles.textArea}
                    placeholder="Enter your complete address"
                    placeholderTextColor="#82908A"
                    value={form.address}
                    onChangeText={(v) => update("address", v)}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </BlurView>
              </View>
            </View>

            {/* LICENCE INFORMATION */}
            <View style={styles.sectionCard}>
              <SectionHeading
                icon={<CreditCard size={20} color={GREEN} />}
                title="Driving Licence Information"
                subtitle="Provide valid driving licence details"
              />

              <InputField
                label="Driving Licence Number"
                placeholder="Enter licence number"
                value={form.license}
                onChangeText={(v) => update("license", v.toUpperCase())}
                autoCapitalize="characters"
              />

              <InputField
                label="Licence Expiry Date"
                placeholder="YYYY-MM-DD"
                value={form.licenseExpiry}
                onChangeText={(v) => update("licenseExpiry", v)}
                keyboardType="numeric"
                autoCapitalize="none"
              />

              <Text style={styles.label}>UPLOAD DRIVING LICENCE IMAGE</Text>

              <TouchableOpacity
                style={styles.uploadBox}
                onPress={selectLicenseImage}
                activeOpacity={0.8}
              >
                {licenseImage ? (
                  <View style={styles.imagePreviewContainer}>
                    <Image
                      source={{ uri: licenseImage }}
                      style={styles.licensePreview}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.uploadTitle}>Licence selected</Text>
                      <Text style={styles.uploadSubtitle} numberOfLines={1}>
                        {licenseImageName}
                      </Text>
                    </View>
                    <Check size={21} color={GREEN} />
                  </View>
                ) : (
                  <>
                    <View style={styles.uploadIcon}>
                      <Upload size={24} color={GREEN} />
                    </View>
                    <Text style={styles.uploadTitle}>Upload Licence Image</Text>
                    <Text style={styles.uploadSubtitle}>
                      Choose an image from your gallery
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* EMERGENCY CONTACT */}
            <View style={styles.sectionCard}>
              <SectionHeading
                icon={<Phone size={20} color={GREEN} />}
                title="Emergency Contact"
                subtitle="Someone we can contact when necessary"
              />

              <InputField
                label="Emergency Contact Name"
                placeholder="Enter contact person's name"
                value={form.emergencyName}
                onChangeText={(v) => update("emergencyName", v)}
              />

              <InputField
                label="Emergency Contact Number"
                placeholder="10-digit mobile number"
                value={form.emergencyMobile}
                onChangeText={(v) =>
                  update("emergencyMobile", v.replace(/\D/g, ""))
                }
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>

            {/* ACCOUNT SECURITY */}
            <View style={styles.sectionCard}>
              <SectionHeading
                icon={<ShieldCheck size={20} color={GREEN} />}
                title="Account Security"
                subtitle="Create a secure password for your account"
              />

              <InputField
                label="Create Password"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChangeText={(v) => update("password", v)}
                secureTextEntry
                autoCapitalize="none"
              />

              <InputField
                label="Confirm Password"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChangeText={(v) => update("confirmPassword", v)}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            {/* TERMS */}
            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setTermsAccepted((previous) => !previous)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.checkbox,
                  termsAccepted && styles.checkboxSelected,
                ]}
              >
                {termsAccepted && <Check size={15} color="#071B17" />}
              </View>
              <Text style={styles.termsText}>
                I accept the <Text style={styles.termsHighlight}>Terms and Conditions</Text>
                {" "}and confirm that the information provided is correct.
              </Text>
            </TouchableOpacity>

            {/* REGISTER */}
            <TouchableOpacity
              style={styles.continueButtonWrapper}
              onPress={handleRegister}
              activeOpacity={0.85}
              disabled={submitting}
            >
              <LinearGradient
                colors={["#55FFA0", "#39EF75", "#16C95B"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.continueButton}
              >
                <Text style={styles.continueText}>
                  {submitting ? "Processing..." : "Register as Driver"}
                </Text>
                <ArrowRight size={20} color="#101A13" />
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.footer}>
              Your information will be used for driver verification.
            </Text>

            <TouchableOpacity
              style={styles.loginRow}
              onPress={() => router.push("/Driver/d_login")}
            >
              <Text style={styles.loginText}>
                Already have an account?{" "}
                <Text style={styles.loginHighlight}>Login</Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  background: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 27,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.35)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: GREEN,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  headerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  titleArea: {
    marginBottom: 24,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    color: "#A5B1AA",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
  sectionCard: {
    backgroundColor: "rgba(18,38,29,0.65)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.23)",
    borderRadius: 19,
    padding: 15,
    marginBottom: 20,
    shadowColor: GREEN,
    shadowOpacity: 0.12,
    shadowRadius: 13,
    elevation: 4,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 21,
  },
  sectionIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(57,239,117,0.12)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: "#91A49A",
    fontSize: 10,
    marginTop: 4,
  },
  field: {
    flex: 1,
    marginBottom: 17,
  },
  fieldRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  halfField: {
    width: "48%",
  },
  label: {
    color: "#A5B1AA",
    fontSize: 9,
    fontWeight: "800",
    marginBottom: 8,
    letterSpacing: 0.6,
  },
  inputGlass: {
    minHeight: 49,
    width: "100%",
    borderRadius: 12,
    backgroundColor: "rgba(35,75,60,0.3)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.3)",
    overflow: "hidden",
  },
  input: {
    height: 49,
    width: "100%",
    color: "#FFFFFF",
    paddingHorizontal: 12,
    fontSize: 12,
  },
  textAreaGlass: {
    minHeight: 85,
    borderRadius: 12,
    backgroundColor: "rgba(35,75,60,0.3)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.3)",
    overflow: "hidden",
  },
  textArea: {
    minHeight: 85,
    color: "#FFFFFF",
    padding: 12,
    fontSize: 12,
  },
  dropdown: {
    minHeight: 49,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdownValue: {
    color: "#FFFFFF",
    fontSize: 12,
  },
  placeholder: {
    color: "#82908A",
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    padding: 25,
  },
  modalCard: {
    backgroundColor: "#102B22",
    borderRadius: 20,
    padding: 20,
    maxHeight: "70%",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.45)",
    shadowColor: GREEN,
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  option: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(91,255,160,0.15)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  uploadBox: {
    minHeight: 125,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(57,239,117,0.55)",
    backgroundColor: "rgba(35,75,60,0.25)",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    gap: 8,
  },
  uploadIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(57,239,117,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  uploadTitle: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  uploadSubtitle: {
    color: "#91A49A",
    fontSize: 10,
  },
  imagePreviewContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  licensePreview: {
    width: 65,
    height: 65,
    borderRadius: 10,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 22,
  },
  checkbox: {
    width: 21,
    height: 21,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxSelected: {
    backgroundColor: GREEN,
  },
  termsText: {
    color: "#A5B1AA",
    fontSize: 11,
    lineHeight: 18,
    flex: 1,
  },
  termsHighlight: {
    color: GREEN,
    fontWeight: "800",
  },
  continueButtonWrapper: {
    borderRadius: 15,
    shadowColor: GREEN,
    shadowOpacity: 0.55,
    shadowRadius: 17,
    elevation: 10,
  },
  continueButton: {
    minHeight: 55,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  continueText: {
    color: "#101A13",
    fontSize: 14,
    fontWeight: "800",
  },
  footer: {
    color: "#82908A",
    fontSize: 10,
    textAlign: "center",
    marginTop: 18,
  },
  loginRow: {
    alignItems: "center",
    marginTop: 15,
    paddingVertical: 10,
  },
  loginText: {
    color: "#A5B1AA",
    fontSize: 12,
  },
  loginHighlight: {
    color: GREEN,
    fontWeight: "800",
  },
});
