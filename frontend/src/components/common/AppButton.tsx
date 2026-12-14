import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
} from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { colors, spacing } from "../../theme";

interface AppButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "glass" | "outline";
  /** Optional left/right icons to match chips like "Available" or "Get Started ->" */
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** Compact pill sizing for filter chips */
  size?: "md" | "sm";
  style?: ViewStyle;
}

export default function AppButton({
  title,
  onPress,
  disabled,
  loading,
  variant = "primary",
  leftIcon,
  rightIcon,
  size = "md",
  style,
}: AppButtonProps) {
  const isPrimary = variant === "primary";
  const isGlass = variant === "glass";
  const isOutline = variant === "outline";
  const isSmall = size === "sm";

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="small"
          color={isPrimary ? "#06140C" : "#FFFFFF"}
        />
      );
    }

    return (
      <View style={styles.row}>
        {leftIcon && <View style={styles.iconSlot}>{leftIcon}</View>}
        <Text
          style={[
            styles.label,
            isSmall && styles.smLabel,
            isPrimary && styles.primaryLabel,
            isGlass && styles.glassLabel,
            isOutline && styles.outlineLabel,
          ]}
        >
          {title}
        </Text>
        {rightIcon && <View style={styles.iconSlot}>{rightIcon}</View>}
      </View>
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.shell,
        isPrimary && styles.primaryShadow,
        style,
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {isGlass ? (
        /* Frosted Dark Glass Pill (e.g., "Highly Reliable", "Fast Charger") */
        <LinearGradient
          colors={
            [
              "rgba(255, 255, 255, 0.28)",
              "rgba(255, 255, 255, 0.08)",
              "rgba(255, 255, 255, 0.03)",
            ] as const
          }
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.glassBorder}
        >
          <View style={styles.glassInner}>
            <BlurView
              intensity={30}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={
                [
                  "rgba(255, 255, 255, 0.09)",
                  "rgba(18, 24, 21, 0.72)",
                  "rgba(10, 15, 13, 0.88)",
                ] as const
              }
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={[styles.base, isSmall && styles.smBase]}
            >
              {renderContent()}
            </LinearGradient>
          </View>
        </LinearGradient>
      ) : isPrimary ? (
        /* Glowing Emerald Pill (e.g., "Available", "Get Started ->") */
        <LinearGradient
          colors={["#38F27D", "#22D366", "#18A950"] as const}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.base, styles.primaryBorder, isSmall && styles.smBase]}
        >
          {renderContent()}
        </LinearGradient>
      ) : (
        /* Outline Variant */
        <View style={[styles.base, styles.outline, isSmall && styles.smBase]}>
          {renderContent()}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: 999, // Full pill shape matching the screenshot
  },
  base: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
  },
  smBase: {
    minHeight: 36,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  iconSlot: {
    justifyContent: "center",
    alignItems: "center",
  },

  /* Primary (Bright Emerald Pill) */
  primaryShadow: {
    shadowColor: "#22D366",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  primaryBorder: {
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
  },
  primaryLabel: {
    color: "#05140B",
    fontWeight: "700",
  },

  /* Glass (Dark Frosted Pill with Top Rim Highlight) */
  glassBorder: {
    borderRadius: 999,
    padding: 1.1, // Creates the crisp 1px gradient rim light
  },
  glassInner: {
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: "rgba(16, 22, 19, 0.6)",
  },
  glassLabel: {
    color: "#F2F7F4",
    fontWeight: "600",
  },

  /* Outline */
  outline: {
    backgroundColor: "rgba(34, 211, 102, 0.06)",
    borderWidth: 1,
    borderColor: colors.primary,
  },
  outlineLabel: {
    color: colors.primary,
    fontWeight: "700",
  },

  /* Typography & Interaction */
  label: {
    fontSize: 15,
    letterSpacing: 0.2,
  },
  smLabel: {
    fontSize: 13,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.5,
  },
});
