
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { getMyReview, saveMyReview } from "../../services/api/bookings";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";

import {
  CheckCircle2,
  Zap,
  Clock,
  BatteryCharging,
  MapPin,
  Home,
  Leaf,
  Star,
  X,
  CalendarDays,
} from "lucide-react-native";

import styles from "./charging-completed.styles";

// --------------------------------------------------
// THEME
// --------------------------------------------------

const GREEN = "#39EF75";
const DARK = "#071B17";
const YELLOW = "#FFD52A";

const CO2_SAVED_PER_KWH = 0.123;
const REWARD_POINTS_PER_KWH = 10;

// --------------------------------------------------
// TYPES
// --------------------------------------------------

const getValue = (
  value: string | string[] | undefined,
  fallback: string
): string => {
  if (Array.isArray(value)) return value[0] || fallback;
  return value || fallback;
};

const parseEnergy = (value: string): number => {
  const match = value.replace(/,/g, ".").match(/\d+(\.\d+)?/);
  return match ? Math.max(0, Number(match[0]) || 0) : 0;
};

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function ChargingCompleted() {
  const params = useLocalSearchParams<{
    sessionId?: string | string[];
    stationId?: string | string[];
    stationName?: string | string[];
    stationAddress?: string | string[];
    duration?: string | string[];
    energyUsed?: string | string[];
    energy?: string | string[];
    energyConsumed?: string | string[];
    date?: string | string[];
    time?: string | string[];
  }>();

  const scrollRef = useRef<ScrollView>(null);

  // --------------------------------------------------
  // SESSION DETAILS
  // --------------------------------------------------

  const sessionId = getValue(params.sessionId, "CHG001");
  const stationId = getValue(params.stationId, "");
  const stationName = getValue(params.stationName, "EV Charging Hub");
  const stationAddress = getValue(
    params.stationAddress,
    "Charging Station"
  );
  const duration = getValue(params.duration, "45 Minutes");
  const date = getValue(params.date, "Today");
  const time = getValue(params.time, "--");

  const energyUsed = getValue(
    params.energyUsed || params.energy || params.energyConsumed,
    "25 kWh"
  );

  const energyNumber = parseEnergy(energyUsed);
  const co2Saved = (energyNumber * CO2_SAVED_PER_KWH).toFixed(1);
  const rewardPoints = Math.round(energyNumber * REWARD_POINTS_PER_KWH);

  // --------------------------------------------------
  // REVIEW STATES
  // --------------------------------------------------

  const [ratingVisible, setRatingVisible] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewSaving, setReviewSaving] = useState(false);

  // One review per station: show whether this user already wrote it
  useEffect(() => {
    if (!Number(stationId)) {
      setReviewLoading(false);
      return;
    }
    getMyReview(Number(stationId))
      .then((mine) => setRatingSubmitted(!!mine))
      .catch(() => {})
      .finally(() => setReviewLoading(false));
  }, [stationId]);

  // --------------------------------------------------
  // OPEN REVIEW POPUP
  // --------------------------------------------------

  const openReviewPopup = () => {
    if (ratingSubmitted) {
      Alert.alert(
        "Review Already Submitted",
        "You have already reviewed this station. You can edit it from the station page, under Reviews."
      );
      return;
    }

    setSelectedRating(0);
    setReviewComment("");
    setRatingVisible(true);
  };

  // --------------------------------------------------
  // SUBMIT REVIEW
  // --------------------------------------------------

  const handleSubmitRating = async () => {
    if (reviewSaving) return;

    if (selectedRating < 1 || selectedRating > 5) {
      Alert.alert(
        "Select Rating",
        "Please select your experience rating."
      );
      return;
    }

    const comment = reviewComment.trim();

    if (!comment) {
      Alert.alert(
        "Write a Review",
        "Please enter your review comment."
      );
      return;
    }

    try {
      setReviewSaving(true);

      await saveMyReview(Number(stationId), { rating: selectedRating, comment }, false);

      setRatingSubmitted(true);
      setRatingVisible(false);
      setSelectedRating(0);
      setReviewComment("");

      Alert.alert(
        "Review Submitted Successfully",
        "Thank you for sharing your EV charging experience!"
      );
    } catch (error: any) {
      console.error("Review submission error:", error);

      Alert.alert(
        "Submission Failed",
        error?.message || "Unable to submit your review. Please try again."
      );
    } finally {
      setReviewSaving(false);
    }
  };

  // --------------------------------------------------
  // BACK TO HOME
  // --------------------------------------------------

  const handleBackToHome = () => {
    setRatingVisible(false);
    router.replace("/Users" as any);
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 35 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.brand}>EVCONNECT</Text>
          <Text style={styles.headerTitle}>Charging Completed</Text>
        </View>

        {/* SUCCESS SECTION */}
        <View
          style={[
            styles.successIconContainer,
            { paddingVertical: 22 },
          ]}
        >
          <View style={styles.successIconCircle}>
            <CheckCircle2 size={75} color={GREEN} strokeWidth={2.5} />
          </View>

          <Text style={styles.successTitle}>
            Charging Completed!
          </Text>

          <Text style={styles.successSubtitle}>
            Thank you for using EVCONNECT
          </Text>
        </View>

        {/* CO2 AND REWARD POINTS */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 18,
          }}
        >
          {/* CO2 CARD */}
          <View
            style={{
              flex: 1,
              minHeight: 140,
              backgroundColor: "#073B20",
              borderWidth: 1.5,
              borderColor: GREEN,
              borderRadius: 22,
              justifyContent: "center",
              alignItems: "center",
              padding: 12,
            }}
          >
            <Leaf size={35} color={GREEN} fill={GREEN} />

            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 14,
                marginTop: 10,
                textAlign: "center",
                fontWeight: "700",
              }}
            >
              CO₂ Saved
            </Text>

            <Text
              style={{
                color: GREEN,
                fontSize: 25,
                fontWeight: "900",
                marginTop: 5,
              }}
            >
              {co2Saved} kg
            </Text>
          </View>

          {/* REWARD POINTS CARD */}
          <View
            style={{
              flex: 1,
              minHeight: 140,
              backgroundColor: ratingSubmitted ? "#10502B" : "#073B20",
              borderWidth: ratingSubmitted ? 2.5 : 1.5,
              borderColor: ratingSubmitted ? YELLOW : GREEN,
              borderRadius: 22,
              justifyContent: "center",
              alignItems: "center",
              padding: 12,
            }}
          >
            <Star size={35} color={YELLOW} fill={YELLOW} />

            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 14,
                marginTop: 10,
                textAlign: "center",
                fontWeight: "700",
              }}
            >
              Reward Points
            </Text>

            <Text
              style={{
                color: GREEN,
                fontSize: 30,
                fontWeight: "900",
                marginTop: 5,
              }}
            >
              +{rewardPoints}
            </Text>

            <Text
              style={{
                color: YELLOW,
                fontSize: 10,
                fontWeight: "800",
                marginTop: 5,
              }}
            >
              {ratingSubmitted ? "Review Submitted!" : "Points Earned"}
            </Text>
          </View>
        </View>

        {/* SESSION DETAILS */}
        <View
          style={[
            styles.summaryCard,
            { paddingBottom: 20 },
          ]}
        >
          <Text style={styles.cardTitle}>Session Details</Text>

          <View
            style={[
              styles.sessionIdBox,
              { marginBottom: 18 },
            ]}
          >
            <Text style={styles.label}>SESSION ID</Text>
            <Text style={styles.sessionId}>{sessionId}</Text>
          </View>

          <View
            style={[
              styles.stationRow,
              { marginBottom: 16 },
            ]}
          >
            <View style={styles.detailIcon}>
              <MapPin size={20} color={GREEN} />
            </View>

            <View style={styles.detailTextContainer}>
              <Text style={styles.label}>CHARGING STATION</Text>
              <Text style={styles.detailValue}>{stationName}</Text>
              <Text style={styles.detailSubValue}>{stationAddress}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View
            style={[
              styles.statsRow,
              { paddingVertical: 16 },
            ]}
          >
            <View style={styles.statItem}>
              <Clock size={23} color={GREEN} />
              <Text style={styles.label}>DURATION</Text>
              <Text style={styles.statValue}>{duration}</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <BatteryCharging size={23} color={GREEN} />
              <Text style={styles.label}>ENERGY USED</Text>
              <Text style={styles.statValue}>{energyUsed}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 15,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <CalendarDays size={19} color={GREEN} />
              <Text style={styles.label}>DATE</Text>
            </View>

            <Text style={styles.infoValue}>{date}</Text>
          </View>

          <View style={styles.divider} />

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 15,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Clock size={19} color={GREEN} />
              <Text style={styles.label}>STOP TIME</Text>
            </View>

            <Text style={styles.infoValue}>{time}</Text>
          </View>

          <View style={styles.divider} />

          <View
            style={[
              styles.completedStatus,
              { marginTop: 18 },
            ]}
          >
            <CheckCircle2 size={19} color={GREEN} />
            <Text style={styles.completedStatusText}>
              Payment / Session Completed
            </Text>
          </View>
        </View>

        {/* THANK YOU */}
        <View
          style={[
            styles.thankYouBox,
            { marginTop: 22 },
          ]}
        >
          <Zap size={20} color={GREEN} />
          <Text style={styles.thankYouText}>
            Thank you for choosing EVCONNECT!
          </Text>
        </View>

        {/* REVIEW BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={openReviewPopup}
          disabled={reviewLoading}
          style={{
            width: "100%",
            minHeight: 56,
            backgroundColor: GREEN,
            borderRadius: 35,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 20,
            marginBottom: 14,
            gap: 12,
            opacity: 1,
          }}
        >
          {reviewLoading ? (
            <ActivityIndicator color={DARK} />
          ) : (
            <>
              <Star size={22} color={DARK} fill={DARK} />

              <Text
                style={{
                  color: DARK,
                  fontSize: 16,
                  fontWeight: "900",
                }}
              >
                {ratingSubmitted
                  ? "Review Submitted"
                  : "Rate Your Experience"}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* BACK TO HOME */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleBackToHome}
          style={{
            width: "100%",
            minHeight: 56,
            backgroundColor: "transparent",
            borderWidth: 1.8,
            borderColor: GREEN,
            borderRadius: 35,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <Home size={22} color="#FFFFFF" />

          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: "800",
            }}
          >
            Back to Home
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* REVIEW SUBMISSION MODAL */}
      <Modal
        visible={ratingVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!reviewSaving) setRatingVisible(false);
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.82)",
            justifyContent: "center",
            alignItems: "center",
            padding: 22,
          }}
        >
          <View
            style={{
              width: "100%",
              maxHeight: "90%",
              backgroundColor: "#073B20",
              borderRadius: 22,
              borderWidth: 1.5,
              borderColor: GREEN,
              padding: 23,
              alignItems: "center",
            }}
          >
            {/* CLOSE */}
            <TouchableOpacity
              onPress={() => setRatingVisible(false)}
              disabled={reviewSaving}
              style={{
                alignSelf: "flex-end",
                padding: 5,
              }}
            >
              <X size={23} color="#FFFFFF" />
            </TouchableOpacity>

            <Star size={42} color={YELLOW} fill={YELLOW} />

            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 21,
                fontWeight: "900",
                marginTop: 14,
              }}
            >
              Rate Your Experience
            </Text>

            <Text
              style={{
                color: "#B8D9C5",
                fontSize: 13,
                textAlign: "center",
                marginTop: 9,
              }}
            >
              How was your EV charging experience?
            </Text>

            <ScrollView
              style={{ width: "100%" }}
              contentContainerStyle={{
                alignItems: "center",
                paddingBottom: 5,
              }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* STAR SELECTION */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  marginTop: 24,
                  marginBottom: 20,
                  gap: 10,
                }}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    disabled={reviewSaving}
                    onPress={() => setSelectedRating(star)}
                    activeOpacity={0.7}
                  >
                    <Star
                      size={34}
                      color={YELLOW}
                      fill={
                        selectedRating >= star
                          ? YELLOW
                          : "transparent"
                      }
                    />
                  </TouchableOpacity>
                ))}
              </View>

              {/* COMMENT */}
              <TextInput
                value={reviewComment}
                onChangeText={setReviewComment}
                editable={!reviewSaving}
                placeholder="Write your experience here..."
                placeholderTextColor="#A8C5B2"
                multiline
                maxLength={500}
                textAlignVertical="top"
                style={{
                  width: "100%",
                  minHeight: 110,
                  backgroundColor: "#0B2B20",
                  borderWidth: 1,
                  borderColor: "#398454",
                  borderRadius: 14,
                  padding: 14,
                  color: "#FFFFFF",
                  fontSize: 14,
                  marginBottom: 8,
                }}
              />

              <Text
                style={{
                  color: "#A8C5B2",
                  fontSize: 11,
                  alignSelf: "flex-end",
                  marginBottom: 18,
                }}
              >
                {reviewComment.length}/500
              </Text>

              {/* SUBMIT BUTTON */}
              <TouchableOpacity
                onPress={handleSubmitRating}
                disabled={reviewSaving}
                activeOpacity={0.85}
                style={{
                  width: "100%",
                  height: 50,
                  backgroundColor: GREEN,
                  borderRadius: 28,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {reviewSaving ? (
                  <ActivityIndicator color={DARK} />
                ) : (
                  <Text
                    style={{
                      color: DARK,
                      fontSize: 16,
                      fontWeight: "900",
                    }}
                  >
                    Submit Review
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
