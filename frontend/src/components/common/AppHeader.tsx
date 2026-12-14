import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { colors, spacing } from "../../theme";
export default function AppHeader({
  title,
  onBack,
  subtitle,
}: {
  title: string;
  onBack?: () => void;
  subtitle?: string;
}) {
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable
          accessibilityLabel="Go back"
          onPress={onBack}
          style={styles.back}
        >
          <ArrowLeft color={colors.text} size={22} />
        </Pressable>
      ) : null}
      <View>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  back: { padding: 8 },
  title: { fontSize: 22, fontWeight: "700", color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 3 },
});
