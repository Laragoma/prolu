
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Switch,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import AsyncStorage from "@react-native-async-storage/async-storage";
import styles from "./settingsscreen.styles";

const STORAGE_KEY = "@ev_connect_app_settings";

type Settings = {
  theme: "Dark" | "Light" | "System";
  language: string;
  distanceUnit: "KM" | "Miles";
  bookingAlerts: boolean;
  chargingAlerts: boolean;
  paymentAlerts: boolean;
  promotionalAlerts: boolean;
  preferredConnector: string;
  locationEnabled: boolean;
};

const DEFAULT_SETTINGS: Settings = {
  theme: "Dark",
  language: "English",
  distanceUnit: "KM",
  bookingAlerts: true,
  chargingAlerts: true,
  paymentAlerts: true,
  promotionalAlerts: false,
  preferredConnector: "Type 2",
  locationEnabled: true,
};

export default function SettingsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);

      if (stored) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...JSON.parse(stored),
        });
      }
    } catch (error) {
      console.log("Error loading settings:", error);
    } finally {
      setLoaded(true);
    }
  };

  const updateSetting = async <K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      Alert.alert("Error", "Unable to save this preference.");
    }
  };

  const chooseOption = (
    title: string,
    options: string[],
    currentValue: string,
    onSelect: (value: string) => void
  ) => {
    Alert.alert(
      title,
      "Select your preference",
      [
        ...options.map((option) => ({
          text: option,
          onPress: () => onSelect(option),
        })),
        { text: "Cancel", style: "cancel" as const },
      ]
    );
  };

  const SettingRow = ({
    icon,
    title,
    subtitle,
    value,
    onPress,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    value: string;
    onPress: () => void;
  }) => (
    <Pressable style={styles.settingRow} onPress={onPress}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={20} color="#00FF88" />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.rowValue}>{value}</Text>
        <Ionicons name="chevron-forward" size={17} color="#789187" />
      </View>
    </Pressable>
  );

  const ToggleRow = ({
    icon,
    title,
    subtitle,
    value,
    onChange,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    value: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={20} color="#00FF88" />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: "#34443C", true: "#087D49" }}
        thumbColor={value ? "#00FF88" : "#A5B5AC"}
      />
    </View>
  );

  const Section = ({
    title,
    icon,
    children,
  }: {
    title: string;
    icon: keyof typeof Ionicons.glyphMap;
    children: React.ReactNode;
  }) => (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Ionicons name={icon} size={19} color="#00FF88" />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <BlurView intensity={28} tint="dark" style={styles.sectionCard}>
        {children}
      </BlurView>
    </View>
  );

  if (!loaded) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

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
            <Text style={styles.headerTitle}>Settings</Text>
            <Text style={styles.headerSubtitle}>
              Customize your EV Connect experience
            </Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <LinearGradient
            colors={["#123C2B", "#10251C", "#0B1912"]}
            style={styles.heroCard}
          >
            <View style={styles.heroIcon}>
              <Ionicons name="settings-outline" size={31} color="#00FF88" />
            </View>
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>Your Experience</Text>
              <Text style={styles.heroSubtitle}>
                Make EV Connect work the way you like.
              </Text>
            </View>
            <Ionicons name="flash" size={27} color="#00FF88" />
          </LinearGradient>

          <Section title="App Preferences" icon="options-outline">
            <SettingRow
              icon="color-palette-outline"
              title="Appearance"
              subtitle="Choose your app theme"
              value={settings.theme}
              onPress={() =>
                chooseOption("Appearance", ["Dark", "Light", "System"], settings.theme,
                  (v) => updateSetting("theme", v as Settings["theme"]))
              }
            />
            <View style={styles.separator} />
            <SettingRow
              icon="language-outline"
              title="Language"
              subtitle="App display language"
              value={settings.language}
              onPress={() =>
                chooseOption("Language", ["English", "Hindi", "Telugu"], settings.language,
                  (v) => updateSetting("language", v))
              }
            />
            <View style={styles.separator} />
            <SettingRow
              icon="speedometer-outline"
              title="Distance Unit"
              subtitle="Distance shown on maps"
              value={settings.distanceUnit}
              onPress={() =>
                chooseOption("Distance Unit", ["KM", "Miles"], settings.distanceUnit,
                  (v) => updateSetting("distanceUnit", v as Settings["distanceUnit"]))
              }
            />
          </Section>

          <Section title="Notification Preferences" icon="notifications-outline">
            <ToggleRow
              icon="calendar-outline"
              title="Booking Updates"
              subtitle="Slot confirmations and reminders"
              value={settings.bookingAlerts}
              onChange={(v) => updateSetting("bookingAlerts", v)}
            />
            <View style={styles.separator} />
            <ToggleRow
              icon="flash-outline"
              title="Charging Updates"
              subtitle="Charging session notifications"
              value={settings.chargingAlerts}
              onChange={(v) => updateSetting("chargingAlerts", v)}
            />
            <View style={styles.separator} />
            <ToggleRow
              icon="card-outline"
              title="Payment Alerts"
              subtitle="Wallet and payment updates"
              value={settings.paymentAlerts}
              onChange={(v) => updateSetting("paymentAlerts", v)}
            />
            <View style={styles.separator} />
            <ToggleRow
              icon="pricetag-outline"
              title="Offers & Promotions"
              subtitle="Special deals and announcements"
              value={settings.promotionalAlerts}
              onChange={(v) => updateSetting("promotionalAlerts", v)}
            />
          </Section>

          <Section title="EV Preferences" icon="car-sport-outline">
            <SettingRow
              icon="flash-outline"
              title="Preferred Connector"
              subtitle="Your preferred charging connector"
              value={settings.preferredConnector}
              onPress={() =>
                chooseOption(
                  "Preferred Connector",
                  ["Type 2", "CCS2", "CHAdeMO", "Bharat AC"],
                  settings.preferredConnector,
                  (v) => updateSetting("preferredConnector", v)
                )
              }
            />
          </Section>

          <Section title="Location & Permissions" icon="location-outline">
            <ToggleRow
              icon="navigate-outline"
              title="Location Preference"
              subtitle="Allow location-based station discovery"
              value={settings.locationEnabled}
              onChange={(v) => updateSetting("locationEnabled", v)}
            />
            <Text style={styles.noteText}>
              This preference is stored locally. It does not change your
              phone's actual location permission.
            </Text>
          </Section>

          <Section title="Security" icon="shield-checkmark-outline">
            <SettingRow
              icon="lock-closed-outline"
              title="App Lock"
              subtitle="Protect the app with an additional lock"
              value="Coming soon"
              onPress={() =>
                Alert.alert("Coming Soon", "App Lock will be available after authentication is implemented.")
              }
            />
            <View style={styles.separator} />
            <SettingRow
              icon="finger-print-outline"
              title="Biometric Login"
              subtitle="Use fingerprint or face recognition"
              value="Coming soon"
              onPress={() =>
                Alert.alert("Coming Soon", "Biometric login requires authentication and device integration.")
              }
            />
          </Section>

          <Section title="About" icon="information-circle-outline">
            <SettingRow
              icon="phone-portrait-outline"
              title="App Version"
              subtitle="Current EV Connect version"
              value="1.0.0"
              onPress={() =>
                Alert.alert("EV Connect", "You are using EV Connect version 1.0.0.")
              }
            />
            <View style={styles.separator} />
            <SettingRow
              icon="document-text-outline"
              title="Terms & Privacy"
              subtitle="Application policies"
              value="View"
              onPress={() =>
                Alert.alert("Coming Soon", "Terms and Privacy pages will be added soon.")
              }
            />
          </Section>

          <Text style={styles.footer}>
            EV CONNECT{"\n"}POWER YOUR JOURNEY
          </Text>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
