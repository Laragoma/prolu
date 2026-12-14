
import React, { useEffect, useState } from "react";
import { getPremium } from "../../services/api/evFeatures";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import styles from "./premiumplan.styles";

type BillingCycle = "Monthly" | "Yearly";

const BENEFITS = [
  {
    icon: "flash-outline" as const,
    title: "Priority Slot Booking",
    description: "Get priority access to available charging slots.",
  },
  {
    icon: "pricetag-outline" as const,
    title: "Exclusive Charging Offers",
    description: "Access member-only charging deals and offers.",
  },
  {
    icon: "wallet-outline" as const,
    title: "Special Rewards",
    description: "Enjoy exclusive rewards on eligible activities.",
  },
  {
    icon: "headset-outline" as const,
    title: "Priority Support",
    description: "Get dedicated assistance when you need it.",
  },
  {
    icon: "map-outline" as const,
    title: "Advanced Station Discovery",
    description: "Discover charging options with premium filters.",
  },
];

export default function PremiumPlanScreen() {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("Monthly");

  const [status, setStatus] = useState("Checking your plan...");

  useEffect(() => {
    getPremium()
      .then((p) => setStatus(p.isPremium ? `Your plan: ${p.plan}` : "You are on the free plan"))
      .catch(() => setStatus(""));
  }, []);

  const handleUpgrade = () => {
    Alert.alert(
      "Premium Membership",
      `${billingCycle} Premium subscriptions will be available once payment integration is completed.`,
      [{ text: "OK" }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={["#0A0F0D", "#101B15", "#07110D"]}
        style={styles.background}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={22} color="#00FF88" />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Premium Membership</Text>
            <Text style={styles.headerSubtitle}>
              {status || "Upgrade your EV experience"}
            </Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <LinearGradient
            colors={["#174D35", "#10291E", "#0B1711"]}
            style={styles.heroCard}
          >
            <View style={styles.premiumBadge}>
              <Ionicons name="diamond" size={15} color="#052719" />
              <Text style={styles.premiumBadgeText}>EV CONNECT PREMIUM</Text>
            </View>

            <View style={styles.heroIcon}>
              <Ionicons name="flash" size={43} color="#00FF88" />
            </View>

            <Text style={styles.heroTitle}>
              Drive Further. Enjoy More.
            </Text>

            <Text style={styles.heroDescription}>
              Unlock exclusive benefits and make every charging journey
              more rewarding.
            </Text>

            <View style={styles.currentPlan}>
              <View>
                <Text style={styles.currentPlanLabel}>YOUR CURRENT PLAN</Text>
                <Text style={styles.currentPlanName}>Free Membership</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>ACTIVE</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Choose Your Plan</Text>
            <Text style={styles.sectionSubtitle}>
              Select your preferred billing cycle
            </Text>
          </View>

          <View style={styles.billingSelector}>
            {(["Monthly", "Yearly"] as BillingCycle[]).map((cycle) => {
              const selected = billingCycle === cycle;

              return (
                <Pressable
                  key={cycle}
                  onPress={() => setBillingCycle(cycle)}
                  style={[
                    styles.billingOption,
                    selected && styles.billingOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.billingText,
                      selected && styles.billingTextSelected,
                    ]}
                  >
                    {cycle}
                  </Text>
                  {cycle === "Yearly" && (
                    <Text style={styles.saveLabel}>YEARLY OPTION</Text>
                  )}
                </Pressable>
              );
            })}
          </View>

          <BlurView intensity={30} tint="dark" style={styles.planCard}>
            <LinearGradient
              colors={["rgba(0,255,136,0.12)", "rgba(13,28,20,0.35)"]}
              style={styles.planCardInner}
            >
              <View style={styles.planTopRow}>
                <View>
                  <Text style={styles.planName}>Premium</Text>
                  <Text style={styles.planDescription}>
                    For a smarter charging experience
                  </Text>
                </View>
                <View style={styles.diamondIcon}>
                  <Ionicons name="diamond" size={25} color="#00FF88" />
                </View>
              </View>

              <Text style={styles.priceComingSoon}>Pricing coming soon</Text>
              <Text style={styles.billingNote}>
                {billingCycle} billing
              </Text>

              <View style={styles.planDivider} />

              <Text style={styles.includedTitle}>INCLUDED BENEFITS</Text>

              {BENEFITS.map((benefit) => (
                <View key={benefit.title} style={styles.planBenefit}>
                  <Ionicons
                    name="checkmark-circle"
                    size={19}
                    color="#00FF88"
                  />
                  <Text style={styles.planBenefitText}>{benefit.title}</Text>
                </View>
              ))}

              <Pressable
                style={styles.upgradeButton}
                onPress={handleUpgrade}
              >
                <LinearGradient
                  colors={["#00FF88", "#00D875"]}
                  style={styles.upgradeGradient}
                >
                  <Text style={styles.upgradeButtonText}>
                    Explore Premium
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={19}
                    color="#052719"
                  />
                </LinearGradient>
              </Pressable>

              <Text style={styles.paymentNote}>
                Subscription and payment options will be enabled soon.
              </Text>
            </LinearGradient>
          </BlurView>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Premium Benefits</Text>
            <Text style={styles.sectionSubtitle}>
              More convenience throughout your EV journey
            </Text>
          </View>

          {BENEFITS.map((benefit) => (
            <BlurView
              key={benefit.title}
              intensity={25}
              tint="dark"
              style={styles.benefitCard}
            >
              <View style={styles.benefitIcon}>
                <Ionicons name={benefit.icon} size={23} color="#00FF88" />
              </View>
              <View style={styles.benefitTextContainer}>
                <Text style={styles.benefitTitle}>{benefit.title}</Text>
                <Text style={styles.benefitDescription}>
                  {benefit.description}
                </Text>
              </View>
              <Ionicons
                name="checkmark-circle"
                size={19}
                color="#00FF88"
              />
            </BlurView>
          ))}

          <View style={styles.subscriptionInfo}>
            <Ionicons
              name="information-circle-outline"
              size={19}
              color="#00FF88"
            />
            <Text style={styles.subscriptionInfoText}>
              You are currently on the Free Membership. Your plan will only
              change after a successful subscription purchase.
            </Text>
          </View>

          <Text style={styles.footer}>
            EV CONNECT{"\n"}POWER YOUR JOURNEY
          </Text>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
