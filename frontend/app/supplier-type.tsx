import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { router, useLocalSearchParams } from "expo-router";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  House,
  Zap,
  CheckCircle2,
} from "lucide-react-native";

const GREEN = "#39EF75";

export default function SupplierTypeScreen() {
  const params = useLocalSearchParams<{
    accountType?: string | string[];
    mobile?: string | string[];
    email?: string | string[];
    verified?: string | string[];
  }>();

  const getParam = (
    value?: string | string[]
  ): string => {
    return Array.isArray(value) ? value[0] || "" : value || "";
  };

  const mobile = getParam(params.mobile);
  const email = getParam(params.email);
  const verified = getParam(params.verified);

  // COMMON SUPPLIER PARAMETERS
  const supplierParams = {
    accountType: "Supplier",
    mobile,
    email,
    verified,
  };

  // COMMERCIAL SUPPLIER NAVIGATION
  const handleCommercialSupplier = () => {
    router.push({
      pathname: "/Supplier/supplier_registration",
      params: {
        ...supplierParams,
        supplierType: "Commercial",
      },
    });
  };

  // HOUSEHOLD SUPPLIER NAVIGATION
  const handleHouseholdSupplier = () => {
    router.push({
      pathname: "/Supplier/household_registration",
      params: {
        ...supplierParams,
        supplierType: "Household",
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#191D1D"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <ArrowLeft size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.logoButton}>
            <Zap size={23} color={GREEN} fill={GREEN} />
          </View>
        </View>

        {/* HEADING */}
        <View style={styles.headingContainer}>
          <Text style={styles.heading}>
            Supplier <Text style={styles.greenText}>Type</Text>
          </Text>

          <Text style={styles.subtitle}>
            Choose the type of supplier account you want to
            register with EVConnect.
          </Text>
        </View>

        {/* SUPPLIER OPTIONS */}
        <View style={styles.cardsContainer}>

          {/* COMMERCIAL SUPPLIER */}
          <TouchableOpacity
            style={styles.accountCard}
            activeOpacity={0.82}
            onPress={handleCommercialSupplier}
          >
            <View style={styles.cardTop}>
              <View style={styles.iconBox}>
                <Building2
                  size={34}
                  color={GREEN}
                  strokeWidth={2.3}
                />
              </View>

              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>
                  Commercial Supplier
                </Text>

                <Text style={styles.cardDescription}>
                  Register commercial EV charging stations,
                  businesses and public charging facilities.
                </Text>
              </View>
            </View>

            <View style={styles.cardBottom}>
              <Text style={styles.selectText}>
                Continue with Commercial
              </Text>

              <ArrowRight
                size={25}
                color={GREEN}
                strokeWidth={2.7}
              />
            </View>
          </TouchableOpacity>

          {/* HOUSEHOLD SUPPLIER */}
          <TouchableOpacity
            style={styles.accountCard}
            activeOpacity={0.82}
            onPress={handleHouseholdSupplier}
          >
            <View style={styles.cardTop}>
              <View style={styles.iconBox}>
                <House
                  size={34}
                  color={GREEN}
                  strokeWidth={2.3}
                />
              </View>

              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>
                  Household Supplier
                </Text>

                <Text style={styles.cardDescription}>
                  Register your home charging facility and
                  make your EV charging point available to
                  other EV users.
                </Text>
              </View>
            </View>

            <View style={styles.cardBottom}>
              <Text style={styles.selectText}>
                Continue with Household
              </Text>

              <ArrowRight
                size={25}
                color={GREEN}
                strokeWidth={2.7}
              />
            </View>
          </TouchableOpacity>

        </View>

        {/* INFORMATION CARD */}
        <View style={styles.infoCard}>
          <CheckCircle2 size={23} color={GREEN} />

          <Text style={styles.infoText}>
            Select the supplier category that best describes
            your EV charging facility.
          </Text>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Zap size={17} color={GREEN} fill={GREEN} />

          <Text style={styles.footerText}>
            Powering every journey, together.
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
    paddingHorizontal: 23,
    paddingTop: 12,
    paddingBottom: 30,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#252E2B",
    borderWidth: 1,
    borderColor: "#35423C",
    alignItems: "center",
    justifyContent: "center",
  },

  logoButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#252E2B",
    alignItems: "center",
    justifyContent: "center",
  },

  headingContainer: {
    marginTop: 38,
    marginBottom: 32,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "900",
    letterSpacing: -1,
  },

  greenText: {
    color: GREEN,
  },

  subtitle: {
    color: "#A5AEAA",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 11,
  },

  cardsContainer: {
    gap: 20,
  },

  accountCard: {
    backgroundColor: "#222C28",
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#35423C",
    padding: 18,
    minHeight: 205,
    justifyContent: "space-between",
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 15,
  },

  iconBox: {
    width: 65,
    height: 65,
    borderRadius: 19,
    backgroundColor: "#214C35",
    alignItems: "center",
    justifyContent: "center",
  },

  cardText: {
    flex: 1,
    paddingTop: 5,
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
  },

  cardDescription: {
    color: "#A5B1AA",
    fontSize: 13,
    lineHeight: 21,
  },

  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#35423C",
    paddingTop: 15,
    marginTop: 20,
  },

  selectText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "800",
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#202A26",
    borderRadius: 16,
    padding: 16,
    marginTop: 27,
    gap: 13,
  },

  infoText: {
    color: "#A5B1AA",
    fontSize: 12,
    lineHeight: 19,
    flex: 1,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    marginTop: 35,
  },

  footerText: {
    color: "#78857E",
    fontSize: 12,
  },
});