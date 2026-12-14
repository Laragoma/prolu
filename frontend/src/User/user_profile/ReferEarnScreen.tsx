import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Share,
  Alert,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { getReferral } from "../../services/api/evFeatures";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./ReferEarnScreen.styles";

export default function ReferEarnScreen() {
  const router = useRouter();
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    loadReferralCode();
  }, []);

  const loadReferralCode = async () => {
    try {
      setReferralCode((await getReferral()).code);
    } catch (error: any) {
      Alert.alert("Referral", error?.message ?? "Unable to load your code.");
    }
  };

  const handleCopy = async () => {
    try {
      await Share.share({
        message: `Join me on EV Connect! Use my referral code ${referralCode} when you sign up.`,
      });
    } catch (error) {
      Alert.alert("Unable to share", "Please try again.");
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Discover EV Connect for your EV charging needs! Sign up using my referral code ${referralCode}.`,
      });
    } catch (error) {
      Alert.alert("Unable to share", "Please try again.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0F0D" />

      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable
            style={styles.headerButton}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/Users/profile" as any);
              }
            }}
            hitSlop={12}
          >
            <Ionicons name="arrow-back" size={23} color="#00FF88" />
          </Pressable>

          <Text style={styles.headerTitle}>Refer & Earn</Text>

          <View style={styles.headerButton}>
            <Ionicons name="gift-outline" size={22} color="#00FF88" />
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.heroCard}>
            <View style={styles.heroIcon}>
              <Ionicons name="people-outline" size={42} color="#00FF88" />
            </View>

            <Text style={styles.heroTitle}>
              Share the Charge!
            </Text>

            <Text style={styles.heroSubtitle}>
              Invite your friends to EV Connect and enjoy the journey
              towards smarter electric mobility together.
            </Text>

            <View style={styles.rewardTag}>
              <Ionicons name="gift" size={17} color="#00FF88" />
              <Text style={styles.rewardTagText}>Referral Rewards</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Your Referral Code</Text>

          <View style={styles.codeCard}>
            <Text style={styles.cardSubtitle}>
              Share this code with your friends
            </Text>

            <View style={styles.codeBox}>
              <Text style={styles.referralCode}>
                {referralCode || "LOADING..."}
              </Text>

              <Pressable
                style={styles.copyButton}
                onPress={handleCopy}
                disabled={!referralCode}
              >
                <Ionicons name="share-social-outline" size={19} color="#00FF88" />
              </Pressable>
            </View>

            <Pressable
              style={styles.shareButton}
              onPress={handleShare}
              disabled={!referralCode}
            >
              <Ionicons name="paper-plane-outline" size={20} color="#000000" />
              <Text style={styles.shareButtonText}>Share Invite</Text>
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>How It Works</Text>

          <View style={styles.stepsCard}>
            <View style={styles.stepRow}>
              <View style={styles.stepIcon}>
                <Ionicons name="share-social-outline" size={22} color="#00FF88" />
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>1. Invite Friends</Text>
                <Text style={styles.stepDescription}>
                  Share your referral code with friends and family.
                </Text>
              </View>
            </View>

            <View style={styles.stepDivider} />

            <View style={styles.stepRow}>
              <View style={styles.stepIcon}>
                <Ionicons name="person-add-outline" size={22} color="#00FF88" />
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>2. They Join EV Connect</Text>
                <Text style={styles.stepDescription}>
                  Your friends sign up and enter your referral code.
                </Text>
              </View>
            </View>

            <View style={styles.stepDivider} />

            <View style={styles.stepRow}>
              <View style={styles.stepIcon}>
                <Ionicons name="trophy-outline" size={22} color="#00FF88" />
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>3. Earn Rewards</Text>
                <Text style={styles.stepDescription}>
                  Eligible referrals can unlock rewards according to the
                  referral programme.
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.noteCard}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color="#00FF88"
            />
            <Text style={styles.noteText}>
              Referral rewards and referral tracking will be activated
              when the referral programme is connected to the backend.
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}