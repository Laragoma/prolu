import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  getMyReview,
  listReviews,
  saveMyReview,
  type StationReview,
} from "../../services/api/bookings";

const stars = (rating: number) => "★".repeat(rating) + "☆".repeat(5 - rating);

export default function StationReviewsScreen() {
  const params = useLocalSearchParams<{ stationId?: string; stationName?: string }>();
  const stationId = Number(params.stationId);

  const [reviews, setReviews] = useState<StationReview[]>([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [exists, setExists] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [all, mine] = await Promise.all([listReviews(stationId), getMyReview(stationId)]);
    setReviews(all);
    setExists(Boolean(mine));
    if (mine) {
      setRating(mine.rating);
      setComment(mine.comment ?? "");
    }
  }, [stationId]);

  useEffect(() => {
    load().catch((error) => setMessage(error?.message ?? "Unable to load reviews."));
  }, [load]);

  const save = async () => {
    if (saving) return;
    if (!rating) {
      setMessage("Tap a star to choose your rating.");
      return;
    }
    setSaving(true);
    try {
      await saveMyReview(stationId, { rating, comment: comment.trim() }, exists);
      await load();
      setMessage("Your review is saved.");
    } catch (error: any) {
      setMessage(error?.message ?? "Unable to save your review.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/Users/(tabs)/book-slot" as any)
          }
        >
          <Text style={styles.link}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Reviews</Text>
        <Text style={styles.muted}>{params.stationName}</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>{exists ? "Your review" : "Write a review"}</Text>
          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((value) => (
              <Pressable
                key={value}
                onPress={() => setRating(value)}
                accessibilityLabel={`${value} stars`}
              >
                <Text style={styles.bigStar}>{value <= rating ? "★" : "☆"}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={styles.input}
            value={comment}
            onChangeText={setComment}
            placeholder="How was your charging experience?"
            placeholderTextColor="#A5B5AC"
            maxLength={1000}
            multiline
          />
          <Pressable style={styles.button} onPress={save}>
            <Text style={styles.buttonText}>
              {saving ? "Saving..." : exists ? "Update review" : "Post review"}
            </Text>
          </Pressable>
          {message ? <Text style={styles.message}>{message}</Text> : null}
        </View>

        {reviews.length === 0 ? <Text style={styles.muted}>No reviews yet.</Text> : null}
        {reviews.map((review) => (
          <View key={review.id} style={styles.card}>
            <Text style={styles.heading}>{review.reviewer}</Text>
            <Text style={styles.link}>{stars(review.rating)}</Text>
            <Text style={styles.muted}>
              {new Date(review.createdAt * 1000).toLocaleDateString("en-IN")}
            </Text>
            {review.comment ? <Text style={styles.body}>{review.comment}</Text> : null}
            {review.reply ? (
              <View style={styles.reply}>
                <Text style={styles.link}>Reply from the station</Text>
                <Text style={styles.body}>{review.reply}</Text>
              </View>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#071B17" },
  content: { padding: 18, gap: 12 },
  title: { color: "#E8F0EB", fontSize: 25, fontWeight: "800" },
  heading: { color: "#E8F0EB", fontSize: 15, fontWeight: "800" },
  body: { color: "#E8F0EB", fontSize: 13 },
  muted: { color: "#A5B5AC", fontSize: 12 },
  link: { color: "#39EF75", fontSize: 13, fontWeight: "700" },
  card: {
    backgroundColor: "#0B2B20",
    borderColor: "#286D4C",
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    gap: 8,
  },
  starRow: { flexDirection: "row", gap: 10 },
  bigStar: { color: "#39EF75", fontSize: 32 },
  input: {
    color: "#E8F0EB",
    borderColor: "#286D4C",
    borderWidth: 1,
    borderRadius: 13,
    minHeight: 80,
    padding: 12,
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#39EF75",
    borderRadius: 13,
    paddingVertical: 13,
    alignItems: "center",
  },
  buttonText: { color: "#052719", fontWeight: "800" },
  message: { color: "#E8F0EB", textAlign: "center" },
  reply: { borderLeftColor: "#39EF75", borderLeftWidth: 3, paddingLeft: 10, gap: 3 },
});
