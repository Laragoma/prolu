
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  Keyboard,
  Modal,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";

import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Zap,
  CheckCircle2,
  X,
} from "lucide-react-native";
import { sendOtp, verifyOtp } from "../src/services/api/auth";

const GREEN = "#39EF75";

export default function OtpVerification() {
  const params = useLocalSearchParams<{
    contact?: string | string[];
    contactType?: string | string[];
  }>();

  const contact = Array.isArray(params.contact)
    ? params.contact[0]
    : params.contact || "";

  const contactType = Array.isArray(params.contactType)
    ? params.contactType[0]
    : params.contactType || "mobile";

  const [otp, setOtp] = useState("");
  const [seconds, setSeconds] = useState(60);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationToken, setVerificationToken] = useState("");

  // SUCCESS POPUP STATE
  const [successVisible, setSuccessVisible] = useState(false);

  const otpInputRef = useRef<TextInput>(null);

  // BACK TO CONTACT DETAILS
  const handleBack = () => {
    Keyboard.dismiss();
    router.back();
  };

  // TIMER
  useEffect(() => {
    if (seconds <= 0) return;

    const timer = setInterval(() => {
      setSeconds((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds]);

  // VERIFY OTP
  const handleVerify = async () => {
    Keyboard.dismiss();
    setError("");

    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      const result = await verifyOtp(contact, contactType, otp);
      setVerificationToken(result.verificationToken);
      // SHOW SUCCESS POPUP ON SAME OTP PAGE
      setSuccessVisible(true);
    } catch (e: any) {
      setLoading(false);
      setError(e.message);
      setOtp("");
      otpInputRef.current?.focus();
    }
  };

  // CONTINUE AFTER SUCCESS
  const handleContinue = () => {
    setSuccessVisible(false);
    setLoading(false);

    router.replace({
      pathname: "/account-type",
      params: {
        contact,
        contactType,
        verified: "true",
        verificationToken,
      },
    });
  };

  // RESEND OTP
  const handleResend = async () => {
    if (seconds > 0) return;

    try {
      await sendOtp(contact, contactType);
    } catch (e: any) {
      setError(e.message);
      return;
    }

    setOtp("");
    setError("");
    setSeconds(60);

    otpInputRef.current?.focus();
  };

  // MASK CONTACT
  const maskedContact =
    contactType === "email"
      ? contact
      : contact.length >= 4
      ? contact.slice(0, 3) + "******" + contact.slice(-2)
      : contact;

  // OTP INPUT
  const handleOTPChange = (value: string) => {
    const digits = value.replace(/[^0-9]/g, "").slice(0, 6);

    setOtp(digits);
    setError("");

    if (digits.length === 6) {
      Keyboard.dismiss();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071B17" />

      <View style={styles.content}>

        {/* BACK BUTTON */}

        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <ArrowLeft size={26} color={GREEN} strokeWidth={2.5} />
        </TouchableOpacity>

        {/* ICON */}

        <View style={styles.iconCircle}>
          <ShieldCheck size={38} color={GREEN} />
        </View>

        {/* HEADING */}

        <Text style={styles.heading}>
          OTP <Text style={styles.greenText}>Verification</Text>
        </Text>

        <Text style={styles.description}>
          Enter the 6-digit verification code sent to
        </Text>

        <Text style={styles.contact}>{maskedContact}</Text>

        {/* OTP LABEL */}

        <Text style={styles.inputLabel}>ENTER 6-DIGIT OTP</Text>

        {/* SIX OTP BOXES */}

        <TouchableOpacity
          activeOpacity={1}
          style={styles.otpContainer}
          onPress={() => otpInputRef.current?.focus()}
        >
          {Array.from({ length: 6 }).map((_, index) => {
            const digit = otp[index] || "";
            const active = index === otp.length && otp.length < 6;

            return (
              <View
                key={index}
                style={[
                  styles.otpBox,
                  active && styles.activeOtpBox,
                  digit !== "" && styles.filledOtpBox,
                ]}
              >
                <Text style={styles.otpDigit}>{digit}</Text>
              </View>
            );
          })}

          {/* HIDDEN INPUT */}

          <TextInput
            ref={otpInputRef}
            style={styles.hiddenInput}
            value={otp}
            onChangeText={handleOTPChange}
            keyboardType="number-pad"
            maxLength={6}
            caretHidden
            selectionColor={GREEN}
            editable={!loading}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            importantForAutofill="yes"
          />
        </TouchableOpacity>

        {/* ERROR */}

        {error !== "" && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        {/* RESEND OTP */}

        <View style={styles.resendContainer}>
          {seconds > 0 ? (
            <Text style={styles.timerText}>
              Resend OTP in{" "}
              <Text style={styles.greenText}>
                00:{String(seconds).padStart(2, "0")}
              </Text>
            </Text>
          ) : (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendText}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* VERIFY BUTTON */}

        <TouchableOpacity
          style={[
            styles.verifyButton,
            loading && styles.disabledButton,
          ]}
          onPress={handleVerify}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.verifyText}>
            {successVisible ? "Verified" : loading ? "Verifying..." : "Verify OTP"}
          </Text>

          {!loading && (
            <ArrowRight size={20} color="#071B17" />
          )}
        </TouchableOpacity>

        {/* DEMO INFO */}

        <View style={styles.infoBox}>
          <Zap size={18} color={GREEN} />

          <Text style={styles.infoText}>
            The code expires in 5 minutes. In local development
            without an SMS/email provider, it is printed in the
            backend terminal.
          </Text>
        </View>

        {/* FOOTER */}

        <Text style={styles.footer}>
          EVConnect • Secure account verification
        </Text>
      </View>

      {/* OTP SUCCESS POPUP */}

      <Modal
        visible={successVisible}
        transparent={true}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {}}
      >
        <View style={styles.modalOverlay}>

          <View style={styles.successCard}>

            {/* SUCCESS TICK */}

            <View style={styles.successIconCircle}>
              <CheckCircle2
                size={76}
                color={GREEN}
                strokeWidth={2}
              />
            </View>

            {/* SUCCESS HEADING */}

            <Text style={styles.successTitle}>
              OTP Verified Successfully!
            </Text>

            <Text style={styles.successDescription}>
              Your {contactType === "email" ? "email address" : "mobile number"} has been verified successfully.
              You can now continue to the next step.
            </Text>

            {/* VERIFIED STATUS */}

            <View style={styles.verifiedBadge}>
              <CheckCircle2 size={17} color={GREEN} />

              <Text style={styles.verifiedText}>
                Verification Completed
              </Text>
            </View>

            {/* CONTINUE BUTTON */}

            <TouchableOpacity
              style={styles.continueButton}
              activeOpacity={0.85}
              onPress={handleContinue}
            >
              <Text style={styles.continueButtonText}>
                Continue
              </Text>

              <ArrowRight size={21} color="#071B17" />
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071B17",
  },

  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    alignItems: "center",
  },

  backButton: {
    position: "absolute",
    top: 20,
    left: 24,
    width: 54,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: "rgba(57,239,117,0.08)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },

  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "rgba(57,239,117,0.12)",
    borderWidth: 1,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "800",
    marginBottom: 18,
  },

  greenText: {
    color: GREEN,
  },

  description: {
    color: "#D0DDD7",
    fontSize: 14,
    textAlign: "center",
  },

  contact: {
    color: GREEN,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 8,
    textAlign: "center",
  },

  inputLabel: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
    marginTop: 38,
    marginBottom: 18,
    alignSelf: "center",
  },

  otpContainer: {
    width: 320,
    maxWidth: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    alignSelf: "center",
    position: "relative",
  },

  otpBox: {
    width: 42,
    height: 58,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: "#27483A",
    backgroundColor: "rgba(255,255,255,0.06)",
    justifyContent: "center",
    alignItems: "center",
  },

  activeOtpBox: {
    borderColor: GREEN,
    backgroundColor: "rgba(57,239,117,0.10)",
  },

  filledOtpBox: {
    borderColor: GREEN,
    backgroundColor: "rgba(57,239,117,0.08)",
  },

  otpDigit: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
  },

  hiddenInput: {
    position: "absolute",
    left: 0,
    top: 0,
    width: "100%",
    height: 58,
    opacity: 0,
  },

  errorText: {
    color: "#FF7777",
    fontSize: 13,
    marginTop: 12,
    textAlign: "center",
  },

  resendContainer: {
    height: 65,
    justifyContent: "center",
  },

  timerText: {
    color: "#D0DDD7",
    fontSize: 13,
  },

  resendText: {
    color: GREEN,
    fontWeight: "800",
    fontSize: 14,
  },

  verifyButton: {
    width: "100%",
    height: 56,
    borderRadius: 13,
    backgroundColor: GREEN,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },

  disabledButton: {
    opacity: 0.6,
  },

  verifyText: {
    color: "#071B17",
    fontSize: 16,
    fontWeight: "800",
  },

  infoBox: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 12,
    padding: 14,
    marginTop: 24,
  },

  infoText: {
    color: "#C4D5CD",
    fontSize: 11,
    flex: 1,
    lineHeight: 17,
  },

  footer: {
    color: "#91A69B",
    fontSize: 11,
    marginTop: 28,
  },

  // SUCCESS POPUP STYLES

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },

  successCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#0B2920",
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: "rgba(57,239,117,0.45)",
    paddingHorizontal: 24,
    paddingVertical: 35,
    alignItems: "center",
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },

  successIconCircle: {
    width: 115,
    height: 115,
    borderRadius: 58,
    backgroundColor: "rgba(57,239,117,0.12)",
    borderWidth: 2,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },

  successTitle: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 14,
  },

  successDescription: {
    color: "#B8C9C0",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 22,
  },

  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(57,239,117,0.10)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.30)",
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 28,
  },

  verifiedText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "700",
  },

  continueButton: {
    width: "100%",
    height: 56,
    borderRadius: 14,
    backgroundColor: GREEN,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },

  continueButtonText: {
    color: "#071B17",
    fontSize: 16,
    fontWeight: "800",
  },
});
