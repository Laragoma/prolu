import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  MessageSquareText,
  Pencil,
  Send,
  Star,
  Trash2,
  X,
} from "lucide-react-native";
import { styles } from "./ReviewsScreen.styles";

const C = {
  background: "#F6FBF6",
  white: "#FFFFFF",
  green: "#55B96B",
  greenDark: "#3F8F50",
  softGreen: "#EAF7EC",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  orange: "#E99A3D",
  red: "#D94B4B",
};

// Update this list to match the key used by your login screen.
// The helper also checks common token keys and JSON auth objects.
const TOKEN_KEYS = ["access_token", "accessToken", "token", "authToken"];
const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, "");

type Review = {
  id: string;
  stationId: string;
  stationName: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  reply: string;
};

type ReviewStats = {
  averageRating: number;
  totalReviews: number;
  ratingCounts: Record<number, number>;
};

const emptyStats: ReviewStats = {
  averageRating: 0,
  totalReviews: 0,
  ratingCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

async function getAccessToken(): Promise<string> {
  for (const key of TOKEN_KEYS) {
    const value = await AsyncStorage.getItem(key);
    if (!value) continue;

    try {
      const parsed = JSON.parse(value);
      const token =
        parsed?.access_token ??
        parsed?.accessToken ??
        parsed?.token ??
        parsed?.user?.access_token;
      if (typeof token === "string" && token.trim()) return token;
    } catch {
      if (value.trim()) return value.replace(/^"|"$/g, "");
    }
  }

  // Some apps store the complete auth object under a single key.
  for (const key of ["auth", "user", "session"]) {
    const value = await AsyncStorage.getItem(key);
    if (!value) continue;
    try {
      const parsed = JSON.parse(value);
      const token =
        parsed?.access_token ??
        parsed?.accessToken ??
        parsed?.token ??
        parsed?.user?.access_token;
      if (typeof token === "string" && token.trim()) return token;
    } catch {
      // Ignore non-JSON values.
    }
  }

  throw new Error(
    "Supplier login token was not found. Update TOKEN_KEYS in ReviewsScreen.tsx to match your login storage key."
  );
}

async function apiRequest(path: string, options: RequestInit = {}) {
  if (!API_BASE_URL) {
    throw new Error("EXPO_PUBLIC_API_URL is missing from your frontend .env file.");
  }

  const token = await getAccessToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });

  const raw = await response.text();
  let data: any = {};
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = { detail: raw };
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.detail || data?.message || `Request failed (${response.status})`
    );
  }
  return data;
}

function firstValue(source: any, keys: string[], fallback: any = undefined) {
  for (const key of keys) {
    if (source?.[key] !== undefined && source?.[key] !== null) {
      return source[key];
    }
  }
  return fallback;
}

function mapReview(item: any): Review {
  const station = item?.station ?? {};
  const customer = item?.customer ?? item?.user ?? {};
  const replyValue =
    firstValue(item, ["supplier_reply", "reply", "owner_reply"], null) ??
    firstValue(item?.response, ["reply", "text"], "");

  return {
    id: String(firstValue(item, ["id", "review_id"], "")),
    stationId: String(
      firstValue(item, ["station_id", "stationId"], firstValue(station, ["id", "station_id"], ""))
    ),
    stationName: String(
      firstValue(item, ["station_name", "stationName"], firstValue(station, ["name", "station_name"], "Charging station"))
    ),
    customerName: String(
      firstValue(item, ["customer_name", "user_name", "reviewer_name", "reviewer"], firstValue(customer, ["name", "full_name"], "EV customer"))
    ),
    rating: Math.max(1, Math.min(5, Number(firstValue(item, ["rating", "stars"], 0)))),
    comment: String(firstValue(item, ["comment", "review", "feedback", "text"], "")),
    createdAt: String(firstValue(item, ["created_at", "createdAt", "review_date", "date"], "")),
    reply: typeof replyValue === "string" ? replyValue : "",
  };
}

function mapStats(data: any, reviews: Review[]): ReviewStats {
  const source = data?.stats ?? data?.summary ?? data?.statistics ?? data ?? {};
  const countsSource =
    firstValue(source, ["rating_counts", "ratings_count", "distribution", "star_counts"], {}) ?? {};
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  for (const rating of [1, 2, 3, 4, 5]) {
    counts[rating] = Number(
      countsSource?.[rating] ??
      countsSource?.[String(rating)] ??
      countsSource?.[`${rating}_star`] ??
      reviews.filter((review) => review.rating === rating).length
    );
  }

  const total = Number(
    firstValue(source, ["total_reviews", "total", "review_count", "count"], reviews.length)
  );
  const average = Number(
    firstValue(source, ["average_rating", "avg_rating", "average", "rating"], 
      total
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / Math.max(reviews.length, 1)
        : 0
    )
  );

  return {
    averageRating: Number.isFinite(average) ? average : 0,
    totalReviews: Number.isFinite(total) ? total : reviews.length,
    ratingCounts: counts,
  };
}

