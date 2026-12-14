
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  StatusBar,
  StyleSheet,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  deleteNotificationById,
  listNotifications,
  readAllNotifications,
  readNotification,
  type AppNotification,
} from "../../services/api/evFeatures";
import { styles } from "./NotificationsScreen.styles";

const COLORS = {
  headerDark: "#072C18",
  headerMid: "#0E4B2A",
  headerLight: "#197A45",
  background: "#F4F7F5",
  card: "#FFFFFF",
  mintSoft: "#DCFCE7",
  mintTint: "#E9F6EE",
  primary: "#15803D",
  primaryBright: "#16A34A",
  forestText: "#0D3B22",
  text: "#111827",
  secondary: "#6B7280",
  border: "#E2EAE5",
  unreadBorder: "#86EFAC",
} as const;

type Category = "All" | "Bookings" | "Charging" | "Orders" | "Offers";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  time: string;
  category: Exclude<Category, "All">;
  icon: keyof typeof Ionicons.glyphMap;
  read: boolean;
};

const ICONS = {
  Bookings: "calendar-outline",
  Charging: "flash-outline",
  Orders: "cube-outline",
  Offers: "gift-outline",
} as const;

const toItem = (n: AppNotification): NotificationItem => ({
  id: String(n.id),
  title: n.title,
  message: n.message,
  category: n.category,
  icon: ICONS[n.category] ?? "notifications-outline",
  read: n.read,
  time: new Date(n.createdAt * 1000).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }),
});

const CATEGORIES: Category[] = [
  "All",
  "Bookings",
  "Charging",
  "Orders",
  "Offers",
];

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");
  const [loading, setLoading] = useState(true);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  useEffect(() => {
    loadNotifications();
  }, []);

  const triggerNotice = (text: string) => {
    setBannerNotice(text);
    setTimeout(() => {
      setBannerNotice((prev) => (prev === text ? null : prev));
    }, 2200);
  };

  const loadNotifications = async () => {
    try {
      setNotifications((await listNotifications()).map(toItem));
    } catch (error: any) {
      triggerNotice(error?.message ?? "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  // Send the change to the server, then show what the server has now
  const apply = async (change: Promise<unknown>, notice: string) => {
    try {
      await change;
      triggerNotice(notice);
    } catch (error: any) {
      triggerNotice(error?.message ?? "Unable to update notifications.");
    }
    await loadNotifications();
  };

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    if (selectedCategory === "All") return notifications;
    return notifications.filter(
      (item) => item.category === selectedCategory
    );
  }, [notifications, selectedCategory]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/(tabs)" as any);
    }
  };

  const markAllRead = () => {
    if (unreadCount === 0) return;
    apply(readAllNotifications(), "All notifications marked as read");
  };

  const markAsRead = (id: string) => {
    const target = notifications.find((item) => item.id === id);
    if (!target || target.read) return;
    apply(readNotification(Number(id)), "Marked as read");
  };

  const removeItemNow = (id: string) => {
    apply(deleteNotificationById(Number(id)), "Notification removed");
  };

  const deleteNotification = (id: string) => {
    if (Platform.OS === "web") {
      removeItemNow(id);
      return;
    }
    Alert.alert("Delete Notification", "Remove this notification?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => removeItemNow(id),
      },
    ]);
  };

  const removeAll = () =>
    apply(
      Promise.all(notifications.map((n) => deleteNotificationById(Number(n.id)))),
      "All notifications cleared"
    );

  const clearAll = () => {
    if (notifications.length === 0) return;

    if (Platform.OS === "web") {
      removeAll();
      return;
    }

    Alert.alert(
      "Clear All Notifications",
      "Are you sure you want to remove all notifications?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: removeAll,
        },
      ]
    );
  };

  const getCategoryIcon = (category: string): keyof typeof Ionicons.glyphMap => {
    switch (category) {
      case "Bookings":
        return "calendar-outline";
      case "Charging":
        return "flash-outline";
      case "Orders":
        return "cube-outline";
      case "Offers":
        return "gift-outline";
      default:
        return "notifications-outline";
    }
  };

  const renderNotification = (item: NotificationItem) => (
    <Pressable
      key={item.id}
      onPress={() => markAsRead(item.id)}
      style={({ pressed }) => [
        styles.notificationCard,
        !item.read && styles.unreadCard,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.notificationIcon,
          !item.read && styles.unreadIconWrap,
        ]}
      >
        <Ionicons
          name={item.icon}
          size={22}
          color={COLORS.primary}
        />
      </View>

      <View style={styles.notificationContent}>
        <View style={styles.notificationTitleRow}>
          <Text style={styles.notificationTitle}>{item.title}</Text>
          {!item.read && <View style={styles.unreadDot} />}
        </View>

        <Text style={styles.notificationMessage}>{item.message}</Text>

        <View style={styles.notificationFooter}>
          <View style={styles.categoryLabel}>
            <Ionicons
              name={getCategoryIcon(item.category)}
              size={12}
              color={COLORS.primary}
            />
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          <Text style={styles.notificationTime}>{item.time}</Text>
        </View>
      </View>

      <Pressable
        onPress={() => deleteNotification(item.id)}
        hitSlop={10}
        style={styles.deleteButton}
        accessibilityLabel={`Delete ${item.title}`}
      >
        <Ionicons name="trash-outline" size={18} color={COLORS.secondary} />
      </Pressable>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.headerDark} />

      {bannerNotice ? (
        <View style={styles.noticePill}>
          <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" />
          <Text style={styles.noticeText}>{bannerNotice}</Text>
        </View>
      ) : null}

      <LinearGradient
        colors={[COLORS.headerDark, COLORS.headerMid, COLORS.headerLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [
              styles.headerButton,
              pressed && styles.pressed,
            ]}
            onPress={handleBack}
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSubtitle}>
              Stay updated with EV Connect
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.headerButton,
              pressed && styles.pressed,
            ]}
            onPress={clearAll}
            accessibilityLabel="Clear all notifications"
          >
            <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </LinearGradient>

      <View style={styles.sheetContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <LinearGradient
            colors={["#0C4527", "#146339", "#1E844E"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.summaryCard}
          >
            <View style={styles.summaryIcon}>
              <Ionicons name="notifications" size={26} color="#86EFAC" />
            </View>
            <View style={styles.summaryText}>
              <Text style={styles.summaryTitle}>Your Updates</Text>
              <Text style={styles.summarySubtitle}>
                {unreadCount === 0
                  ? "You're all caught up!"
                  : `You have ${unreadCount} unread notification${
                      unreadCount === 1 ? "" : "s"
                    }`}
              </Text>
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{unreadCount}</Text>
            </View>
          </LinearGradient>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <Pressable onPress={markAllRead} disabled={unreadCount === 0}>
              <Text
                style={[
                  styles.markAllText,
                  unreadCount === 0 && styles.disabledText,
                ]}
              >
                Mark all as read
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScrollWrap}
            contentContainerStyle={styles.categoryList}
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.categoryButton,
                    active && styles.categoryButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryButtonText,
                      active && styles.categoryButtonTextActive,
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {loading ? (
            <Text style={styles.emptyText}>Loading notifications...</Text>
          ) : filteredNotifications.length > 0 ? (
            filteredNotifications.map(renderNotification)
          ) : (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="notifications-off-outline"
                  size={36}
                  color={COLORS.primary}
                />
              </View>
              <Text style={styles.emptyTitle}>You're all caught up!</Text>
              <Text style={styles.emptyText}>
                No notifications in this category right now.
              </Text>
            </View>
          )}

          <Text style={styles.footerText}>
            You're receiving updates from EV Connect.
          </Text>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}