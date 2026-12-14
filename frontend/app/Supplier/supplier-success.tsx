
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  CheckCircle2,
  Mail,
  ShieldCheck,
  Clock,
} from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { TouchableOpacity } from "react-native";

const GREEN = "#39EF75";

export default function SupplierSuccessScreen() {
  const params = useLocalSearchParams();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#191D1D" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>

          {/* Success icon */}
          <View style={styles.successIcon}>
            <CheckCircle2
              size={65}
              color={GREEN}
              strokeWidth={2}
            />
          </View>

          {/* Heading */}
          <Text style={styles.title}>
            Registration Successfully Submitted!
          </Text>

          <Text style={styles.subtitle}>
            Your Supplier registration has been submitted successfully.
          </Text>

          {/* Admin verification */}
          <View style={styles.infoCard}>
            <ShieldCheck size={26} color={GREEN} />

            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>
                Admin Verification
              </Text>

              <Text style={styles.infoDescription}>
                Your registration details and documents are
                currently under review by our Admin team.
              </Text>
            </View>
          </View>

          {/* Mail updates */}
          <View style={styles.infoCard}>
            <Mail size={26} color={GREEN} />

            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>
                Progress Will Be Shared Through Mail
              </Text>

              <Text style={styles.infoDescription}>
                Updates regarding your registration status,
                approval and next steps will be shared
                through your registered email address.
              </Text>
            </View>
          </View>

          {/* Next steps */}
          <View style={styles.infoCard}>
            <Clock size={26} color={GREEN} />

            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>
                What's Next?
              </Text>

              <Text style={styles.infoDescription}>
                Please wait for Admin approval. Once approved,
                you will receive an email with access to continue
                creating your account password.
              </Text>
            </View>
          </View>

          {/* Continue to create password */}
<TouchableOpacity
  style={styles.continueButton}
  onPress={() =>
    router.replace({ pathname: "/create-password", params })
  }
  activeOpacity={0.8}
>
  <Text style={styles.continueButtonText}>
    Create Password
  </Text>
</TouchableOpacity>

          {/* Footer */}
          <Text style={styles.footerMessage}>
            Thank you for joining EVConnect!
          </Text>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#191D1D",
  },

  scrollContent: {
    flexGrow: 1,
  },

  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    paddingVertical: 30,
  },

  successIcon: {
    alignItems: "center",
    marginBottom: 22,
  },

  title: {
    color: GREEN,
    fontSize: 25,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 12,
  },

  subtitle: {
    color: "#A5B1AA",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 28,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#222C28",
    borderWidth: 1,
    borderColor: "#35423C",
    borderRadius: 17,
    padding: 17,
    marginBottom: 15,
    gap: 13,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 7,
  },

  infoDescription: {
    color: "#A5B1AA",
    fontSize: 13,
    lineHeight: 21,
  },
continueButton: {
  backgroundColor: "#55B96B",
  paddingVertical: 16,
  borderRadius: 14,
  alignItems: "center",
  marginTop: 12,
  marginBottom: 15,
},

continueButtonText: {
  color: "#FFFFFF",
  fontSize: 15,
  fontWeight: "800",
},
  footerMessage: {
    color: "#A5B1AA",
    textAlign: "center",
    marginTop: 12,
    fontSize: 13,
  },
});
