
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";

const GREEN = "#39EF75";

export default function PlaceholderScreen({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={["#071B17", "#0A211A", "#071B17"]}
        style={styles.container}
      >
        <View style={styles.content}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#071B17",
  },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  title: {
    color: GREEN,
    fontSize: 25,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#AABBB3",
    fontSize: 14,
    marginTop: 10,
    textAlign: "center",
  },
});
