import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  Keyboard,
  ScrollView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { sendOtp } from "../src/services/api/auth";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Mail,
  Phone,
} from "lucide-react-native";

const GREEN = "#39EF75";

export default function ContactDetails() {
  const [contactType, setContactType] = useState<"mobile" | "email">("mobile");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const [sending, setSending] = useState(false);

  const handleContinue = async () => {
    Keyboard.dismiss();
    setError("");

    let enteredContact = "";

    if (contactType === "mobile") {
      const cleanedMobile = mobile.replace(/\D/g, "");

      if (!/^[6-9]\d{9}$/.test(cleanedMobile)) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }

      enteredContact = "+91" + cleanedMobile;
    } else {
      const cleanedEmail = email.trim().toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(cleanedEmail)) {
        setError("Please enter a valid email address.");
        return;
      }

      enteredContact = cleanedEmail;
    }

    setSending(true);
    try {
      await sendOtp(enteredContact, contactType);
    } catch (e: any) {
      setError(e.message);
      return;
    } finally {
      setSending(false);
    }

    router.push({
      pathname: "/otp-verification",
      params: {
        contact: enteredContact,
        contactType,
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071B17" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* BACK BUTTON */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ArrowLeft size={22} color="#FFFFFF" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <ShieldCheck size={38} color={GREEN} />
          </View>

          <Text style={styles.heading}>
            Verify <Text style={styles.greenText}>Your Account</Text>
          </Text>

          <Text style={styles.description}>
            Enter your mobile number or email address to receive an OTP.
          </Text>
        </View>

        {/* CONTACT TYPE SELECTOR */}
        <Text style={styles.label}>Choose Verification Method</Text>

        <View style={styles.selectorContainer}>
          {/* MOBILE */}
          <TouchableOpacity
            style={[
              styles.selectorButton,
              contactType === "mobile" && styles.selectedButton,
            ]}
            onPress={() => {
              setContactType("mobile");
              setError("");
            }}
            activeOpacity={0.7}
          >
            <Phone
              size={20}
              color={contactType === "mobile" ? GREEN : "#A5B5AD"}
            />

            <Text
              style={[
                styles.selectorText,
                contactType === "mobile" && styles.selectedText,
              ]}
            >
              Mobile
            </Text>
          </TouchableOpacity>

          {/* EMAIL */}
          <TouchableOpacity
            style={[
              styles.selectorButton,
              contactType === "email" && styles.selectedButton,
            ]}
            onPress={() => {
              setContactType("email");
              setError("");
            }}
            activeOpacity={0.7}
          >
            <Mail
              size={20}
              color={contactType === "email" ? GREEN : "#A5B5AD"}
            />

            <Text
              style={[
                styles.selectorText,
                contactType === "email" && styles.selectedText,
              ]}
            >
              Email
            </Text>
          </TouchableOpacity>
        </View>

        {/* INPUT LABEL */}
        <Text style={styles.label}>
          {contactType === "mobile" ? "Mobile Number" : "Email Address"}
        </Text>

        {/* MOBILE INPUT */}
        {contactType === "mobile" ? (
          <View style={styles.mobileInputContainer}>
            <Text style={styles.countryCode}>+91</Text>

            <TextInput
              style={styles.mobileInput}
              value={mobile}
              onChangeText={(value) => {
                setMobile(value.replace(/\D/g, "").slice(0, 10));
                setError("");
              }}
              placeholder="Enter 10-digit mobile number"
              placeholderTextColor="#83958C"
              keyboardType="number-pad"
              maxLength={10}
              underlineColorAndroid="transparent"
            />
          </View>
        ) : (
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setError("");
            }}
            placeholder="Enter your email address"
            placeholderTextColor="#83958C"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        )}

        {/* ERROR */}
        {error !== "" && <Text style={styles.errorText}>{error}</Text>}

        {/* INFO */}
        <View style={styles.infoBox}>
          <ShieldCheck size={20} color={GREEN} />

          <Text style={styles.infoText}>
            We will send a 6-digit code to verify this contact.
          </Text>
        </View>

        {/* CONTINUE BUTTON */}
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
          disabled={sending}
          activeOpacity={0.8}
        >
          <Text style={styles.continueText}>{sending ? "Sending..." : "Continue to OTP"}</Text>
          <ArrowRight size={20} color="#071B17" />
        </TouchableOpacity>

        {/* FOOTER */}
        <Text style={styles.footer}>
          EVConnect • Secure account verification
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071B17",
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 30,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
    gap: 8,
  },

  backText: {
    color: "#FFFFFF",
    fontSize: 15,
  },

  header: {
    alignItems: "center",
    marginBottom: 35,
  },

  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "rgba(57,239,117,0.12)",
    borderWidth: 1,
    borderColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
  },

  greenText: {
    color: GREEN,
  },

  description: {
    color: "#C2D1CA",
    fontSize: 14,
    textAlign: "center",
    marginTop: 14,
    lineHeight: 22,
  },

  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 12,
  },

  selectorContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 28,
  },

  selectorButton: {
    flex: 1,
    height: 55,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#36564A",
    backgroundColor: "rgba(255,255,255,0.04)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  selectedButton: {
    borderColor: GREEN,
    backgroundColor: "rgba(57,239,117,0.10)",
  },

  selectorText: {
    color: "#A5B5AD",
    fontSize: 15,
    fontWeight: "600",
  },

  selectedText: {
    color: GREEN,
  },

  mobileInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#68CBA0",
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    height: 58,
    paddingHorizontal: 15,
  },

  countryCode: {
    color: GREEN,
    fontSize: 16,
    fontWeight: "700",
    marginRight: 12,
    borderRightWidth: 1,
    borderRightColor: "#45685A",
    paddingRight: 12,
  },

  // INNER BORDER REMOVED
  mobileInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 15,
    borderWidth: 0,
    outlineWidth: 0,
    backgroundColor: "transparent",
    paddingVertical: 0,
    paddingHorizontal: 0,
    margin: 0,
    ...(Platform.OS === "web"
      ? ({ outlineStyle: "none" } as any)
      : {}),
  },

  input: {
    height: 58,
    borderWidth: 1,
    borderColor: "#68CBA0",
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 16,
    color: "#FFFFFF",
    fontSize: 15,
  },

  errorText: {
    color: "#FF7777",
    fontSize: 13,
    marginTop: 10,
  },

  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 12,
    padding: 15,
    marginTop: 28,
  },

  infoText: {
    color: "#C4D5CD",
    fontSize: 12,
    lineHeight: 19,
    flex: 1,
  },

  continueButton: {
    height: 58,
    backgroundColor: GREEN,
    borderRadius: 13,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginTop: 28,
  },

  continueText: {
    color: "#071B17",
    fontSize: 16,
    fontWeight: "800",
  },

  footer: {
    color: "#91A69B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 30,
  },
});