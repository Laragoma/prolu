import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";

export default function ChargersScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="light" />

      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Pressable
              style={styles.backButton}
              onPress={() => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/shop");
  }
}}>
              <Text style={styles.backButtonText}>‹</Text>
            </Pressable>

            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>My Chargers</Text>
              <Text style={styles.headerSubtitle}>
                Manage and monitor your paired EV charging points
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.emptyText}>
            No chargers connected yet.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#031D15",
  },

  container: {
    flex: 1,
    backgroundColor: "#031D15",
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(57,239,117,0.25)",
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#39EF75",
    backgroundColor: "#092F21",
    justifyContent: "center",
    alignItems: "center",
  },

  backButtonText: {
    color: "#39EF75",
    fontSize: 32,
    lineHeight: 36,
    marginTop: -4,
  },

  headerText: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  headerSubtitle: {
    fontSize: 13,
    color: "#A6C1B2",
    marginTop: 3,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 90,
  },

  emptyText: {
    fontSize: 15,
    color: "#A6C1B2",
  },
});