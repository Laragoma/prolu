import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { router } from "expo-router";
import {
  fetchSupplierApprovalStatus,
  login,
  setStoredAuthSession,
} from "../src/services/api/auth";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

import {
  Zap,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
} from "lucide-react-native";

// --------------------------------------------------
// ROUTES
// --------------------------------------------------

const ROUTES = {
  userDashboard: "/Users/(tabs)",

  supplierPending: "/Supplier/supplier-app-status",
  supplierDashboard: "/Supplier/(tabs)",

  // HOUSEHOLD SUPPLIER DASHBOARD
  householdSupplierDashboard: "/HouseholdSupplier",

  driverPending: "/Driver/driver-app-status",
  driverDashboard: "/Driver/(tabs)",
};

// --------------------------------------------------
// RESPONSE TYPES
// --------------------------------------------------

type AccountRole = "user" | "supplier" | "driver";

type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

// --------------------------------------------------
// LOGIN SCREEN
// --------------------------------------------------

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // --------------------------------------------------
  // SHOW ERROR MESSAGE
  // --------------------------------------------------

  const showLoginError = (message: string) => {
    setErrorMessage(message);
  };

  // --------------------------------------------------
  // NORMALIZE BACKEND ROLE
  // --------------------------------------------------

  const redirectAfterLogin = (
    role: AccountRole,
    approvalStatus?: ApprovalStatus
  ) => {
    // EV USER
    if (role === "user") {
      router.replace(ROUTES.userDashboard as any);
      return;
    }

    // COMMERCIAL SUPPLIER
    if (role === "supplier") {
      if (approvalStatus === "approved") {
        router.replace(ROUTES.supplierDashboard as any);
        return;
      }

      router.replace(ROUTES.supplierPending as any);
      return;
    }

    // DRIVER
    if (role === "driver") {
      if (approvalStatus === "approved") {
        router.replace(ROUTES.driverDashboard as any);
        return;
      }

      router.replace(ROUTES.driverPending as any);
      return;
    }
  };

  // --------------------------------------------------
  // LOGIN API
  // --------------------------------------------------

  const handleLogin = async () => {
    if (isLoading) return;

    const identifier = email.trim();

    if (!identifier || !password.trim()) {
      showLoginError(
        "Please enter your email/mobile number and password."
      );
      return;
    }

    setErrorMessage("");
    setIsLoading(true);

    try {
      const { accessToken, user } = await login(
        identifier,
        password
      );

      const loginUser = user as any;

      // --------------------------------------------------
      // EV USER LOGIN
      // --------------------------------------------------

      if (loginUser.accountType === "EV User") {
        await setStoredAuthSession(accessToken, loginUser);

        redirectAfterLogin("user");
      }

      // --------------------------------------------------
      // HOUSEHOLD SUPPLIER LOGIN
      // --------------------------------------------------

      else if (
        loginUser.accountType === "Household Supplier" ||
        (
          loginUser.accountType === "Supplier" &&
          [
            loginUser.supplierType,
            loginUser.supplierCategory,
            loginUser.businessType,
            loginUser.registrationType,
          ].some(
            (value: any) =>
              String(value ?? "").trim().toLowerCase() ===
              "household"
          )
        )
      ) {
        await setStoredAuthSession(accessToken, loginUser);

        router.replace(
          ROUTES.householdSupplierDashboard as any
        );
      }

      // --------------------------------------------------
      // COMMERCIAL SUPPLIER LOGIN
      // --------------------------------------------------

      else if (loginUser.accountType === "Supplier") {
        const rawStatus = String(
          loginUser.approvalStatus ??
            (await fetchSupplierApprovalStatus(accessToken))
        )
          .trim()
          .toLowerCase();

        const approvalStatus: ApprovalStatus =
          rawStatus === "approved" || rawStatus === "verified"
            ? "approved"
            : rawStatus === "rejected"
              ? "rejected"
              : rawStatus === "suspended"
                ? "suspended"
                : "pending";

        await setStoredAuthSession(accessToken, {
          ...loginUser,
          approvalStatus: rawStatus,
        });

        redirectAfterLogin(
          "supplier",
          approvalStatus
        );
      }

      // --------------------------------------------------
      // DRIVER LOGIN
      // --------------------------------------------------

      else {
        await setStoredAuthSession(accessToken, loginUser);

        redirectAfterLogin(
          "driver",
          loginUser.approvalStatus === "approved" ||
            loginUser.approvalStatus === "verified"
            ? "approved"
            : "pending"
        );
      }
    } catch (error: any) {
      console.error("LOGIN ERROR:", error);

      showLoginError(
        error?.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // --------------------------------------------------
  // FORGOT PASSWORD
  // --------------------------------------------------

  const handleForgotPassword = () => {
    router.push("/reset-password");
  };

  // --------------------------------------------------
  // CREATE ACCOUNT
  // --------------------------------------------------

  const handleCreateAccount = () => {
    router.push("/contact-details");
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#071B17"
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* BACK BUTTON */}

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/welcome?stay=true" as any);
              }
            }}
            disabled={isLoading}
          >
            <ArrowLeft size={22} color="#FFFFFF" />
          </TouchableOpacity>

          {/* BRAND */}

          <View style={styles.brandContainer}>
            <View style={styles.logo}>
              <Zap
                size={30}
                color="#101A13"
                fill="#101A13"
              />
            </View>

            <Text style={styles.brandName}>Velocity</Text>
          </View>

          {/* WELCOME ICON */}

          <View style={styles.iconContainer}>
            <BlurView
              intensity={35}
              tint="dark"
              style={styles.iconCircle}
            >
              <Zap
                size={38}
                color="#39EF75"
                fill="#39EF75"
              />
            </BlurView>
          </View>

          {/* HEADING */}

          <Text style={styles.heading}>Welcome Back</Text>

          <Text style={styles.subtitle}>
            Sign in to continue your EV journey.
          </Text>

          {/* FORM */}

          <View style={styles.form}>
            {/* EMAIL */}

            <Text style={styles.label}>
              EMAIL OR MOBILE NUMBER
            </Text>

            <BlurView
              intensity={30}
              tint="dark"
              style={styles.inputContainer}
            >
              <Mail size={19} color="#8E9B95" />

              <TextInput
                style={styles.input}
                placeholder="Enter your email or mobile number"
                placeholderTextColor="#82908A"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!isLoading}
                returnKeyType="next"
              />
            </BlurView>

            {/* PASSWORD */}

            <View style={styles.passwordLabelRow}>
              <Text style={styles.label}>PASSWORD</Text>

              <TouchableOpacity
                onPress={handleForgotPassword}
                activeOpacity={0.7}
                disabled={isLoading}
              >
                <Text style={styles.forgotText}>
                  Forgot password?
                </Text>
              </TouchableOpacity>
            </View>

            <BlurView
              intensity={30}
              tint="dark"
              style={styles.inputContainer}
            >
              <Lock size={19} color="#8E9B95" />

              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#82908A"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!isLoading}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
                disabled={isLoading}
              >
                {showPassword ? (
                  <EyeOff size={20} color="#8E9B95" />
                ) : (
                  <Eye size={20} color="#8E9B95" />
                )}
              </TouchableOpacity>
            </BlurView>

            {/* ERROR MESSAGE */}

            {errorMessage !== "" && (
              <Text style={{ color: "#FF6B6B", marginTop: 12 }}>
                {errorMessage}
              </Text>
            )}

            {/* LOGIN BUTTON */}

            <TouchableOpacity
              style={[
                styles.loginButtonWrapper,
                isLoading && styles.disabledButton,
              ]}
              activeOpacity={0.85}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <LinearGradient
                colors={["#55FFA0", "#39EF75", "#16C95B"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.loginButton}
              >
                {isLoading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator
                      size="small"
                      color="#101A13"
                    />

                    <Text style={styles.loginButtonText}>
                      Signing In...
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.loginButtonText}>
                      Log In
                    </Text>

                    <ArrowRight
                      size={21}
                      color="#101A13"
                      style={styles.buttonArrow}
                    />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* DIVIDER */}

          <View style={styles.dividerContainer}>
            <View style={styles.divider} />

            <Text style={styles.orText}>OR</Text>

            <View style={styles.divider} />
          </View>

          {/* CREATE ACCOUNT */}

          <BlurView
            intensity={30}
            tint="dark"
            style={styles.createButton}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleCreateAccount}
              style={styles.createButtonInner}
              disabled={isLoading}
            >
              <Text style={styles.createButtonText}>
                Create New Account
              </Text>
            </TouchableOpacity>
          </BlurView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071B17",
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 30,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "rgba(35,75,60,0.35)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.35)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#39EF75",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
    marginTop: 18,
  },

  logo: {
    width: 42,
    height: 42,
    backgroundColor: "#39EF75",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 14,
    elevation: 10,
  },

  brandName: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
  },

  iconContainer: {
    alignItems: "center",
    marginTop: 36,
    marginBottom: 17,
  },

  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(35,75,60,0.4)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.5)",
    overflow: "hidden",
    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.6,
  },

  subtitle: {
    color: "#A5AEAA",
    fontSize: 13,
    textAlign: "center",
    marginTop: 9,
    marginBottom: 39,
  },

  form: {
    width: "100%",
  },

  label: {
    color: "#A5B1AA",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.7,
    marginBottom: 10,
  },

  inputContainer: {
    height: 55,
    borderRadius: 13,
    backgroundColor: "rgba(35,75,60,0.30)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.30)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 11,
    marginBottom: 25,
    overflow: "hidden",
    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },

  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
    height: "100%",
  },

  passwordLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  forgotText: {
    color: "#39EF75",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 10,
  },

  loginButtonWrapper: {
    borderRadius: 16,
    marginTop: 11,
    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 18,
    elevation: 12,
  },

  disabledButton: {
    opacity: 0.65,
  },

  loginButton: {
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
  },

  loginButtonText: {
    color: "#101A13",
    fontSize: 15,
    fontWeight: "800",
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  buttonArrow: {
    position: "absolute",
    right: 19,
  },

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 27,
    gap: 15,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(91,255,160,0.20)",
  },

  orText: {
    color: "#89958F",
    fontSize: 11,
  },

  createButton: {
    height: 55,
    borderRadius: 15,
    backgroundColor: "rgba(35,75,60,0.30)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.35)",
    overflow: "hidden",
  },

  createButtonInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },

  createButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});