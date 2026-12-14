import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { getStoredAuthSession } from "../../services/api/auth";
import {
  LoggedInSession,
  listMySessions,
  revokeMySession,
  revokeOtherSessions,
} from "../../services/api/evUsers";
import styles from "./DeviceLoggedIn.styles";

function platformIcon(platform: string): keyof typeof Ionicons.glyphMap {
  if (platform.toLowerCase() === "web") {
    return "laptop-outline";
  }
  return "phone-portrait-outline";
}

function formatTimestamp(epochSeconds: number | null | undefined): string {
  if (typeof epochSeconds !== "number" || !Number.isFinite(epochSeconds) || epochSeconds <= 0) {
    return "—";
  }
  const dt = new Date(epochSeconds * 1000);
  return dt.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPlatformLabel(session: LoggedInSession): string {
  const parts = [session.platform];
  if (session.osVersion && session.osVersion.toLowerCase() !== session.platform.toLowerCase()) {
    parts.push(session.osVersion);
  }
  if (session.appVersion) {
    parts.push(`v${session.appVersion}`);
  }
  return parts.join(" · ");
}

export default function DevicesLoggedInScreen() {
  const router = useRouter();
  const [activeDevices, setActiveDevices] = useState<LoggedInSession[]>([]);
  const [historyDevices, setHistoryDevices] = useState<LoggedInSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busySessionId, setBusySessionId] = useState<number | null>(null);
  const [revokingOthers, setRevokingOthers] = useState(false);

  const isMountedRef = useRef(true);
  const activeSessionRef = useRef<{ userId: number; accessToken: string } | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadSessions = useCallback(async () => {
    const reqSeq = ++requestSeqRef.current;
    setLoading(true);
    setLoadError(null);

    const stored = await getStoredAuthSession();
    if (!isMountedRef.current || reqSeq !== requestSeqRef.current) return;

    if (!stored) {
      activeSessionRef.current = null;
      setActiveDevices([]);
      setHistoryDevices([]);
      setLoading(false);
      router.replace("/login" as any);
      return;
    }

    const tokenAtStart = stored.accessToken;
    activeSessionRef.current = {
      userId: stored.user.id,
      accessToken: tokenAtStart,
    };

    try {
      const result = await listMySessions();
      if (!isMountedRef.current || reqSeq !== requestSeqRef.current) return;
      if (activeSessionRef.current?.accessToken !== tokenAtStart) return;
      setActiveDevices(result.activeSessions);
      setHistoryDevices(result.history);
      setLoadError(null);
    } catch (err: any) {
      if (!isMountedRef.current || reqSeq !== requestSeqRef.current) return;
      if (activeSessionRef.current?.accessToken !== tokenAtStart) return;

      if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
        activeSessionRef.current = null;
        setActiveDevices([]);
        setHistoryDevices([]);
        router.replace("/login" as any);
        return;
      }
      setLoadError(
        err?.message || "Unable to load active devices right now. Please try again."
      );
    } finally {
      if (isMountedRef.current && reqSeq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      void loadSessions();
    }, [loadSessions])
  );

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/Shop/profile" as any);
    }
  };

  const confirmAction = (
    title: string,
    message: string,
    confirmText: string,
    onConfirm: () => void
  ) => {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm(`${title}\n\n${message}`)) {
        onConfirm();
      }
      return;
    }
    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      { text: confirmText, style: "destructive", onPress: onConfirm },
    ]);
  };

  const executeRemoveDevice = async (device: LoggedInSession) => {
    if (device.isCurrent || busySessionId !== null || revokingOthers) return;
    const tokenAtStart = activeSessionRef.current?.accessToken;
    setBusySessionId(device.id);
    try {
      await revokeMySession(device.id);
      if (!isMountedRef.current || activeSessionRef.current?.accessToken !== tokenAtStart) {
        return;
      }
      await loadSessions();
    } catch (err: any) {
      if (!isMountedRef.current || activeSessionRef.current?.accessToken !== tokenAtStart) {
        return;
      }
      if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
        activeSessionRef.current = null;
        setActiveDevices([]);
        setHistoryDevices([]);
        router.replace("/login" as any);
        return;
      }
      const msg = err?.message || "Could not sign out that device. Please try again.";
      if (Platform.OS === "web") {
        setLoadError(msg);
      } else {
        Alert.alert("Error", msg);
      }
    } finally {
      if (isMountedRef.current) {
        setBusySessionId(null);
      }
    }
  };

  const removeDevice = (device: LoggedInSession) => {
    if (device.isCurrent || busySessionId !== null || revokingOthers) return;
    confirmAction(
      "Log Out Device",
      `Sign out "${device.deviceName}"? That device will need to log in again.`,
      "Log Out Device",
      () => {
        void executeRemoveDevice(device);
      }
    );
  };

  const executeRemoveOtherDevices = async () => {
    if (revokingOthers || busySessionId !== null) return;
    const tokenAtStart = activeSessionRef.current?.accessToken;
    setRevokingOthers(true);
    try {
      await revokeOtherSessions();
      if (!isMountedRef.current || activeSessionRef.current?.accessToken !== tokenAtStart) {
        return;
      }
      await loadSessions();
    } catch (err: any) {
      if (!isMountedRef.current || activeSessionRef.current?.accessToken !== tokenAtStart) {
        return;
      }
      if (err && typeof err === "object" && (err.status === 401 || err.status === 403)) {
        activeSessionRef.current = null;
        setActiveDevices([]);
        setHistoryDevices([]);
        router.replace("/login" as any);
        return;
      }
      const msg =
        err?.message || "Could not sign out other devices right now. Please try again.";
      if (Platform.OS === "web") {
        setLoadError(msg);
      } else {
        Alert.alert("Error", msg);
      }
    } finally {
      if (isMountedRef.current) {
        setRevokingOthers(false);
      }
    }
  };

  const removeOtherDevices = () => {
    const otherDevices = activeDevices.filter((device) => !device.isCurrent);
    if (otherDevices.length === 0) {
      if (Platform.OS !== "web") {
        Alert.alert("No Other Devices", "Only this device is currently signed in.");
      }
      return;
    }

    confirmAction(
      "Log Out All Other Devices",
      `Sign out ${otherDevices.length} other active session${otherDevices.length === 1 ? "" : "s"}? Those devices will be disconnected immediately.`,
      "Log Out All",
      () => {
        void executeRemoveOtherDevices();
      }
    );
  };

  const otherDeviceCount = activeDevices.filter((device) => !device.isCurrent).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0F0D" />

      <LinearGradient
        colors={["#0A0F0D", "#111B15", "#07100C"]}
        style={styles.background}
      >
        <View style={styles.glowTop} />
        <View style={styles.glowBottom} />

        <View style={styles.header}>
          <Pressable onPress={goBack} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Devices Logged In</Text>
            <Text style={styles.headerSubtitle}>
              Manage your active devices and history
            </Text>
          </View>

          <Pressable
            onPress={() => {
              void loadSessions();
            }}
            style={styles.headerButton}
            disabled={loading}
          >
            <Ionicons name="refresh-outline" size={21} color="#00FF88" />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <LinearGradient
            colors={["rgba(0,255,136,0.17)", "rgba(12,29,20,0.92)"]}
            style={styles.heroBorder}
          >
            <BlurView intensity={24} tint="dark" style={styles.heroCard}>
              <View style={styles.heroIcon}>
                <Ionicons name="shield-checkmark" size={32} color="#00FF88" />
              </View>

              <View style={styles.heroText}>
                <Text style={styles.heroTitle}>Your devices</Text>
                <Text style={styles.heroDescription}>
                  Review active sessions and previously logged-in devices for your EV Connect account.
                </Text>
              </View>

              <View style={styles.countCircle}>
                <Text style={styles.countNumber}>{activeDevices.length}</Text>
                <Text style={styles.countLabel}>ACTIVE</Text>
              </View>
            </BlurView>
          </LinearGradient>

          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>ACTIVE DEVICES</Text>
              <Text style={styles.sectionSubtitle}>
                {activeDevices.length} active session{activeDevices.length === 1 ? "" : "s"}
              </Text>
            </View>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>ACTIVE</Text>
            </View>
          </View>

          {loading ? (
            <View style={styles.emptyCard}>
              <ActivityIndicator size="large" color="#00FF88" />
              <Text style={styles.emptyTitle}>Loading devices...</Text>
              <Text style={styles.emptyDescription}>
                Checking your active sessions and device history.
              </Text>
            </View>
          ) : loadError ? (
            <View style={styles.emptyCard}>
              <Ionicons name="cloud-offline-outline" size={38} color="#FF8585" />
              <Text style={styles.emptyTitle}>Unable to load sessions</Text>
              <Text style={styles.emptyDescription}>{loadError}</Text>
              <Pressable
                onPress={() => {
                  void loadSessions();
                }}
                style={[styles.logoutButton, { marginTop: 16, paddingHorizontal: 22 }]}
              >
                <Ionicons name="refresh-outline" size={18} color="#FF8585" />
                <Text style={styles.logoutButtonText}>Retry</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {activeDevices.map((device) => (
                <View key={device.id} style={styles.deviceBorder}>
                  <BlurView intensity={22} tint="dark" style={styles.deviceCard}>
                    <View style={styles.deviceTop}>
                      <View style={styles.deviceIcon}>
                        <Ionicons
                          name={platformIcon(device.platform)}
                          size={26}
                          color="#00FF88"
                        />
                      </View>

                      <View style={styles.deviceInfo}>
                        <View style={styles.deviceNameRow}>
                          <Text style={styles.deviceName}>{device.deviceName}</Text>
                          <View style={styles.currentBadge}>
                            <Text style={styles.currentBadgeText}>ACTIVE</Text>
                          </View>
                          {device.isCurrent && (
                            <View style={styles.currentBadge}>
                              <Text style={styles.currentBadgeText}>THIS DEVICE</Text>
                            </View>
                          )}
                        </View>

                        <Text style={styles.deviceType}>
                          {formatPlatformLabel(device)}
                        </Text>
                      </View>

                      {device.isCurrent ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={23}
                          color="#00FF88"
                        />
                      ) : (
                        <Pressable
                          onPress={() => removeDevice(device)}
                          hitSlop={10}
                          disabled={busySessionId === device.id || revokingOthers}
                          style={styles.removeButton}
                        >
                          {busySessionId === device.id ? (
                            <ActivityIndicator size="small" color="#FF8585" />
                          ) : (
                            <Ionicons
                              name="log-out-outline"
                              size={20}
                              color="#FF8585"
                            />
                          )}
                        </Pressable>
                      )}
                    </View>

                    <View style={styles.deviceDivider} />

                    <View style={styles.deviceDetails}>
                      <View style={styles.detailItem}>
                        <Ionicons
                          name="log-in-outline"
                          size={15}
                          color="#00FF88"
                        />
                        <Text style={styles.detailText}>
                          Last login: {formatTimestamp(device.lastLoginAt ?? device.createdAt)}
                        </Text>
                      </View>

                      <View style={styles.detailItem}>
                        <Ionicons
                          name="time-outline"
                          size={15}
                          color="#00FF88"
                        />
                        <Text style={styles.detailText}>
                          {device.isCurrent
                            ? "Active now"
                            : `Last active: ${formatTimestamp(device.lastActiveAt)}`}
                        </Text>
                      </View>
                    </View>
                  </BlurView>
                </View>
              ))}

              {activeDevices.length === 0 && (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="phone-portrait-outline"
                    size={38}
                    color="#00FF88"
                  />
                  <Text style={styles.emptyTitle}>No active devices</Text>
                  <Text style={styles.emptyDescription}>
                    No active login sessions were found for your account.
                  </Text>
                </View>
              )}

              {otherDeviceCount > 0 && (
                <Pressable
                  style={styles.logoutButton}
                  onPress={removeOtherDevices}
                  disabled={revokingOthers || busySessionId !== null}
                >
                  {revokingOthers ? (
                    <ActivityIndicator size="small" color="#FF8585" />
                  ) : (
                    <Ionicons name="log-out-outline" size={19} color="#FF8585" />
                  )}
                  <Text style={styles.logoutButtonText}>
                    Log Out All Other Devices
                  </Text>
                </Pressable>
              )}

              <View style={styles.historySectionHeading}>
                <View>
                  <Text style={styles.sectionTitle}>DEVICE HISTORY</Text>
                  <Text style={styles.sectionSubtitle}>
                    {historyDevices.length} previously logged-in device
                    {historyDevices.length === 1 ? "" : "s"}
                  </Text>
                </View>
                <View style={styles.historyBadge}>
                  <Ionicons name="time-outline" size={11} color="#9BB0A2" />
                  <Text style={styles.historyBadgeText}>HISTORY</Text>
                </View>
              </View>

              {historyDevices.map((device) => {
                const isExpired = device.status === "expired";
                const endedLabel = isExpired ? "Expired" : "Logged out";
                const endedTs = isExpired
                  ? device.expiresAt
                  : (device.loggedOutAt ?? device.revokedAt);

                return (
                  <View key={`hist-${device.id}`} style={styles.historyBorder}>
                    <BlurView intensity={22} tint="dark" style={styles.deviceCard}>
                      <View style={styles.deviceTop}>
                        <View style={styles.deviceIcon}>
                          <Ionicons
                            name={platformIcon(device.platform)}
                            size={26}
                            color="#9BB0A2"
                          />
                        </View>

                        <View style={styles.deviceInfo}>
                          <View style={styles.deviceNameRow}>
                            <Text style={styles.deviceName}>{device.deviceName}</Text>
                            <View
                              style={
                                isExpired ? styles.expiredBadge : styles.loggedOutBadge
                              }
                            >
                              <Text
                                style={
                                  isExpired
                                    ? styles.expiredBadgeText
                                    : styles.loggedOutBadgeText
                                }
                              >
                                {isExpired ? "EXPIRED" : "LOGGED OUT"}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.deviceType}>
                            {formatPlatformLabel(device)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.deviceDivider} />

                      <View style={styles.deviceDetails}>
                        <View style={styles.detailItem}>
                          <Ionicons
                            name="log-in-outline"
                            size={15}
                            color="#9BB0A2"
                          />
                          <Text style={styles.detailText}>
                            Last login: {formatTimestamp(device.lastLoginAt ?? device.createdAt)}
                          </Text>
                        </View>

                        <View style={styles.detailItem}>
                          <Ionicons
                            name="log-out-outline"
                            size={15}
                            color={isExpired ? "#FFC457" : "#FF8585"}
                          />
                          <Text style={styles.detailText}>
                            {endedLabel}: {formatTimestamp(endedTs)}
                          </Text>
                        </View>
                      </View>
                    </BlurView>
                  </View>
                );
              })}

              {historyDevices.length === 0 && (
                <View style={styles.emptyCard}>
                  <Ionicons name="time-outline" size={34} color="#9BB0A2" />
                  <Text style={styles.emptyTitle}>No device history</Text>
                  <Text style={styles.emptyDescription}>
                    Logged-out and expired devices will appear here.
                  </Text>
                </View>
              )}
            </>
          )}

          <View style={styles.noticeCard}>
            <Ionicons
              name="information-circle-outline"
              size={19}
              color="#00FF88"
            />
            <Text style={styles.noticeText}>
              Active devices can use your account until signed out or expired.
              Previously logged-in devices appear in Device History for audit
              purposes and cannot authenticate.
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}