function formatDate(value: string) {
  if (!value) return "Date not provided";
  // The server sends seconds since 1970; other values are date strings
  const seconds = Number(value);
  const date = new Date(Number.isFinite(seconds) ? seconds * 1000 : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ReviewsScreen() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>(emptyStats);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [stationFilter, setStationFilter] = useState("All stations");
  const [ratingFilter, setRatingFilter] = useState(0);
  const [unansweredOnly, setUnansweredOnly] = useState(false);
  const [replyReview, setReplyReview] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState("");
  const [savingReply, setSavingReply] = useState(false);

  const loadReviews = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/suppliers/me/reviews", { method: "GET" });
      const list = Array.isArray(data)
        ? data
        : data?.reviews ?? data?.items ?? data?.data?.reviews ?? data?.data ?? [];

      if (!Array.isArray(list)) {
        throw new Error("The reviews endpoint returned an unexpected response.");
      }

      const mapped = list.map(mapReview);
      setReviews(mapped);
      setStats(mapStats(data, mapped));
    } catch (err: any) {
      setError(err?.message || "Unable to load customer reviews.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const stations = useMemo(() => {
    const unique = new Map<string, string>();
    reviews.forEach((review) => {
      if (review.stationId || review.stationName) {
        unique.set(review.stationId || review.stationName, review.stationName);
      }
    });
    return Array.from(unique.entries()).map(([id, name]) => ({ id, name }));
  }, [reviews]);

  const filteredReviews = useMemo(
    () =>
      reviews.filter((review) => {
        const matchesStation =
          stationFilter === "All stations" ||
          review.stationId === stationFilter ||
          review.stationName === stationFilter;
        const matchesRating = ratingFilter === 0 || review.rating === ratingFilter;
        const matchesUnanswered = !unansweredOnly || !review.reply.trim();
        return matchesStation && matchesRating && matchesUnanswered;
      }),
    [reviews, stationFilter, ratingFilter, unansweredOnly]
  );

  function openReply(review: Review) {
    setReplyReview(review);
    setReplyText(review.reply);
  }

  async function saveReply() {
    if (!replyReview) return;
    if (!replyText.trim()) {
      Alert.alert("Reply required", "Please enter a reply before saving.");
      return;
    }

    setSavingReply(true);
    try {
      await apiRequest(
        `/suppliers/me/reviews/${encodeURIComponent(replyReview.id)}/reply`,
        {
          method: "PUT",
          body: JSON.stringify({ reply: replyText.trim() }),
        }
      );
      setReplyReview(null);
      setReplyText("");
      await loadReviews(false);
      Alert.alert("Saved", "Your reply has been saved.");
    } catch (err: any) {
      Alert.alert("Unable to save reply", err?.message || "Please try again.");
    } finally {
      setSavingReply(false);
    }
  }

  function confirmDelete(review: Review) {
    // Alert does nothing on web, so use the browser's own question box there
    if (Platform.OS === "web") {
      if ((globalThis as any).confirm("Delete your reply?")) {
        apiRequest(`/suppliers/me/reviews/${encodeURIComponent(review.id)}/reply`, {
          method: "DELETE",
        })
          .then(() => loadReviews(false))
          .catch((err: any) => setError(err?.message || "Unable to delete reply."));
      }
      return;
    }

    Alert.alert(
      "Delete reply?",
      "This will remove your reply from this customer review.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await apiRequest(
                `/suppliers/me/reviews/${encodeURIComponent(review.id)}/reply`,
                { method: "DELETE" }
              );
              await loadReviews(false);
              Alert.alert("Deleted", "Your reply has been deleted.");
            } catch (err: any) {
              Alert.alert("Unable to delete reply", err?.message || "Please try again.");
            }
          },
        },
      ]
    );
  }

  const totalForBars = Math.max(stats.totalReviews, 1);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={C.background} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={21} color={C.text} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Customer Reviews</Text>
          <Text style={styles.headerSubtitle}>Read feedback and manage your replies</Text>
        </View>
        <View style={styles.headerIcon}>
          <MessageSquareText size={21} color={C.greenDark} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadReviews(false);
            }}
            tintColor={C.green}
          />
        }
      >
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, styles.averageCard]}>
            <Text style={styles.summaryLabel}>Average rating</Text>
            <View style={styles.averageLine}>
              <Text style={styles.averageValue}>{stats.averageRating.toFixed(1)}</Text>
              <Star size={23} color={C.orange} fill={C.orange} />
            </View>
            <Text style={styles.summaryHint}>Out of 5.0</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total reviews</Text>
            <Text style={styles.totalValue}>{stats.totalReviews}</Text>
            <Text style={styles.summaryHint}>Customer feedback received</Text>
          </View>
        </View>

        <View style={styles.distributionCard}>
          <Text style={styles.sectionTitle}>Rating breakdown</Text>
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = stats.ratingCounts[rating] ?? 0;
            const percentage = Math.min(100, (count / totalForBars) * 100);
            return (
              <View key={rating} style={styles.ratingRow}>
                <Text style={styles.ratingLabel}>{rating} ★</Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${percentage}%` }]} />
                </View>
                <Text style={styles.ratingCount}>{count}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.filterCard}>
          <Text style={styles.sectionTitle}>Filter reviews</Text>
          <Text style={styles.filterLabel}>Station</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              <FilterChip
                label="All stations"
                active={stationFilter === "All stations"}
                onPress={() => setStationFilter("All stations")}
              />
              {stations.map((station) => (
                <FilterChip
                  key={station.id}
                  label={station.name}
                  active={stationFilter === station.id || stationFilter === station.name}
                  onPress={() => setStationFilter(station.id || station.name)}
                />
              ))}
            </View>
          </ScrollView>

          <Text style={styles.filterLabel}>Rating</Text>
          <View style={styles.chipRow}>
            {[0, 5, 4, 3, 2, 1].map((rating) => (
              <FilterChip
                key={rating}
                label={rating === 0 ? "All" : `${rating} ★`}
                active={ratingFilter === rating}
                onPress={() => setRatingFilter(rating)}
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.unansweredToggle}
            onPress={() => setUnansweredOnly((value) => !value)}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, unansweredOnly && styles.checkboxActive]}>
              {unansweredOnly ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={styles.unansweredText}>Show unanswered reviews only</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listHeading}>
          <View>
            <Text style={styles.sectionTitle}>Customer feedback</Text>
            <Text style={styles.listSubtitle}>{filteredReviews.length} reviews found</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              setStationFilter("All stations");
              setRatingFilter(0);
              setUnansweredOnly(false);
            }}
          >
            <Text style={styles.resetText}>Reset filters</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={C.green} />
            <Text style={styles.stateText}>Loading customer reviews...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.errorTitle}>Couldn't load reviews</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => loadReviews()}>
              <Text style={styles.retryText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : filteredReviews.length === 0 ? (
          <View style={styles.stateCard}>
            <MessageSquareText size={30} color={C.green} />
            <Text style={styles.emptyTitle}>No reviews found</Text>
            <Text style={styles.stateText}>
              Customer reviews will appear here after EV drivers submit feedback.
            </Text>
          </View>
        ) : (
          filteredReviews.map((review) => (
            <View key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {review.customerName.trim().charAt(0).toUpperCase() || "C"}
                  </Text>
                </View>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{review.customerName}</Text>
                  <Text style={styles.reviewDate}>{formatDate(review.createdAt)}</Text>
                </View>
                <View style={styles.ratingPill}>
                  <Star size={13} color={C.orange} fill={C.orange} />
                  <Text style={styles.ratingPillText}>{review.rating}/5</Text>
                </View>
              </View>

              <Text style={styles.stationName}>{review.stationName}</Text>
              <Text style={styles.comment}>{review.comment || "No written comment provided."}</Text>

              {review.reply.trim() ? (
                <View style={styles.replyBox}>
                  <Text style={styles.replyHeading}>Your reply</Text>
                  <Text style={styles.replyText}>{review.reply}</Text>
                </View>
              ) : (
                <Text style={styles.awaitingReply}>You haven't replied to this review yet.</Text>
              )}

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.replyButton} onPress={() => openReply(review)}>
                  {review.reply.trim() ? (
                    <Pencil size={15} color={C.white} />
                  ) : (
                    <Send size={15} color={C.white} />
                  )}
                  <Text style={styles.replyButtonText}>
                    {review.reply.trim() ? "Edit reply" : "Reply"}
                  </Text>
                </TouchableOpacity>

                {review.reply.trim() ? (
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => confirmDelete(review)}
                  >
                    <Trash2 size={15} color={C.red} />
                    <Text style={styles.deleteButtonText}>Delete reply</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ))
        )}
        <View style={{ height: 28 }} />
      </ScrollView>

      <Modal
        visible={!!replyReview}
        transparent
        animationType="fade"
        onRequestClose={() => setReplyReview(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setReplyReview(null)}>
          <Pressable style={styles.replyModal} onPress={(event) => event.stopPropagation()}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {replyReview?.reply ? "Edit your reply" : "Reply to customer"}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {replyReview?.customerName ?? ""}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setReplyReview(null)} style={styles.closeButton}>
                <X size={20} color={C.muted} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.replyInput}
              value={replyText}
              onChangeText={setReplyText}
              placeholder="Write a polite response to the customer..."
              placeholderTextColor="#9AA99C"
              multiline
              textAlignVertical="top"
              maxLength={1000}
            />
            <Text style={styles.characterCount}>{replyText.length}/1000</Text>
            <TouchableOpacity
              style={[styles.saveButton, savingReply && styles.disabledButton]}
              onPress={saveReply}
              disabled={savingReply}
            >
              {savingReply ? (
                <ActivityIndicator color={C.white} />
              ) : (
                <>
                  <Send size={16} color={C.white} />
                  <Text style={styles.saveButtonText}>Save reply</Text>
                </>
              )}
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.filterChip, active && styles.filterChipActive]}
    >
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}
