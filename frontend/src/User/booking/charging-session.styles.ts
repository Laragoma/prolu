import { StyleSheet } from "react-native";

const COLORS = {
  background: "#001B0D",
  backgroundLight: "#00351C",
  glass: "rgba(0, 55, 29, 0.72)",
  glassLight: "rgba(0, 85, 43, 0.48)",
  green: "#19F58C",
  neon: "#24FF83",
  bright: "#42FF91",
  text: "#FFFFFF",
  muted: "#D0EBDD",
  border: "rgba(25, 245, 140, 0.75)",
  red: "#FF3948",
};

export const styles = StyleSheet.create({
  // MAIN SCREEN
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 30,
  },

  // HEADER
  header: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "rgba(0, 255, 125, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.3,
    borderColor: "rgba(25, 245, 140, 0.65)",
    shadowColor: COLORS.neon,
    shadowOpacity: 0.35,
    shadowRadius: 9,
    elevation: 5,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 0.3,
  },

  headerStatus: {
    width: 42,
    height: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: COLORS.green,
    shadowColor: COLORS.neon,
    shadowOpacity: 0.9,
    shadowRadius: 7,
  },

  // STATION HEADER
  stationHeader: {
    alignItems: "center",
    marginTop: 5,
    marginBottom: 13,
  },

  stationName: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "900",
    letterSpacing: 0.4,
  },

  stationSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5,
  },

  // CIRCULAR PROGRESS
  progressSection: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    marginBottom: 19,
  },

  progressOuterGlow: {
    width: 340,
    height: 340,
    maxWidth: "100%",
    borderRadius: 180,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 255, 100, 0.07)",
    borderWidth: 2,
    borderColor: "rgba(28, 255, 126, 0.35)",
    shadowColor: COLORS.neon,
    shadowOpacity: 0.8,
    shadowRadius: 28,
    elevation: 18,
  },

  progressRing: {
    width: "91%",
    height: "91%",
    borderRadius: 180,
    borderWidth: 12,
    borderTopColor: "#24FF83",
    borderRightColor: "#19F58C",
    borderBottomColor: "#0B713D",
    borderLeftColor: "#42FF91",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.green,
    shadowOpacity: 0.9,
    shadowRadius: 23,
    elevation: 14,
    backgroundColor: "rgba(0, 255, 100, 0.04)",
  },

  progressInner: {
    width: "92%",
    height: "92%",
    borderRadius: 180,
    backgroundColor: "rgba(0, 48, 24, 0.94)",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 0,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "rgba(25, 245, 140, 0.22)",
  },

  progressNumber: {
    color: COLORS.text,
    fontSize: 57,
    fontWeight: "900",
    lineHeight: 65,
    marginTop: 0,
    letterSpacing: -1,
  },

  percent: {
    fontSize: 31,
    fontWeight: "900",
  },

  chargingLabel: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 0,
    letterSpacing: 0.2,
  },

  progressDivider: {
    width: "76%",
    height: 1.5,
    backgroundColor: "rgba(29, 245, 135, 0.38)",
    marginTop: 9,
    marginBottom: 8,
  },

  // ENERGY AND DURATION
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: 4,
  },

  metric: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },

  metricDivider: {
    height: 48,
    width: 1.5,
    backgroundColor: "rgba(28, 245, 135, 0.55)",
  },

  metricValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 0.1,
  },

  metricLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },

  // GLASS STATUS CARD
  statusCard: {
    width: "100%",
    borderRadius: 25,
    padding: 19,
    backgroundColor: COLORS.glass,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 16,
    shadowColor: COLORS.green,
    shadowOpacity: 0.3,
    shadowRadius: 17,
    elevation: 9,
  },

  statusHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  liveDot: {
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: COLORS.bright,
    shadowColor: COLORS.neon,
    shadowOpacity: 0.8,
    shadowRadius: 7,
  },

  stoppedDot: {
    backgroundColor: COLORS.red,
  },

  statusTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 0.1,
  },

  statusDescription: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 9,
    marginBottom: 12,
    lineHeight: 20,
  },

  // GREEN START CHARGING BUTTON
  startButton: {
    minHeight: 53,
    width: "100%",
    borderRadius: 30,
    borderWidth: 1.8,
    borderColor: COLORS.green,
    backgroundColor: "rgba(25, 245, 140, 0.16)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 10,
    shadowColor: COLORS.green,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 6,
  },

  startButtonText: {
    color: COLORS.green,
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 0.3,
  },

  // RED STOP CHARGING BUTTON
  stopButton: {
    minHeight: 56,
    width: "100%",
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#FF4555",
    backgroundColor: "rgba(100, 12, 20, 0.72)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
    marginTop: 12,
    shadowColor: COLORS.red,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 7,
  },

  stopButtonText: {
    color: "#FF6673",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 0.3,
  },

  buttonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },

  // LIVE GRAPH
  graphCard: {
    width: "100%",
    borderRadius: 24,
    padding: 16,
    backgroundColor: COLORS.glass,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 16,
    shadowColor: COLORS.green,
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },

  graphHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  graphTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  graphTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "900",
  },

  chartContainer: {
    width: "100%",
    height: 165,
    overflow: "hidden",
  },

  graphLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 3,
    marginTop: 5,
  },

  graphLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
  },

  // EXTRA SESSION DETAILS
  sessionInfoCard: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: COLORS.glass,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 15,
    shadowColor: COLORS.green,
    shadowOpacity: 0.23,
    shadowRadius: 12,
    elevation: 6,
  },

  infoRow: {
    minHeight: 45,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(25, 245, 140, 0.22)",
  },

  infoLabel: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },

  infoValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "900",
    maxWidth: "55%",
    textAlign: "right",
  },

  // FOOTER
  footerText: {
    color: "#B8E9CC",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 15,
    marginBottom: 8,
  },
});

export default styles;