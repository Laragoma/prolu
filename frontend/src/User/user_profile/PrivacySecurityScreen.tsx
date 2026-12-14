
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
import styles from "./PrivacySecurityScreen.styles";

const STORAGE_KEY = "@ev_connect_privacy_settings";

type Settings = {
  profilePrivate: boolean;
  dataSharing: boolean;
  twoFactor: boolean;
  activityAlerts: boolean;
};

const DEFAULT_SETTINGS: Settings = {
  profilePrivate: true,
  dataSharing: false,
  twoFactor: false,
  activityAlerts: true,
};

export default function PrivacySecurityScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
        }
      } catch {
        Alert.alert("Error", "Could not load your privacy settings.");
      } finally {
        setLoaded(true);
      }
    };

    loadSettings();
  }, []);

  const updateSetting = async (key: keyof Settings, value: boolean) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      Alert.alert("Error", "Your setting could not be saved.");
    }
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/profile" as any);
    }
  };

  const showBackendNotice = (feature: string) => {
    Alert.alert(
      feature,
      "This feature needs secure backend integration before it can be used."
    );
  };

  const SettingRow = ({
    icon,
    title,
    description,
    value,
    onChange,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    value: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingIcon}>
        <Ionicons name={icon} size={21} color="#00FF88" />
      </View>

      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: "#34433C", true: "#087B4A" }}
        thumbColor={value ? "#00FF88" : "#AAB5AE"}
      />
    </View>
  );

  const ActionRow = ({
    icon,
    title,
    description,
    onPress,
    danger = false,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    onPress: () => void;
    danger?: boolean;
  }) => (
    <Pressable style={styles.actionRow} onPress={onPress}>
      <View style={[styles.settingIcon, danger && styles.dangerIcon]}>
        <Ionicons
          name={icon}
          size={21}
          color={danger ? "#FF7777" : "#00FF88"}
        />
      </View>

      <View style={styles.settingText}>
        <Text style={[styles.settingTitle, danger && styles.dangerText]}>
          {title}
        </Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>

      <Ionicons name="chevron-forward" size={19} color="#84958B" />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0F0D" />

      <LinearGradient
        colors={["#0A0F0D", "#101B15", "#07100C"]}
        style={styles.background}
      >
        <View style={styles.glowTop} />
        <View style={styles.glowBottom} />

        <View style={styles.header}>
          <Pressable onPress={goBack} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Privacy & Security</Text>
            <Text style={styles.headerSubtitle}>Your account, your control</Text>
          </View>

          <View style={styles.headerButton}>
            <Ionicons name="shield-checkmark" size={21} color="#00FF88" />
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <LinearGradient
            colors={["rgba(0,255,136,0.16)", "rgba(10,25,18,0.85)"]}
            style={styles.heroBorder}
          >
            <BlurView intensity={24} tint="dark" style={styles.heroCard}>
              <View style={styles.heroIcon}>
                <Ionicons name="shield-checkmark" size={32} color="#00FF88" />
              </View>
              <View style={styles.heroText}>
                <Text style={styles.heroTitle}>Your privacy matters</Text>
                <Text style={styles.heroDescription}>
                  Manage how your EV Connect account and information are used.
                </Text>
              </View>
              <View style={styles.secureBadge}>
                <View style={styles.secureDot} />
                <Text style={styles.secureText}>PROTECTED</Text>
              </View>
            </BlurView>
          </LinearGradient>

          <Text style={styles.sectionTitle}>PRIVACY CONTROLS</Text>
          <BlurView intensity={20} tint="dark" style={styles.sectionCard}>
            <SettingRow
              icon="eye-off-outline"
              title="Private Profile"
              description="Keep your profile details private"
              value={settings.profilePrivate}
              onChange={(value) => updateSetting("profilePrivate", value)}
            />
            <View style={styles.separator} />
            <SettingRow
              icon="share-social-outline"
              title="Data Sharing"
              description="Allow optional usage-data sharing"
              value={settings.dataSharing}
              onChange={(value) => updateSetting("dataSharing", value)}
            />
          </BlurView>

          <Text style={styles.sectionTitle}>ACCOUNT SECURITY</Text>
          <BlurView intensity={20} tint="dark" style={styles.sectionCard}>
            <ActionRow
              icon="key-outline"
              title="Change Password"
              description="Update your account password"
              onPress={() => showBackendNotice("Change Password")}
            />
            <View style={styles.separator} />
            <SettingRow
              icon="phone-portrait-outline"
              title="Two-Factor Authentication"
              description="Save your 2FA preference"
              value={settings.twoFactor}
              onChange={(value) => updateSetting("twoFactor", value)}
            />
            <View style={styles.separator} />
            <SettingRow
              icon="notifications-outline"
              title="Security Activity Alerts"
              description="Keep this security-alert preference enabled"
              value={settings.activityAlerts}
              onChange={(value) => updateSetting("activityAlerts", value)}
            />
          </BlurView>

          <Text style={styles.sectionTitle}>YOUR DATA</Text>
          <BlurView intensity={20} tint="dark" style={styles.sectionCard}>
            <ActionRow
              icon="download-outline"
              title="Download My Data"
              description="Request a copy of your account information"
              onPress={() => showBackendNotice("Download My Data")}
            />
            <View style={styles.separator} />
            <ActionRow
              icon="trash-outline"
              title="Delete Account"
              description="Request permanent account deletion"
              danger
              onPress={() =>
                Alert.alert(
                  "Delete Account",
                  "Account deletion is not available yet. This action requires a secure backend process.",
                  [{ text: "OK", style: "cancel" }]
                )
              }
            />
          </BlurView>

          <View style={styles.footer}>
            <Ionicons name="lock-closed-outline" size={15} color="#00FF88" />
            <Text style={styles.footerText}>
              Your preferences are stored securely on this device.
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
