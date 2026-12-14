import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";

import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Mail,
} from "lucide-react-native";

import { registerAccount, resetPassword } from "../src/services/api/auth";
import {
  hasDocument,
  uploadDocuments,
} from "../src/services/api/documents";

import {
  clearPendingBankAccounts,
  getPendingBankAccounts,
  hasPendingBankAccounts,
} from "../src/services/api/supplierBankState";

const GREEN = "#39EF75";
const BG = "#071B17";
const CARD = "rgba(35,75,60,0.35)";

function getParam(value?: string | string[]) {
  if (Array.isArray(value)) return value[0] || "";
  return value || "";
}

const isEmail = (value: string) => value.includes("@");

export default function CreatePasswordScreen() {
  const params = useLocalSearchParams<{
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

    vehicleType?: string | string[];
    vehicleModel?: string | string[];
    connectorType?: string | string[];
    chargingPreference?: string | string[];

    vehicleCategory?: string | string[];
    vehicleBrand?: string | string[];
    selectedVehicleModel?: string | string[];
    vehicleRegistrationNumber?: string | string[];
    vehicleNickname?: string | string[];

    address?: string | string[];
    city?: string | string[];
    pinCode?: string | string[];
    currentAddress?: string | string[];
    licenseNumber?: string | string[];

    verificationToken?: string | string[];
    mode?: string | string[];
    resetToken?: string | string[];

    acceptedTerms?: string | string[];

    stationName?: string | string[];
    stationAddress?: string | string[];
    stationCity?: string | string[];
    stationPinCode?: string | string[];
    stationType?: string | string[];
    chargerCount?: string | string[];
    chargerType?: string | string[];
    chargerCapacity?: string | string[];
    operatingHours?: string | string[];
    contactPerson?: string | string[];
    stationPhone?: string | string[];
    paymentMethods?: string | string[];
  }>();

  const [submitting, setSubmitting] = useState(false);
  const [uploadToken, setUploadToken] = useState("");
  const [uploadedCount, setUploadedCount] = useState(0);

  // READ CONTACT INFORMATION FROM PREVIOUS SCREENS

  const incomingMobile =
    getParam(params.mobile).trim() ||
    getParam(params.phoneNumber).trim();

  const incomingEmail = getParam(params.email).trim();
  const incomingContact = getParam(params.contact).trim();

  const incomingContactType =
    getParam(params.contactType).trim().toLowerCase();

  // AUTOMATIC MOBILE NUMBER FETCHING

  const initialMobile =
    incomingMobile ||
    (incomingContactType.includes("mobile") ||
    incomingContactType.includes("phone")
      ? incomingContact
      : incomingContact && !isEmail(incomingContact)
      ? incomingContact
      : "");

  // AUTOMATIC EMAIL FETCHING

  const initialEmail =
    incomingEmail ||
    (incomingContactType.includes("email")
      ? incomingContact
      : isEmail(incomingContact)
      ? incomingContact
      : "");

  // CONTACT STATES

  const [mobileContact, setMobileContact] = useState(initialMobile);
  const [emailContact, setEmailContact] = useState(initialEmail);

  const [contactType, setContactType] = useState<"mobile" | "email">(
    initialEmail && !initialMobile ? "email" : "mobile"
  );

  // AUTOMATIC FETCHING FUNCTION
  // Updates contact details received from registration screens.

  useEffect(() => {
    const fetchedMobile =
      getParam(params.mobile).trim() ||
      getParam(params.phoneNumber).trim();

    const fetchedEmail = getParam(params.email).trim();
    const fetchedContact = getParam(params.contact).trim();

    const fetchedContactType =
      getParam(params.contactType).trim().toLowerCase();

    const finalFetchedMobile =
      fetchedMobile ||
      (fetchedContactType.includes("mobile") ||
      fetchedContactType.includes("phone") ||
      (!fetchedContactType && !isEmail(fetchedContact))
        ? fetchedContact
        : "");

    const finalFetchedEmail =
      fetchedEmail ||
      (fetchedContactType.includes("email") ||
      (!fetchedContactType && isEmail(fetchedContact))
        ? fetchedContact
        : "");

    if (finalFetchedMobile) {
      setMobileContact(finalFetchedMobile);
    }

    if (finalFetchedEmail) {
      setEmailContact(finalFetchedEmail);
    }

    if (finalFetchedEmail && !finalFetchedMobile) {
      setContactType("email");
    } else if (finalFetchedMobile) {
      setContactType("mobile");
    }
  }, [
    params.mobile,
    params.phoneNumber,
    params.email,
    params.contact,
    params.contactType,
  ]);

  const isEmailContact = contactType === "email";
  const contact = isEmailContact ? emailContact : mobileContact;

  // PASSWORD STATES

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const currentMode = getParam(params.mode);
  const resetToken = getParam(params.resetToken);

  // READ ANY PARAMETER SAFELY

  const value = (key: string) =>
    getParam(
      (params as Record<string, string | string[] | undefined>)[key]
    );

  // CREATE PASSWORD / REGISTER ACCOUNT

  const handleCreatePassword = async () => {
    setError("");

    const enteredContact = contact.trim();

    // CONTACT VALIDATION

    if (currentMode !== "reset" && !enteredContact) {
      setError(
        isEmailContact
          ? "Please enter your email address."
          : "Please enter your mobile number."
      );
      return;
    }

    if (currentMode !== "reset") {
      if (isEmailContact) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(enteredContact)) {
          setError("Please enter a valid email address.");
          return;
        }
      } else {
        const mobileDigits = enteredContact.replace(/\D/g, "");

        if (mobileDigits.length < 10 || mobileDigits.length > 15) {
          setError("Please enter a valid mobile number.");
          return;
        }
      }
    }

    // PASSWORD VALIDATION

    if (!password || !confirmPassword) {
      setError("Please enter both password fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // RESET PASSWORD

    if (currentMode === "reset") {
      setSubmitting(true);

      try {
        await resetPassword(resetToken, password);
        setRegistrationSuccess(true);
      } catch (e: any) {
        setError(
          e?.message || "Unable to reset password. Please try again."
        );
      } finally {
        setSubmitting(false);
      }

      return;
    }

    // PROFILE FIELDS

    const profileKeys = [
      "dateOfBirth",
      "gender",
      "profilePhoto",

      "vehicleType",
      "vehicleModel",
      "connectorType",
      "chargingPreference",
      "licenseNumber",

      "vehicleCategory",
      "vehicleBrand",
      "selectedVehicleModel",
      "vehicleRegistrationNumber",
      "vehicleNickname",

      "address",
      "currentAddress",
      "city",
      "pinCode",
      "acceptedTerms",

      "stationName",
      "stationAddress",
      "stationCity",
      "stationPinCode",
      "stationType",
      "chargerCount",
      "chargerType",
      "chargerCapacity",
      "operatingHours",
      "contactPerson",
      "stationPhone",
      "paymentMethods",
    ] as const;

    const isSupplier =
      value("accountType").toLowerCase() === "supplier";

    // FINAL CONTACT VALUES

    const finalMobile = isEmailContact
      ? mobileContact.trim()
      : enteredContact;

    const finalEmail = isEmailContact
      ? enteredContact
      : emailContact.trim();

    // SUPPLIER DOCUMENT VALIDATION

    if (
      isSupplier &&
      !uploadToken &&
      !(hasDocument("aadhaar") && hasDocument("station_license"))
    ) {
      setError(
        "Your selected documents were lost. Please go back and select them again."
      );
      return;
    }

    // SUPPLIER BANK VALIDATION

    if (
      isSupplier &&
      !uploadToken &&
      !hasPendingBankAccounts()
    ) {
      setError(
        "Your bank details were lost. Please go back and enter your bank details again."
      );
      return;
    }

    setSubmitting(true);

    let token = uploadToken;

    try {
      if (!token) {
        const supplierBankAccounts = isSupplier
          ? getPendingBankAccounts().map((account, index) => ({
              accountHolderName: value("name").trim(),
              bankName: account.bankName,
              accountNumber: account.accountNumber,
              confirmAccountNumber: account.confirmAccountNumber,
              ifscCode: account.ifscCode,
              panNumber: account.panNumber,
              isPrimary: account.isPrimary ?? index === 0,
            }))
          : undefined;

        if (
          isSupplier &&
          (!supplierBankAccounts ||
            supplierBankAccounts.length === 0)
        ) {
          setError(
            "Your bank details were lost. Please go back and enter your bank details again."
          );
          setSubmitting(false);
          return;
        }

        const profile = Object.fromEntries(
          profileKeys
            .map((key) => [key, value(key)])
            .filter(([, fieldValue]) => fieldValue)
        );

        // REGISTER ACCOUNT

        const result = await registerAccount({
          verificationToken: value("verificationToken"),
          accountType: value("accountType"),
          name: value("name"),
          email: finalEmail,
          mobile: finalMobile,
          password,
          profile,
          ...(isSupplier
            ? { bankAccounts: supplierBankAccounts }
            : {}),
        });

        clearPendingBankAccounts();

        token = result.uploadToken ?? "";
        setUploadToken(token);
      }

      // SUPPLIER DOCUMENT UPLOAD

      if (isSupplier) {
        if (!token) {
          throw new Error(
            "The server did not allow the upload. Restart the backend."
          );
        }

        const count = await uploadDocuments(token);
        setUploadedCount(count);
      }
    } catch (e: any) {
      setError(
        token
          ? `Account created, but documents were not uploaded. ${
              e?.message || ""
            } Tap the button to try again.`
          : e?.message || "Registration failed. Please try again."
      );

      setSubmitting(false);
      return;
    } finally {
      setSubmitting(false);
    }

    setRegistrationSuccess(true);
  };

  // SUCCESS SCREEN

  if (registrationSuccess) {
    const successContact = isEmailContact
      ? emailContact.trim()
      : mobileContact.trim();

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />

        <View style={styles.successContainer}>
          <View style={styles.successIconCircle}>
            <CheckCircle2
              size={105}
              color={GREEN}
              strokeWidth={1.8}
            />
          </View>

          <Text style={styles.successHeading}>
            {currentMode === "reset" ? "Password" : "Registration"}
            {"\n"}Successfully
          </Text>

          <Text style={styles.successSubtitle}>
            {currentMode === "reset"
              ? "Your password has been reset."
              : "Your account has been created successfully."}
          </Text>

          {uploadedCount > 0 && (
            <Text style={styles.successSubtitle}>
              {uploadedCount} documents uploaded.
            </Text>
          )}

          {currentMode !== "reset" && (
            <>
              <View style={styles.successDetails}>
                <View style={styles.successDetailRow}>
                  {isEmailContact ? (
                    <Mail size={19} color={GREEN} />
                  ) : (
                    <Phone size={19} color={GREEN} />
                  )}

                  <View style={{ flex: 1 }}>
                    <Text style={styles.successDetailLabel}>
                      {isEmailContact
                        ? "Registered Email Address"
                        : "Registered Mobile Number"}
                    </Text>

                    <Text style={styles.successDetailValue}>
                      {successContact}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.loginInformation}>
                You can now log in to EVConnect using your registered
                {isEmailContact
                  ? " email address"
                  : " mobile number"}{" "}
                and password.
              </Text>
            </>
          )}

          <TouchableOpacity
            style={styles.successButtonWrapper}
            activeOpacity={0.85}
            onPress={() =>
              router.replace({
                pathname: "/login",
                params: {
                  contact: successContact,
                  mobile: isEmailContact ? "" : successContact,
                  email: isEmailContact ? successContact : "",
                },
              } as any)
            }
          >
            <View style={styles.successButton}>
              <Text style={styles.successButtonText}>
                Ready to Login
              </Text>

              <ArrowRight size={23} color="#071B17" />
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // CREATE PASSWORD SCREEN

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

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

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              clearPendingBankAccounts();
              router.back();
            }}
            activeOpacity={0.8}
          >
            <ArrowLeft size={21} color="#FFFFFF" />
          </TouchableOpacity>

          {/* ICON */}

          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <LockKeyhole
                size={34}
                color={GREEN}
                strokeWidth={2}
              />
            </View>
          </View>

          {/* TITLE */}

          <Text style={styles.heading}>Account Creation</Text>

          <Text style={styles.subtitle}>
            Secure your EVConnect account by creating a strong password.
          </Text>

          {currentMode !== "reset" && (
            <>
              <Text style={styles.label}>SELECT CONTACT TYPE</Text>

              <View style={styles.contactTypeRow}>
                <TouchableOpacity
                  onPress={() => {
                    setContactType("mobile");
                    setError("");
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.contactTypeText,
                      contactType === "mobile" &&
                        styles.contactTypeTextActive,
                    ]}
                  >
                    Mobile Number
                  </Text>
                </TouchableOpacity>

                <Text style={styles.contactSeparator}>|</Text>

                <TouchableOpacity
                  onPress={() => {
                    setContactType("email");
                    setError("");
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.contactTypeText,
                      contactType === "email" &&
                        styles.contactTypeTextActive,
                    ]}
                  >
                    Email Address
                  </Text>
                </TouchableOpacity>
              </View>

              {/* EDITABLE CONTACT INPUT */}

              <View style={styles.contactInputContainer}>
                {isEmailContact ? (
                  <Mail size={19} color={GREEN} />
                ) : (
                  <Phone size={19} color={GREEN} />
                )}

                <TextInput
                  style={styles.contactInput}
                  placeholder={
                    isEmailContact
                      ? "Enter email address"
                      : "Enter mobile number"
                  }
                  placeholderTextColor="#82908A"
                  value={contact}
                  editable={true}
                  onChangeText={(inputValue) => {
                    if (isEmailContact) {
                      setEmailContact(inputValue);
                    } else {
                      setMobileContact(inputValue);
                    }

                    setError("");
                  }}
                  keyboardType={
                    isEmailContact ? "email-address" : "phone-pad"
                  }
                  autoCapitalize="none"
                  autoCorrect={false}
                  underlineColorAndroid="transparent"
                />
              </View>
            </>
          )}

          {/* CREATE PASSWORD */}

          <Text style={styles.label}>CREATE PASSWORD</Text>

          <View style={styles.inputContainer}>
            <LockKeyhole size={18} color={GREEN} />

            <TextInput
              style={styles.input}
              placeholder="Enter password"
              placeholderTextColor="#82908A"
              value={password}
              onChangeText={(inputValue) => {
                setPassword(inputValue);
                setError("");
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              underlineColorAndroid="transparent"
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              activeOpacity={0.7}
            >
              {showPassword ? (
                <EyeOff size={20} color="#A5B1AA" />
              ) : (
                <Eye size={20} color="#A5B1AA" />
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>Minimum 8 characters</Text>

          {/* CONFIRM PASSWORD */}

          <Text style={styles.label}>CONFIRM PASSWORD</Text>

          <View style={styles.inputContainer}>
            <LockKeyhole size={18} color={GREEN} />

            <TextInput
              style={styles.input}
              placeholder="Confirm password"
              placeholderTextColor="#82908A"
              value={confirmPassword}
              onChangeText={(inputValue) => {
                setConfirmPassword(inputValue);
                setError("");
              }}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              underlineColorAndroid="transparent"
            />

            <TouchableOpacity
              onPress={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              activeOpacity={0.7}
            >
              {showConfirmPassword ? (
                <EyeOff size={20} color="#A5B1AA" />
              ) : (
                <Eye size={20} color="#A5B1AA" />
              )}
            </TouchableOpacity>
          </View>

          {/* PASSWORD MATCH */}

          {confirmPassword.length > 0 &&
            password === confirmPassword && (
              <View style={styles.matchContainer}>
                <CheckCircle2 size={16} color={GREEN} />

                <Text style={styles.matchText}>
                  Passwords match
                </Text>
              </View>
            )}

          {/* ERROR */}

          {error !== "" && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          {/* SECURITY CARD */}

          <View style={styles.securityCard}>
            <ShieldCheck size={22} color={GREEN} />

            <View style={{ flex: 1 }}>
              <Text style={styles.securityTitle}>
                Secure your account
              </Text>

              <Text style={styles.securityText}>
                Choose a strong password to help protect your personal
                information.
              </Text>
            </View>
          </View>

          {/* CREATE PASSWORD BUTTON */}

          <TouchableOpacity
            style={styles.buttonWrapper}
            onPress={handleCreatePassword}
            disabled={submitting}
            activeOpacity={0.85}
          >
            <View style={styles.button}>
              <Text style={styles.buttonText}>
                {submitting ? "Please wait..." : "Create Password"}
              </Text>

              <ArrowRight size={20} color="#101A13" />
            </View>
          </TouchableOpacity>

          <Text style={styles.footer}>
            EVConnect • Secure Account Setup
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 35,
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
  },

  iconContainer: {
    alignItems: "center",
    marginTop: 35,
    marginBottom: 20,
  },

  iconCircle: {
    width: 85,
    height: 85,
    borderRadius: 28,
    backgroundColor: "rgba(57,239,117,0.10)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.35)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 8,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.6,
  },

  subtitle: {
    color: "#A5B1AA",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 25,
  },

  label: {
    color: "#A5B1AA",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 10,
    marginTop: 12,
  },

  contactTypeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    marginTop: 2,
    marginBottom: 15,
  },

  contactTypeText: {
    color: "#A5B1AA",
    fontSize: 13,
    fontWeight: "700",
  },

  contactTypeTextActive: {
    color: GREEN,
    textDecorationLine: "underline",
  },

  contactSeparator: {
    color: "#82908A",
    fontSize: 14,
  },

  contactInputContainer: {
    height: 55,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 17,
    backgroundColor: "rgba(35,75,60,0.30)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.30)",
    borderRadius: 14,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },

  contactInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
    height: "100%",
    paddingHorizontal: 0,
    margin: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
  },

  inputContainer: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 17,
    backgroundColor: "rgba(35,75,60,0.30)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.30)",
    borderRadius: 14,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },

  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    height: "100%",
    paddingLeft: 12,
    paddingRight: 5,
    margin: 0,
    borderWidth: 0,
    borderColor: "transparent",
    backgroundColor: "transparent",
  },

  hint: {
    color: "#82908A",
    fontSize: 11,
    marginTop: 9,
    marginBottom: 8,
  },

  matchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 10,
  },

  matchText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "600",
  },

  errorText: {
    color: "#FF6B6B",
    fontSize: 12,
    marginTop: 12,
    fontWeight: "600",
  },

  securityCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    backgroundColor: "rgba(35,75,60,0.35)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.25)",
    borderRadius: 15,
    padding: 16,
    marginTop: 30,
  },

  securityTitle: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 5,
  },

  securityText: {
    color: "#A5B1AA",
    fontSize: 11,
    lineHeight: 17,
  },

  buttonWrapper: {
    marginTop: 30,
    borderRadius: 15,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 15,
    elevation: 10,
  },

  button: {
    height: 56,
    borderRadius: 15,
    backgroundColor: GREEN,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  buttonText: {
    color: "#101A13",
    fontSize: 14,
    fontWeight: "800",
  },

  footer: {
    color: "#82908A",
    fontSize: 10,
    textAlign: "center",
    marginTop: 25,
  },

  successContainer: {
    flex: 1,
    backgroundColor: BG,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  successIconCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(57,239,117,0.12)",
    borderWidth: 3,
    borderColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 35,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 25,
    elevation: 15,
  },

  successHeading: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 15,
  },

  successSubtitle: {
    color: "#A5B1AA",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 25,
  },

  successDetails: {
    width: "100%",
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.3)",
    borderRadius: 15,
    padding: 16,
    marginBottom: 20,
  },

  successDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },

  successDetailLabel: {
    color: "#A5B1AA",
    fontSize: 10,
    marginBottom: 4,
  },

  successDetailValue: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  loginInformation: {
    color: "#A5B1AA",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginBottom: 25,
  },

  successButtonWrapper: {
    width: "100%",
    borderRadius: 18,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 18,
    elevation: 12,
  },

  successButton: {
    height: 65,
    borderRadius: 18,
    backgroundColor: GREEN,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
  },

  successButtonText: {
    color: "#071B17",
    fontSize: 17,
    fontWeight: "800",
  },
});