import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { radii, spacing } from "../../theme";

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  intensity?: number;
  /** Toggle the green bottom/ambient glow seen on active cards */
  glow?: boolean;
}

export default function GlassCard({
  children,
  style,
  padding = spacing.md,
  intensity = 35,
  glow = false,
}: GlassCardProps) {
  return (
    <View style={[styles.shell, glow && styles.glowShadow, style]}>
      {/* 1. Outer Gradient Border (creates the bright top rim & dark bottom rim) */}
      <LinearGradient
        colors={
          glow
            ? [
                "rgba(255, 255, 255, 0.35)",
                "rgba(34, 211, 102, 0.15)",
                "rgba(34, 211, 102, 0.65)",
              ]
            : [
                "rgba(255, 255, 255, 0.25)",
                "rgba(255, 255, 255, 0.06)",
                "rgba(255, 255, 255, 0.02)",
              ]
        }
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.borderGradient}
      >
        {/* 2. Inner Container masked slightly inside to reveal the 1px gradient border */}
        <View style={styles.innerContainer}>
          {/* 3. Frosted Blur Layer */}
          <BlurView
            intensity={intensity}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />

          {/* 4. Surface Sheen & Bottom Ambient Glow */}
          <LinearGradient
            colors={
              glow
                ? [
                    "rgba(255, 255, 255, 0.09)",
                    "rgba(14, 22, 18, 0.65)",
                    "rgba(34, 211, 102, 0.22)",
                  ]
                : [
                    "rgba(255, 255, 255, 0.07)",
                    "rgba(18, 22, 20, 0.72)",
                    "rgba(10, 14, 12, 0.85)",
                  ]
            }
            locations={[0, 0.5, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.content, { padding }]}
          >
            {children}
          </LinearGradient>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: radii.lg,
    // Subtle dark elevation shadow for standard cards
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  glowShadow: {
    // Emerald ambient outer glow for featured/active cards
    shadowColor: "#22D366",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  borderGradient: {
    borderRadius: radii.lg,
    padding: 1.2, // Acts as the border width
  },
  innerContainer: {
    flex: 1,
    borderRadius: radii.lg - 1,
    overflow: "hidden",
    backgroundColor: "rgba(15, 20, 18, 0.55)", // Fallback/base tint for Android BlurView
  },
  content: {
    flex: 1,
    gap: spacing.sm,
  },
});
