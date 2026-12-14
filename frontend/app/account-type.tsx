
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  Zap,
  CheckCircle2,
  Truck,
} from "lucide-react-native";

const GREEN = "#39EF75";

const accountTypes = [
  {
    id: "ev-user",
    title: "EV User",
    description:
      "Find nearby charging stations and book charging slots for your electric vehicle.",
    icon: CarFront,
  },
  {
    id: "supplier",
    title: "Supplier",
    description:
      "List and manage your commercial EV charging stations and grow your network.",
    icon: Zap,
  },
  {
    id: "driver",
    title: "Driver",
    description:
      "Discover available charging stations, navigate routes and charge your EV on the go.",
    icon: Truck,
  },
];

export default function AccountTypeScreen() {
  const params = useLocalSearchParams<{
    contact?: string | string[];
    contactType?: string | string[];
    verified?: string | string[];
    verificationToken?: string | string[];
  }>();

  const contact = Array.isArray(params.contact)
    ? params.contact[0]
    : params.contact || "";

  const contactType = Array.isArray(params.contactType)
    ? params.contactType[0]
    : params.contactType || "mobile";

  const verified = Array.isArray(params.verified)
    ? params.verified[0]
    : params.verified || "";

  const verificationToken = Array.isArray(params.verificationToken)
    ? params.verificationToken[0]
    : params.verificationToken || "";

  // ACCOUNT TYPE SELECTION
  const handleSelection = (accountType: string) => {
    const registrationParams = {
      accountType,
      mobile: contactType === "mobile" ? contact : "",
      email: contactType === "email" ? contact : "",
      verified,
      verificationToken,
    };

    // SUPPLIER NAVIGATION
    if (accountType === "Supplier") {
      router.push({
        pathname: "/supplier-type",
        params: registrationParams,
      });
    }

    // EV USER NAVIGATION (UNCHANGED)
    else if (accountType === "EV User") {
      router.push({
        pathname: "/Users/user_registration",
        params: registrationParams,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#191D1D" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <ArrowLeft size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.settingsButton}>
            <Zap size={23} color={GREEN} fill={GREEN} />
          </View>
        </View>

        <View style={styles.headingContainer}>
          <Text style={styles.heading}>
            Join <Text style={styles.greenText}>EVConnect</Text>
          </Text>

          <Text style={styles.subtitle}>
            How would you like to use the app?
          </Text>
        </View>

        <View style={styles.cardsContainer}>
          {accountTypes.map((item) => {
            const Icon = item.icon;
            const isDriver = item.id === "driver";

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.accountCard}
                activeOpacity={isDriver ? 1 : 0.82}
                disabled={isDriver}
                onPress={() => {
                  if (!isDriver) {
                    handleSelection(item.title);
                  }
                }}
              >
                {isDriver && (
                  <View style={styles.comingSoonBadge}>
                    <Text style={styles.comingSoonText}>
                      COMING SOON
                    </Text>
                  </View>
                )}

                <View style={styles.cardTop}>
                  <View style={styles.iconBox}>
                    <Icon
                      size={32}
                      color={GREEN}
                      strokeWidth={2.3}
                    />
                  </View>

                  <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>
                      {item.title}
                    </Text>

                    <Text style={styles.cardDescription}>
                      {item.description}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardBottom}>
                  <View style={styles.cardAccent} />

                  <ArrowRight
                    size={27}
                    color={GREEN}
                    strokeWidth={2.7}
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.infoCard}>
          <CheckCircle2 size={23} color={GREEN} />

          <Text style={styles.infoText}>
            Your contact has been verified. Choose an account type to continue
            with registration.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.loginContainer}
          onPress={() => router.replace("/login")}
          activeOpacity={0.8}
        >
          <Text style={styles.loginText}>
            Already registered?{" "}
            <Text style={styles.loginHighlight}>Log In</Text>
          </Text>
        </TouchableOpacity>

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

  settingsButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#252E2B",
    alignItems: "center",
    justifyContent: "center",
  },

  headingContainer: {
    marginTop: 35,
    marginBottom: 30,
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
    fontSize: 15,
    marginTop: 10,
  },

  cardsContainer: {
    gap: 15,
  },

  accountCard: {
    backgroundColor: "#222C28",
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#35423C",
    padding: 18,
    minHeight: 175,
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
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 9,
  },

  cardDescription: {
    color: "#A5B1AA",
    fontSize: 13,
    lineHeight: 21,
  },

  cardBottom: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 15,
  },

  cardAccent: {
    flex: 1,
    height: 1,
    backgroundColor: "#35423C",
    marginRight: 12,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#202A26",
    borderRadius: 16,
    padding: 16,
    marginTop: 25,
    gap: 13,
  },

  infoText: {
    color: "#A5B1AA",
    fontSize: 12,
    lineHeight: 19,
    flex: 1,
  },

  loginContainer: {
    alignItems: "center",
    marginTop: 34,
    paddingVertical: 12,
  },

  loginText: {
    color: "#B0BAB4",
    fontSize: 14,
  },

  loginHighlight: {
    color: GREEN,
    fontWeight: "800",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    marginTop: 32,
  },

  footerText: {
    color: "#78857E",
    fontSize: 12,
  },

  comingSoonBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#E6AD49",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 10,
  },

  comingSoonText: {
    color: "#191D1D",
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 0.4,
  },
});
