import { StyleSheet } from "react-native";

const GREEN = "#00FF88";
const MUTED = "#9EADAA";
const CARD = "rgba(18,28,24,0.8)";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0F0D",
  },

  container: {
    flex: 1,
    backgroundColor: "#0A0F0D",
  },

  header: {
    height: 62,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.5)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: GREEN,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },

  scrollContent: {
    padding: 18,
    paddingBottom: 35,
  },

  heroCard: {
    backgroundColor: CARD,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.6)",
    padding: 24,
    alignItems: "center",
    shadowColor: GREEN,
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  heroIcon: {
    width: 82,
    height: 82,
    borderRadius: 26,
    backgroundColor: "rgba(0,255,136,0.10)",
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.35)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "900",
    textAlign: "center",
  },

  heroSubtitle: {
    color: MUTED,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 10,
  },

  rewardTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 30,
    backgroundColor: "rgba(0,255,136,0.10)",
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.35)",
  },

  rewardTagText: {
    color: GREEN,
    fontWeight: "700",
    fontSize: 13,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 28,
    marginBottom: 14,
  },

  codeCard: {
    backgroundColor: CARD,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.6)",
    padding: 19,
    shadowColor: GREEN,
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 6,
  },

  cardSubtitle: {
    color: MUTED,
    fontSize: 13,
    textAlign: "center",
  },

  codeBox: {
    minHeight: 62,
    marginTop: 17,
    marginBottom: 18,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: GREEN,
    backgroundColor: "rgba(0,255,136,0.06)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  referralCode: {
    color: GREEN,
    fontSize: 21,
    fontWeight: "900",
    letterSpacing: 2,
  },

  copyButton: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "rgba(0,255,136,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  shareButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: GREEN,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: GREEN,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 7,
  },

  shareButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "900",
  },

  stepsCard: {
    backgroundColor: CARD,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.5)",
    padding: 18,
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  stepIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "rgba(0,255,136,0.10)",
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },

  stepContent: {
    flex: 1,
  },

  stepTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  stepDescription: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  stepDivider: {
    height: 1,
    backgroundColor: "rgba(0,255,136,0.15)",
    marginVertical: 17,
    marginLeft: 62,
  },

  noteCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 18,
    padding: 15,
    borderRadius: 16,
    backgroundColor: "rgba(0,255,136,0.06)",
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.25)",
  },

  noteText: {
    flex: 1,
    color: MUTED,
    fontSize: 12,
    lineHeight: 19,
  },
});