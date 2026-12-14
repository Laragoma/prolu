import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Linking,
  Alert,
} from "react-native";
import { router } from "expo-router";
import {
  ArrowLeft,
  Play,
  ExternalLink,
  CheckCircle2,
} from "lucide-react-native";
import { styles, COLORS } from "./TrainingVideosScreen.styles";

interface TrainingVideo {
  id: string;
  category: string;
  title: string;
  duration: string;
  description: string;
  topicsCovered: string[];
  videoUrl: string;
}

// Demo training videos (replace videoUrl with real ChargeGreen training links later)
const TRAINING_VIDEOS: TrainingVideo[] = [
  {
    id: "reg-1",
    category: "Onboarding",
    title: "How to Register as a Supplier",
    duration: "04:15",
    description:
      "A complete walkthrough of the ChargeGreen supplier onboarding flow—from creating your account and verifying your mobile number to submitting business, bank, and charging station details.",
    topicsCovered: [
      "Selecting the Supplier account role during sign-up",
      "Entering business & station location details",
      "Adding bank account & IFSC details for payouts",
      "Tracking application approval status",
    ],
    videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
  },
  {
    id: "login-2",
    category: "Account Access",
    title: "How to Log In as a Supplier",
    duration: "02:40",
    description:
      "Learn how to securely sign in to your ChargeGreen Supplier dashboard, switch to your supplier profile, and recover your password if you ever get locked out.",
    topicsCovered: [
      "Logging in with registered email/phone and password",
      "Navigating the Supplier tabs (Home, Stations, Bookings, Earnings)",
      "Resetting a forgotten password via OTP verification",
    ],
    videoUrl: "https://www.youtube.com/watch?v=YE7VzlLtp-4",
  },
  {
    id: "process-3",
    category: "Supplier Process",
    title: "Adding & Managing Charging Stations",
    duration: "05:30",
    description:
      "Understand how to list new EV charging points, set connector types and power ratings, and update live station availability for EV drivers.",
    topicsCovered: [
      "Adding a new charging station from the Stations tab",
      "Configuring charger types, pricing per kWh, and operating hours",
      "Toggling station online/offline availability",
    ],
    videoUrl: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
  },
  {
    id: "process-4",
    category: "Supplier Process",
    title: "Managing Bookings & Tracking Earnings",
    duration: "04:50",
    description:
      "See how incoming driver slot bookings work from start to finish and how your session payouts and platform commissions appear in the Earnings dashboard.",
    topicsCovered: [
      "Viewing upcoming and active charging bookings",
      "Understanding session completion and customer billing",
      "Checking completed vs. pending payouts in Earnings",
    ],
    videoUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
  },
];

export default function TrainingVideosScreen() {
  const [selectedVideo, setSelectedVideo] = useState<TrainingVideo>(
    TRAINING_VIDEOS[0]
  );

  const handleOpenVideo = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Unable to Open", "Cannot open this video link right now.");
      }
    } catch {
      Alert.alert("Error", "Something went wrong while opening the video.");
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={21} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Supplier Training Videos</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* INTRO BANNER */}
        <View style={styles.bannerCard}>
          <View style={styles.bannerBadge}>
            <Text style={styles.bannerBadgeText}>SUPPLIER LEARNING HUB</Text>
          </View>
          <Text style={styles.bannerTitle}>
            Step-by-Step Video Guides
          </Text>
          <Text style={styles.bannerSubtitle}>
            Select any training video below to read what it covers and watch the
            walkthrough.
          </Text>
        </View>

        {/* VIDEO LIST */}
        <Text style={styles.sectionTitle}>
          Available Training Videos ({TRAINING_VIDEOS.length})
        </Text>

        {TRAINING_VIDEOS.map((video) => {
          const isSelected = selectedVideo.id === video.id;
          return (
            <TouchableOpacity
              key={video.id}
              style={[
                styles.videoCard,
                isSelected && styles.videoCardSelected,
              ]}
              activeOpacity={0.8}
              onPress={() => setSelectedVideo(video)}
            >
              <View style={styles.thumbnailBox}>
                <Play size={22} color="#10B981" fill="#10B981" />
              </View>

              <View style={styles.videoInfo}>
                <Text style={styles.categoryTag}>{video.category}</Text>
                <Text style={styles.videoTitle}>{video.title}</Text>
                <Text style={styles.videoMeta}>
                  Duration: {video.duration} · Tap to view details
                </Text>
              </View>

              {isSelected && (
                <CheckCircle2 size={20} color={COLORS.primaryDark} />
              )}
            </TouchableOpacity>
          );
        })}

        {/* SELECTED VIDEO DETAILS & DESCRIPTION */}
        <View style={styles.detailCard}>
          <View style={styles.detailHeaderRow}>
            <Text style={styles.detailCategory}>
              {selectedVideo.category}
            </Text>
            <Text style={styles.detailDuration}>
              Duration: {selectedVideo.duration}
            </Text>
          </View>

          <Text style={styles.detailTitle}>{selectedVideo.title}</Text>
          <Text style={styles.detailDescription}>
            {selectedVideo.description}
          </Text>

          <View style={styles.topicsBox}>
            <Text style={styles.topicsHeading}>
              What this video covers:
            </Text>
            {selectedVideo.topicsCovered.map((topic, index) => (
              <Text key={index} style={styles.topicItem}>
                • {topic}
              </Text>
            ))}
          </View>

          <TouchableOpacity
            style={styles.watchButton}
            activeOpacity={0.85}
            onPress={() => handleOpenVideo(selectedVideo.videoUrl)}
          >
            <ExternalLink size={18} color={COLORS.white} />
            <Text style={styles.watchButtonText}>Watch Training Video</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}