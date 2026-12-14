
import React, { useCallback, useState } from "react";
import {
  Platform,
  View,
  Text,
  FlatList,
  Pressable,
  Image,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { ArrowLeft, BookmarkCheck, MapPin, Star, Trash2 } from "lucide-react-native";

import {
  getSavedStations,
  removeSavedStation,
} from "../../User/user_profile/data/savedStations";
import {styles} from "./SavedStationsScreen.styles";


const COLORS = {
  background: "#071B17",
  card: "#0B2B20",
  primary: "#39EF75",
  text: "#E8F0EB",
  secondary: "#A5B5AC",
  border: "#286D4C",
};

export default function SavedStationsScreen() {
  const router = useRouter();
  const [stations, setStations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStations = async () => {
    setLoading(true);
    try {
      setStations(await getSavedStations());
    } catch {
      setStations([]);
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadStations();
    }, [])
  );

  const handleRemove = (id: string | number, name: string) => {
    // Alert buttons do nothing on web
    if (Platform.OS === "web") {
      if ((globalThis as any).confirm(`Remove ${name} from your saved stations?`)) {
        removeSavedStation(id).then(loadStations);
      }
      return;
    }
    Alert.alert(
      "Remove Saved Station",
      `Remove ${name} from your saved stations?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            await removeSavedStation(id);
            await loadStations();
          },
        },
      ]
    );
  };

  const openStation = (id: string | number) => {
  router.push({
    pathname: "/Users/station-details/[id]",
    params: { id: String(id) },
  } as any);
};

  const renderStation = ({ item }: { item: any }) => (
    <Pressable
      style={styles.stationCard}
      onPress={() => openStation(item.id)}
    >
      {item.image ? (
        <Image
          source={{ uri: item.image }}
          style={styles.stationImage}
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <MapPin size={28} color={COLORS.primary} />
        </View>
      )}

      <View style={styles.stationInfo}>
        <Text style={styles.stationName} numberOfLines={1}>
          {item.name}
        </Text>

        <View style={styles.addressRow}>
          <MapPin size={13} color={COLORS.secondary} />
          <Text style={styles.address} numberOfLines={2}>
            {item.address}
          </Text>
        </View>

        <View style={styles.detailsRow}>
          <Star size={14} color="#FFD166" fill="#FFD166" />
          <Text style={styles.rating}>
            {item.rating ?? "—"}
          </Text>

          {item.distance ? (
            <Text style={styles.distance}>
              • {item.distance}
            </Text>
          ) : null}
        </View>
      </View>

      <Pressable
        style={styles.removeButton}
        hitSlop={10}
        onPress={() => handleRemove(item.id, item.name)}
      >
        <BookmarkCheck
          size={22}
          color={COLORS.primary}
        />
      </Pressable>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
  onPress={() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/shop/profile" as any);
    }
  }}
  style={styles.backButton}
  hitSlop={10}
>
  <ArrowLeft size={23} color={COLORS.text} />
</Pressable>
        <Text style={styles.headerTitle}>Saved Stations</Text>

        <View style={{ width: 40 }} />
      </View>

      <Text style={styles.subtitle}>
        Your favourite charging stations, all in one place.
      </Text>

      {loading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Loading saved stations...</Text>
        </View>
      ) : stations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <BookmarkCheck
            size={52}
            color={COLORS.primary}
          />
          <Text style={styles.emptyTitle}>No saved stations yet</Text>
          <Text style={styles.emptyText}>
            Tap the bookmark icon on a station to save it here.
          </Text>
          <Pressable
            style={styles.exploreButton}
            onPress={() => router.replace("/Users/saved-stations" as any)}
          >
            <Text style={styles.exploreButtonText}>Explore Stations</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={stations}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderStation}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}
