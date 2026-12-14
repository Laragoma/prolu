import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

const GREEN = "#39EF75";

const termsData: Record<
  string,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  user: {
    title: "EV User Terms & Conditions",
    subtitle: "Terms applicable to registered EV users.",
    sections: [
      {
        heading: "1. Account Registration",
        body: "You must provide accurate personal, contact and vehicle information. You must be at least 18 years old to register.",
      },
      {
        heading: "2. Account Security",
        body: "You are responsible for maintaining the confidentiality of your account credentials and activities performed through your account.",
      },
      {
        heading: "3. Charging Services",
        body: "Charging station availability, pricing and operating hours may change. Verify the details before booking or using a charging station.",
      },
      {
        heading: "4. Payments",
        body: "You agree to pay the applicable charging fees and other charges displayed during the transaction.",
      },
      {
        heading: "5. User Responsibilities",
        body: "You must use charging facilities safely, follow station instructions and avoid unauthorized use.",
      },
      {
        heading: "6. Personal Information",
        body: "Your information will be handled according to the platform's applicable privacy policy.",
      },
      {
        heading: "7. Account Suspension",
        body: "Accounts may be restricted for fraudulent activity, misuse or violation of platform policies.",
      },
    ],
  },

  supplier: {
    title: "Supplier Terms & Conditions",
    subtitle: "Terms applicable to EV charging station suppliers.",
    sections: [
      {
        heading: "1. Business Registration",
        body: "Suppliers must provide accurate business information, valid identification and applicable business registration documents.",
      },
      {
        heading: "2. Ownership & Authorization",
        body: "You must own or have authorization to operate and list the charging station and its equipment.",
      },
      {
        heading: "3. Charger Information",
        body: "Charger type, connector type, power capacity, availability and pricing must be accurate and regularly updated.",
      },
      {
        heading: "4. Safety & Maintenance",
        body: "Suppliers are responsible for maintaining their charging equipment and ensuring compliance with applicable safety requirements.",
      },
      {
        heading: "5. Pricing & Settlements",
        body: "Applicable pricing and settlement information must be accurate. Settlements are subject to verification and applicable platform policies.",
      },
      {
        heading: "6. Document Verification",
        body: "Submitted Aadhaar, business and ownership documents may be reviewed for verification. False or misleading documents may result in rejection.",
      },
      {
        heading: "7. Suspension",
        body: "The platform may suspend listings for fraudulent information, safety violations or misuse.",
      },
    ],
  },

  driver: {
    title: "Driver Terms & Conditions",
    subtitle: "Terms applicable to registered drivers.",
    sections: [
      {
        heading: "1. Eligibility",
        body: "Drivers must be at least 18 years old and provide valid personal information and identification.",
      },
      {
        heading: "2. Driving License",
        body: "Drivers must possess a valid driving license and submit accurate license details and supporting documents.",
      },
      {
        heading: "3. Identity Verification",
        body: "Aadhaar and other submitted identity documents may be reviewed for identity verification.",
      },
      {
        heading: "4. Payment Details",
        body: "Drivers must provide accurate UPI or bank account details. Payment information may be subject to verification before settlements.",
      },
      {
        heading: "5. Driver Responsibilities",
        body: "Drivers must follow applicable traffic regulations, safety requirements and platform instructions.",
      },
      {
        heading: "6. Account Information",
        body: "All registration details must remain accurate and updated. Misleading or fraudulent information may result in account suspension.",
      },
      {
        heading: "7. Privacy",
        body: "Personal and payment information will be handled according to applicable privacy and data protection policies.",
      },
    ],
  },
};

export default function TermsScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();

  const accountType = Array.isArray(type) ? type[0] : type;
  const content = termsData[accountType || "user"] || termsData.user;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071B17" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Terms & Conditions</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleCard}>
          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.subtitle}>{content.subtitle}</Text>
        </View>

        {content.sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.heading}</Text>
            <Text style={styles.body}>{section.body}</Text>
          </View>
        ))}

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            By continuing with registration, you confirm that you have
            read and agree to the applicable Terms & Conditions.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071B17",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 22,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#244638",
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(35,75,60,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  content: {
    padding: 22,
    paddingBottom: 45,
  },

  titleCard: {
    padding: 17,
    borderRadius: 15,
    backgroundColor: "rgba(35,75,60,0.35)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.3)",
    marginBottom: 15,
  },

  title: {
    color: GREEN,
    fontSize: 22,
    fontWeight: "800",
  },

  subtitle: {
    color: "#A5B1AA",
    fontSize: 12,
    marginTop: 8,
    lineHeight: 19,
  },

  section: {
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(91,255,160,0.12)",
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 9,
  },

  body: {
    color: "#A5B1AA",
    fontSize: 13,
    lineHeight: 22,
  },

  notice: {
    marginTop: 22,
    padding: 15,
    borderRadius: 12,
    backgroundColor: "rgba(57,239,117,0.08)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.2)",
  },

  noticeText: {
    color: "#B6C5BC",
    fontSize: 12,
    lineHeight: 20,
  },
});