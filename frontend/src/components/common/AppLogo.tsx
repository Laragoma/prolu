import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Zap } from "lucide-react-native";
import { colors, radii, spacing } from "../../theme";
export default function AppLogo({ size = 42 }: { size?: number }) {
  return (
    <View
      style={[
        styles.wrap,
        { width: size, height: size, borderRadius: size * 0.28 },
      ]}
    >
      <Zap
        color={colors.background}
        fill={colors.background}
        size={size * 0.55}
      />
      <Text style={styles.hidden}>Zap</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  hidden: { position: "absolute", opacity: 0 },
});
