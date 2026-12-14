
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
  Alert,
} from "react-native";

import { router } from "expo-router";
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
  Check,
  CarFront,
} from "lucide-react-native";

const GREEN = "#39EF75";
const BG = "#071B17";

export default function DriverLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const handleLogin = () => {
    const enteredEmail = email.trim().toLowerCase();
    const enteredPassword = password.trim();

    if (!enteredEmail || !enteredPassword) {
      Alert.alert(
        "Missing Information",
        "Please enter your email/mobile number and password."
      );
      return;
    }

    // Frontend demo credentials
    const DEMO_EMAIL = "driver@evconnect.com";
    const DEMO_PASSWORD = "Driver@123";

    if (
      enteredEmail === DEMO_EMAIL &&
      enteredPassword === DEMO_PASSWORD
    ) {
      Alert.alert(
        "Login Successful",
        "Welcome to the EVConnect Driver Portal!",
        [
          {
            text: "Continue",
            onPress: () => router.replace("/Driver/(tabs)" as any),
          },
        ]
      );
    } else {
      Alert.alert(
        "Login Failed",
        "Invalid email or password. Please try again."
      );
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      "Forgot Password",
      "Password recovery will be available after backend integration."
    );
  };

  const handleRegister = () => {
    router.push("/Driver/d_registration");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      <LinearGradient
        colors={["#071B17", "#0A1712", "#07110D"]}
        style={styles.background}
      >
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
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <ArrowLeft size={22} color="#FFFFFF" />
            </TouchableOpacity>

            {/* BRAND */}
            <View style={styles.brandContainer}>
              <View style={styles.logo}>
                <Zap size={27} color="#101A13" fill="#101A13" />
              </View>

              <Text style={styles.brandName}>EVConnect</Text>
            </View>

            {/* DRIVER VISUAL */}
            <View style={styles.visualCard}>
              <View style={styles.visualIcon}>
                <CarFront size={43} color={GREEN} />
                <View style={styles.smallZap}>
                  <Zap size={18} color={GREEN} fill={GREEN} />
                </View>
              </View>

              <Text style={styles.visualTitle}>
                DRIVE SMART.
              </Text>

              <Text style={styles.visualTitleGreen}>
                CHARGE GREEN.
              </Text>

              <Text style={styles.visualSubtitle}>
                Welcome to the future of electric mobility and smart driving.
              </Text>

              <Text style={styles.visualFooter}>
                SMART EV CHARGING NETWORK
              </Text>
            </View>

            {/* LOGIN HEADING */}
            <View style={styles.headingContainer}>
              <Text style={styles.heading}>Welcome Back!</Text>

              <Text style={styles.subtitle}>
                Login to your Driver Account
              </Text>
            </View>

            {/* LOGIN FORM */}
            <View style={styles.form}>
              {/* EMAIL */}
              <Text style={styles.label}>
                EMAIL / MOBILE NUMBER
              </Text>

              <BlurView
                intensity={30}
                tint="dark"
                style={styles.inputContainer}
              >
                <Mail size={19} color="#8E9B95" />

                <TextInput
                  style={styles.input}
                  placeholder="Enter email or mobile number"
                  placeholderTextColor="#82908A"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />
              </BlurView>

              {/* PASSWORD */}
              <View style={styles.passwordLabelRow}>
                <Text style={styles.label}>PASSWORD</Text>

                <TouchableOpacity onPress={handleForgotPassword}>
                  <Text style={styles.forgotText}>
                    Forgot Password?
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
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#8E9B95" />
                  ) : (
                    <Eye size={20} color="#8E9B95" />
                  )}
                </TouchableOpacity>
              </BlurView>

              {/* REMEMBER ME */}
              <TouchableOpacity
                style={styles.rememberRow}
                onPress={() => setRemember(!remember)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.checkbox,
                    remember && styles.checkboxSelected,
                  ]}
                >
                  {remember && (
                    <Check size={14} color="#071B17" />
                  )}
                </View>

                <Text style={styles.rememberText}>
                  Remember Me
                </Text>
              </TouchableOpacity>

              {/* LOGIN BUTTON */}
              <TouchableOpacity
                style={styles.loginButtonWrapper}
                activeOpacity={0.85}
                onPress={handleLogin}
              >
                <LinearGradient
                  colors={["#55FFA0", "#39EF75", "#16C95B"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.loginButton}
                >
                  <Text style={styles.loginButtonText}>
                    Login
                  </Text>

                  <ArrowRight
                    size={21}
                    color="#101A13"
                    style={styles.buttonArrow}
                  />
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* DIVIDER */}
            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.orText}>OR</Text>
              <View style={styles.divider} />
            </View>

            {/* REGISTER */}
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleRegister}
              activeOpacity={0.85}
            >
              <Text style={styles.createButtonText}>
                Register Now
              </Text>
            </TouchableOpacity>

            <View style={styles.registerTextContainer}>
              <Text style={styles.registerText}>
                Don't have an account?{" "}
              </Text>

              <TouchableOpacity onPress={handleRegister}>
                <Text style={styles.registerHighlight}>
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>

            {/* FOOTER */}
            <Text style={styles.footer}>
              Smart EV Charging Network Platform
            </Text>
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

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 35,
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
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
    marginTop: 18,
    marginBottom: 25,
  },

  logo: {
    width: 42,
    height: 42,
    backgroundColor: GREEN,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: GREEN,
    shadowOpacity: 0.7,
    shadowRadius: 14,
    elevation: 10,
  },

  brandName: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
  },

  visualCard: {
    backgroundColor: "rgba(35,75,60,0.22)",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.3)",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 30,
  },

  visualIcon: {
    width: 82,
    height: 70,
    borderRadius: 20,
    backgroundColor: "rgba(57,239,117,0.10)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  smallZap: {
    position: "absolute",
    right: 7,
    top: 5,
  },

  visualTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 1,
  },

  visualTitleGreen: {
    color: GREEN,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 1,
    marginTop: 3,
  },

  visualSubtitle: {
    color: "#A5B1AA",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 12,
  },

  visualFooter: {
    color: GREEN,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginTop: 17,
  },

  headingContainer: {
    alignItems: "center",
    marginBottom: 30,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
    textAlign: "center",
  },

  subtitle: {
    color: "#A5AEAA",
    fontSize: 13,
    textAlign: "center",
    marginTop: 9,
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
    marginBottom: 23,
    overflow: "hidden",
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
    color: GREEN,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 10,
  },

  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: -5,
    marginBottom: 22,
  },

  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxSelected: {
    backgroundColor: GREEN,
  },

  rememberText: {
    color: "#A5B1AA",
    fontSize: 12,
  },

  loginButtonWrapper: {
    borderRadius: 16,
    shadowColor: GREEN,
    shadowOpacity: 0.65,
    shadowRadius: 18,
    elevation: 12,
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
    alignItems: "center",
    justifyContent: "center",
  },

  createButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  registerTextContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  registerText: {
    color: "#A5B1AA",
    fontSize: 12,
  },

  registerHighlight: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "800",
  },

  footer: {
    color: "#82908A",
    fontSize: 10,
    textAlign: "center",
    marginTop: 28,
  },
});
