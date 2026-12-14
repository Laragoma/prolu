import React, { useState, useRef } from "react";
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
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { sendResetOtp, verifyResetOtp } from "../src/services/api/auth";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  Mail,
  Lock,
  Zap,
  ArrowRight,
} from "lucide-react-native";

const GREEN = "#00F58A";
const DARK = "#071311";
const DARK_GREEN = "#061E19";
const CARD = "#0C2420";
const WHITE = "#FFFFFF";
const MUTED = "#A0B8AE";
const BORDER = "rgba(0,245,138,0.35)";

export default function ResetPasswordScreen() {
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [noAccount, setNoAccount] = useState(false);
  const [busy, setBusy] = useState(false);

  const otpInputRef = useRef<TextInput>(null);

  // MOBILE NUMBER / EMAIL INPUT
  const handleContactChange = (text: string) => {
    if (/[a-zA-Z@._+-]/.test(text)) {
      setContact(text);
    } else {
      const numbersOnly = text.replace(/[^0-9]/g, "").slice(0, 10);
      setContact(numbersOnly);
    }

    setOtpSent(false);
    setOtp("");
    setError("");
    setInfo("");
    setNoAccount(false);
  };

  const contactType = () => (contact.includes("@") ? "email" : "mobile");

  // SEND OTP (only works for registered accounts)
  const handleSendOTP = async () => {
    setError("");
    setInfo("");
    setNoAccount(false);

    const value = contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const isMobile = /^[6-9]\d{9}$/.test(value);

    if (!isEmail && !isMobile) {
      setError("Please enter a valid email address or 10-digit mobile number.");
      return;
    }

    setBusy(true);
    try {
      await sendResetOtp(value, contactType());
      setOtpSent(true);
      setOtp("");
      setInfo("OTP sent. It expires in 5 minutes.");
    } catch (e: any) {
      setError(e.message);
      setNoAccount(e.status === 404);
    } finally {
      setBusy(false);
    }
  };

  // OTP INPUT
  const handleOTPChange = (text: string) => {
    const digits = text.replace(/[^0-9]/g, "").slice(0, 6);
    setOtp(digits);
  };

  // VERIFY OTP
  const handleVerifyOTP = async () => {
    setError("");
    setInfo("");

    if (!otpSent) {
      setError("Please tap Send OTP first.");
      return;
    }

    if (otp.length !== 6) {
      setError("Please enter all 6 digits of the OTP.");
      return;
    }

    setBusy(true);
    try {
      const { resetToken } = await verifyResetOtp(contact.trim(), contactType(), otp);
      router.push({
        pathname: "/create-password",
        params: { mode: "reset", resetToken },
      });
    } catch (e: any) {
      setError(e.message);
      setOtp("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      <LinearGradient
        colors={[DARK, DARK_GREEN, DARK]}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* BACK BUTTON */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <ArrowLeft size={22} color={WHITE} />
            </TouchableOpacity>

            {/* LOGO */}
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <Zap size={34} color={GREEN} fill={GREEN} />
              </View>

              <Text style={styles.logoText}>
                EV<Text style={{ color: GREEN }}>Connect</Text>
              </Text>
            </View>

            {/* HEADING */}
            <View style={styles.headingContainer}>
              <Text style={styles.title}>Reset Password</Text>

              <Text style={styles.subtitle}>
                Enter your registered mobile number or email address
                to reset your password.
              </Text>
            </View>

            {/* MAIN CARD */}
            <View style={styles.card}>
              {/* MOBILE / EMAIL */}
              <Text style={styles.label}>
                Mobile Number or Email
              </Text>

              <View style={styles.inputContainer}>
                <Mail size={20} color={GREEN} />

                <TextInput
                  style={styles.input}
                  placeholder="Enter mobile number or email"
                  placeholderTextColor={MUTED}
                  value={contact}
                  onChangeText={handleContactChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  underlineColorAndroid="transparent"
                  selectionColor={GREEN}
                  autoComplete="off"
                />
              </View>

              {/* SEND OTP BUTTON */}
              <TouchableOpacity
                style={styles.sendOtpButton}
                onPress={handleSendOTP}
                disabled={busy}
                activeOpacity={0.8}
              >
                <Text style={styles.sendOtpText}>
                  {otpSent ? "Resend OTP" : "Send OTP"}
                </Text>

                <ArrowRight size={19} color={DARK} />
              </TouchableOpacity>

              {error !== "" && (
                <Text style={{ color: "#FF6B6B", marginVertical: 10 }}>{error}</Text>
              )}
              {info !== "" && (
                <Text style={{ color: GREEN, marginVertical: 10 }}>{info}</Text>
              )}
              {noAccount && (
                <TouchableOpacity onPress={() => router.push("/contact-details")}>
                  <Text style={{ color: GREEN, fontWeight: "700", marginBottom: 12 }}>
                    Create New Account →
                  </Text>
                </TouchableOpacity>
              )}

              {/* OTP SECTION */}
              <View style={styles.otpSection}>
                <Text style={styles.label}>Enter OTP</Text>

                {/* SIX OTP BOXES */}
                <TouchableOpacity
                  activeOpacity={1}
                  onPress={() => otpInputRef.current?.focus()}
                  style={styles.otpBoxesContainer}
                >
                  {Array.from({ length: 6 }).map((_, index) => {
                    const digit = otp[index] || "";
                    const isActive = index === otp.length;

                    return (
                      <View
                        key={index}
                        style={[
                          styles.otpBox,
                          isActive && styles.otpBoxActive,
                          digit !== "" && styles.otpBoxFilled,
                        ]}
                      >
                        <Text style={styles.otpDigit}>
                          {digit}
                        </Text>
                      </View>
                    );
                  })}

                  {/* INVISIBLE INPUT FOR OTP TYPING */}
                  <TextInput
                    ref={otpInputRef}
                    value={otp}
                    onChangeText={handleOTPChange}
                    keyboardType="number-pad"
                    maxLength={6}
                    autoFocus={false}
                    caretHidden={true}
                    selectionColor="transparent"
                    style={styles.hiddenOTPInput}
                    underlineColorAndroid="transparent"
                    textContentType="oneTimeCode"
                    autoComplete="sms-otp"
                  />
                </TouchableOpacity>

                <Text style={styles.helperText}>
                  Enter the 6-digit OTP sent to your mobile number or email.
                </Text>
              </View>

              {/* VERIFY OTP BUTTON */}
              <TouchableOpacity
                style={styles.verifyButton}
                onPress={handleVerifyOTP}
                disabled={busy}
                activeOpacity={0.8}
              >
                <Text style={styles.verifyButtonText}>
                  Verify OTP
                </Text>

                <ArrowRight size={20} color={DARK} />
              </TouchableOpacity>
            </View>

            {/* FOOTER */}
            <TouchableOpacity
              style={styles.loginLink}
              onPress={() => router.replace("/login")}
            >
              <Text style={styles.loginText}>
                Remember your password?{" "}
                <Text style={styles.loginHighlight}>
                  Login
                </Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: DARK,
  },

  gradient: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 15,
    paddingBottom: 30,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: CARD,
    alignItems: "center",
    justifyContent: "center",
  },

  logoContainer: {
    alignItems: "center",
    marginTop: 30,
    marginBottom: 28,
  },

  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: "#102B21",
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  logoText: {
    color: WHITE,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  headingContainer: {
    marginBottom: 26,
  },

  title: {
    color: WHITE,
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 10,
  },

  subtitle: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 22,
  },

  card: {
    backgroundColor: CARD,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: BORDER,
  },

  label: {
    color: WHITE,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },

  // OUTER BORDER ONLY
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: DARK_GREEN,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    paddingHorizontal: 15,
    height: 56,
    overflow: "hidden",
  },

  // REMOVE INNER BORDER AND WEB FOCUS OUTLINE
  input: {
    flex: 1,
    color: WHITE,
    fontSize: 14,
    marginLeft: 12,
    padding: 0,
    borderWidth: 0,
    borderBottomWidth: 0,
    backgroundColor: "transparent",
    includeFontPadding: false,
    outlineStyle: "none" as any,
    outlineWidth: 0 as any,
    shadowColor: "transparent",
  },

  sendOtpButton: {
    backgroundColor: GREEN,
    height: 52,
    borderRadius: 14,
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  sendOtpText: {
    color: DARK,
    fontSize: 15,
    fontWeight: "800",
  },

  otpSection: {
    marginTop: 26,
  },

  // OTP BOX ROW
  otpBoxesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative",
    gap: 8,
  },

  // INDIVIDUAL OTP BOX
  otpBox: {
    flex: 1,
    height: 55,
    borderRadius: 12,
    backgroundColor: DARK_GREEN,
    borderWidth: 1,
    borderColor: "rgba(0,245,138,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },

  otpBoxActive: {
    borderColor: GREEN,
    borderWidth: 1.5,
    shadowColor: GREEN,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },

  otpBoxFilled: {
    backgroundColor: "#10352A",
    borderColor: BORDER,
  },

  otpDigit: {
    color: WHITE,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },

  // TRANSPARENT INPUT THAT RECEIVES THE OTP
  hiddenOTPInput: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
    left: 0,
    top: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    outlineStyle: "none" as any,
  },

  helperText: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },

  verifyButton: {
    backgroundColor: GREEN,
    height: 56,
    borderRadius: 14,
    marginTop: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  verifyButtonText: {
    color: DARK,
    fontSize: 16,
    fontWeight: "800",
  },

  loginLink: {
    marginTop: 28,
    alignItems: "center",
  },

  loginText: {
    color: MUTED,
    fontSize: 14,
  },

  loginHighlight: {
    color: GREEN,
    fontWeight: "700",
  },
});