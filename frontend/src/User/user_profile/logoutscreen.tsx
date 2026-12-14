
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StatusBar,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { performSafeLogout } from "../../services/api/logoutHelper";
import styles from "./logoutscreen.styles";

export default function LogoutScreen() {
  const router = useRouter();

  const handleLogout = () => {
    if (Platform.OS === "web") {
      void performSafeLogout(() => {
        router.replace("/login" as any);
      });
      return;
    }
    Alert.alert(
      "Logout Confirmation",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Yes, Logout",
          style: "destructive",
          onPress: () => {
            void performSafeLogout(() => {
              router.replace("/login" as any);
            });
          },
        },
      ]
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
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/Users/(tabs)" as any);
              }
            }}
          >
            <Ionicons name="arrow-back" size={22} color="#00FF88" />
          </Pressable>

          <Text style={styles.headerTitle}>Logout</Text>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.content}>
          <BlurView intensity={35} tint="dark" style={styles.card}>
            <LinearGradient
              colors={["rgba(0,255,136,0.15)", "rgba(10,20,15,0.5)"]}
              style={styles.iconCircle}
            >
              <Ionicons
                name="log-out-outline"
                size={55}
                color="#00FF88"
              />
            </LinearGradient>

            <Text style={styles.title}>Leaving EV Connect?</Text>

            <Text style={styles.description}>
              Are you sure you want to log out? You can always come
              back and continue your EV journey.
            </Text>

            <View style={styles.infoBox}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color="#00FF88"
              />
              <Text style={styles.infoText}>
                Your account information will remain safe.
              </Text>
            </View>

            <Pressable
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <LinearGradient
                colors={["#00FF88", "#00D875"]}
                style={styles.buttonGradient}
              >
                <Ionicons name="log-out-outline" size={21} color="#052719" />
                <Text style={styles.logoutButtonText}>Logout</Text>
              </LinearGradient>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelButtonText}>
                Stay Logged In
              </Text>
            </Pressable>
          </BlurView>
        </View>

        <Text style={styles.footer}>
          EV CONNECT  •  POWER YOUR JOURNEY
        </Text>
      </LinearGradient>
    </SafeAreaView>
  );
}
