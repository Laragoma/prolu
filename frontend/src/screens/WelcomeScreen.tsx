import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  StatusBar,
  Dimensions,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

import {
  Zap,
  MapPin,
  CarFront,
  ArrowRight,
} from "lucide-react-native";
import { validateStoredAuthSession } from "../services/api/auth";

const { width } = Dimensions.get("window");

export default function WelcomeScreen() {
  const params = useLocalSearchParams<{ stay?: string | string[] }>();
  const shouldStay = (Array.isArray(params.stay) ? params.stay[0] : params.stay) === "true";

  useEffect(() => {
    if (shouldStay) return;
    let active = true;
    validateStoredAuthSession()
      .then((session) => {
        if (!active || !session) return;
        const accountType = String(session.user.accountType || "").trim().toLowerCase();
        if (accountType === "ev user" || accountType === "user" || accountType === "customer") {
          router.replace("/Users/(tabs)" as any);
        } else if (accountType === "supplier" || accountType === "vendor") {
          if (!session.verifiedOnline) return;
          const status = String(session.user.approvalStatus || "").trim().toLowerCase();
          router.replace(
            (status === "approved" || status === "verified"
              ? "/Supplier/(tabs)"
              : "/Supplier/supplier-app-status") as any
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [shouldStay]);
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#071B17"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.logo}>
            <Zap
              size={29}
              color="#101A13"
              fill="#101A13"
            />
          </View>

          <Text style={styles.brand}>Velocity</Text>
        </View>

        {/* HERO IMAGE */}
        <View style={styles.heroContainer}>
          <Image
            source={require("../../assets/ev-hero.png")}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        {/* HEADLINE */}
        <View style={styles.headingContainer}>
          <Text style={styles.heading}>
            Charge Anywhere.
          </Text>

          <Text style={styles.headingGreen}>
            Drive Everywhere.
          </Text>
        </View>

        {/* DESCRIPTION */}
        <Text style={styles.description}>
          Charge your electric vehicle with confidence
          wherever life takes you. Discover smart charging
          solutions for home, office and public locations.
        </Text>

        {/* FEATURE CARDS */}
        <View style={styles.featuresContainer}>
          <BlurView
            intensity={35}
            tint="dark"
            style={styles.featureCard}
          >
            <View style={styles.featureContent}>
              <Zap
                size={27}
                color="#39EF75"
                fill="#39EF75"
              />

              <Text style={styles.featureText}>
                Smart{"\n"}Charging
              </Text>
            </View>
          </BlurView>

          <BlurView
            intensity={35}
            tint="dark"
            style={styles.featureCard}
          >
            <View style={styles.featureContent}>
              <MapPin
                size={27}
                color="#39EF75"
              />

              <Text style={styles.featureText}>
                Nearby{"\n"}Stations
              </Text>
            </View>
          </BlurView>

          <BlurView
            intensity={35}
            tint="dark"
            style={styles.featureCard}
          >
            <View style={styles.featureContent}>
              <CarFront
                size={27}
                color="#39EF75"
              />

              <Text style={styles.featureText}>
                Easy{"\n"}Access
              </Text>
            </View>
          </BlurView>
        </View>

        {/* GET STARTED BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push("/login")}
          style={styles.primaryButtonWrapper}
        >
          <LinearGradient
            colors={["#55FFA0", "#39EF75", "#16C95B"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>
              Get Started
            </Text>

            <ArrowRight
              size={24}
              color="#101A13"
              strokeWidth={2.5}
            />
          </LinearGradient>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#071B17",
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 25,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    gap: 13,
  },

  logo: {
    width: 49,
    height: 49,
    backgroundColor: "#39EF75",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 16,
    elevation: 12,
  },

  brand: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -1,
  },

  // HERO IMAGE
  heroContainer: {
    width: "100%",
    height: width * 0.83,
    maxHeight: 355,
    borderRadius: 25,
    overflow: "hidden",
    backgroundColor: "#122D25",
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.65)",
    marginBottom: 27,

    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
  },

  heroImage: {
    width: "100%",
    height: "100%",
  },

  // HEADINGS
  headingContainer: {
    marginBottom: 13,
  },

  heading: {
    fontSize: 31,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -1.2,
  },

  headingGreen: {
    fontSize: 31,
    fontWeight: "800",
    color: "#39EF75",
    letterSpacing: -1.2,
    marginTop: 2,
    textShadowColor: "rgba(57,239,117,0.4)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },

  // DESCRIPTION
  description: {
    color: "#A5AEAA",
    fontSize: 14,
    lineHeight: 23,
    marginBottom: 23,
  },

  // FEATURE CARDS
  featuresContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 25,
  },

  featureCard: {
    flex: 1,
    minHeight: 103,
    backgroundColor: "rgba(35,75,60,0.35)",
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "rgba(91,255,160,0.4)",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    overflow: "hidden",

    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 9,
  },

  featureContent: {
    flex: 1,
    width: "100%",
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },

  featureText: {
    color: "#E8F0EB",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 17,
  },

  // PRIMARY BUTTON
  primaryButtonWrapper: {
    borderRadius: 35,
    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 20,
    elevation: 14,
  },

  primaryButton: {
    height: 62,
    borderRadius: 35,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
  },

  primaryButtonText: {
    color: "#101A13",
    fontSize: 17,
    fontWeight: "800",
  },
});