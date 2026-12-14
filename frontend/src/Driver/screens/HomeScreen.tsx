import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";

import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import {
  UserRound,
  CarFront,
  CheckCircle2,
  Mail,
  Phone,
  CreditCard,
  LogOut,
  Zap,
  Wallet,
  Star,
  Clock,
  Power,
  MapPin,
} from "lucide-react-native";
import {styles} from "./HomeScreen.styles";

const GREEN = "#39EF75";
const BG = "#071B17";
const CARD = "rgba(35,75,60,0.35)";

export default function DriverDashboard() {

  const [isAvailable, setIsAvailable] = useState(true);

  // Temporary demo driver information.
  const driver = {
    name: "Driver",
    driverId: "Not assigned",
    email: "Not available",
    mobile: "Not available",
    license: "Not available",
  };

  // Temporary dashboard KPI values.
  const stats = [
    {
      title: "Today's Trips",
      value: "05",
      icon: CarFront,
    },
    {
      title: "Today's Earnings",
      value: "₹1,250",
      icon: Wallet,
    },
    {
      title: "Completed Trips",
      value: "12",
      icon: CheckCircle2,
    },
    {
      title: "Driver Rating",
      value: "4.8",
      icon: Star,
    },
  ];

  const handleAvailability = () => {
    setIsAvailable((previous) => !previous);
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            router.replace("/Driver/d_login");
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      <LinearGradient
        colors={["#071B17", "#0A211A", "#071B17"]}
        style={styles.container}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.heading}>Dashboard</Text>
              <Text style={styles.subHeading}>
                EV Driver Portal
              </Text>
            </View>

            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {driver.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Welcome Card */}
          <LinearGradient
            colors={["#164B32", "#0C3023"]}
            style={styles.welcomeCard}
          >
            <View style={styles.welcomeContent}>
              <View style={styles.welcomeTextContainer}>
                <Text style={styles.welcomeTitle}>
                  Welcome, {driver.name}!
                </Text>

                <Text style={styles.welcomeSubtitle}>
                  Here's your driving activity overview.
                </Text>
              </View>

              <Zap size={32} color={GREEN} />
            </View>

            {/* Availability */}
            <View style={styles.availabilityRow}>
              <View style={styles.availabilityInfo}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isAvailable
                        ? GREEN
                        : "#8A9690",
                    },
                  ]}
                />

                <Text style={styles.availabilityText}>
                  {isAvailable ? "You're Available" : "You're Offline"}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.availabilityButton,
                  !isAvailable && styles.offlineButton,
                ]}
                onPress={handleAvailability}
                activeOpacity={0.8}
              >
                <Power
                  size={15}
                  color={isAvailable ? BG : "#FFFFFF"}
                />

                <Text
                  style={[
                    styles.availabilityButtonText,
                    !isAvailable && styles.offlineButtonText,
                  ]}
                >
                  {isAvailable ? "Go Offline" : "Go Online"}
                </Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          {/* KPI Statistics */}
          <Text style={styles.sectionTitle}>
            Today's Overview
          </Text>

          <View style={styles.statsContainer}>
            {stats.map((item, index) => {
              const Icon = item.icon;

              return (
                <View key={index} style={styles.statCard}>
                  <View style={styles.statTop}>
                    <View style={styles.statIcon}>
                      <Icon size={21} color={GREEN} />
                    </View>
                  </View>

                  <Text style={styles.statTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.statValue}>
                    {item.value}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Current Trip */}
          <Text style={styles.sectionTitle}>
            Current Trip
          </Text>

          <View style={styles.currentTripCard}>
            <View style={styles.tripHeader}>
              <View style={styles.tripIcon}>
                <CarFront size={22} color={GREEN} />
              </View>

              <View style={styles.tripHeaderText}>
                <Text style={styles.tripTitle}>
                  No Active Trip
                </Text>

                <Text style={styles.tripSubtitle}>
                  Waiting for your next booking
                </Text>
              </View>

              <View style={styles.availableBadge}>
                <Text style={styles.availableBadgeText}>
                  Available
                </Text>
              </View>
            </View>

            <View style={styles.tripDivider} />

            <View style={styles.tripMessage}>
              <Clock size={17} color="#91A49B" />

              <Text style={styles.tripMessageText}>
                Your accepted trip details will appear here.
              </Text>
            </View>
          </View>

          

        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}


// Reusable Driver Information Row
function InfoRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.infoRow,
        last && styles.lastInfoRow,
      ]}
    >
      <View style={styles.infoIcon}>
        {icon}
      </View>

      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}