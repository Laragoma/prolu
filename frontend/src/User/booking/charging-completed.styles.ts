import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const COLORS = {
  background: "#001B0D",
  backgroundDark: "#001407",
  card: "#00391B",
  cardLight: "#064522",
  cardInner: "rgba(0, 255, 120, 0.08)",
  green: "#19F58C",
  neon: "#24FF83",
  bright: "#42FF91",
  white: "#FFFFFF",
  muted: "#D0EBDD",
  border: "rgba(25, 245, 140, 0.75)",
  yellow: "#FFD52A",
  darkText: "#001B0D",
};

const styles = StyleSheet.create({

  // MAIN SCREEN
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 35,
  },

  // HEADER
  header: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    position: "relative",
  },

  brand: {
    display: "none",
  },

  headerTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 0.3,
    textAlign: "center",
  },

  // SUCCESS SECTION
  successIconContainer: {
    width: "100%",
    minHeight: 300,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.green,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 28,
    marginBottom: 20,
    shadowColor: COLORS.neon,
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },

  successIconCircle: {
    width: 145,
    height: 145,
    borderRadius: 75,
    borderWidth: 10,
    borderColor: COLORS.green,
    backgroundColor: "rgba(25, 245, 140, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
    shadowColor: COLORS.neon,
    shadowOpacity: 0.9,
    shadowRadius: 22,
    elevation: 15,
  },

  successTitle: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 4,
    letterSpacing: 0.2,
  },

  successSubtitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 24,
  },

  // CO2 SAVED AND REWARD POINTS
  rewardRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 20,
  },

  rewardCard: {
    flex: 1,
    minHeight: 155,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.green,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
    shadowColor: COLORS.green,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 7,
  },

  rewardLabel: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "600",
    marginTop: 12,
    textAlign: "center",
  },

  rewardValue: {
    color: COLORS.green,
    fontSize: 25,
    fontWeight: "900",
    marginTop: 5,
  },

  // SESSION SUMMARY CARD
  summaryCard: {
    width: "100%",
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.green,
    borderRadius: 25,
    padding: 18,
    marginBottom: 18,
    shadowColor: COLORS.neon,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 9,
  },

  cardTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 18,
  },

  // SESSION ID
  sessionIdBox: {
    width: "100%",
    minHeight: 82,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: "rgba(25, 245, 140, 0.45)",
    borderRadius: 16,
    padding: 15,
    justifyContent: "center",
    marginBottom: 18,
  },

  label: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.7,
  },

  sessionId: {
    color: COLORS.green,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 8,
  },

  // CHARGING STATION
  stationRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    marginBottom: 12,
  },

  detailIcon: {
    width: 62,
    height: 62,
    borderRadius: 17,
    backgroundColor: "rgba(25, 245, 140, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  detailTextContainer: {
    flex: 1,
    justifyContent: "center",
  },

  detailValue: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "900",
    marginTop: 7,
  },

  detailSubValue: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5,
    lineHeight: 18,
  },

  // DIVIDER
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "rgba(25, 245, 140, 0.4)",
    marginVertical: 17,
  },

  // DURATION AND ENERGY
  statsRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-between",
    gap: 12,
  },

  statItem: {
    flex: 1,
    minHeight: 112,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: "rgba(25, 245, 140, 0.3)",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    gap: 7,
  },

  statDivider: {
    display: "none",
  },

  statValue: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 4,
  },

  // DATE AND STOP TIME
  infoRow: {
    minHeight: 45,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(25, 245, 140, 0.18)",
    paddingVertical: 9,
  },

  infoValue: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
    maxWidth: "58%",
    textAlign: "right",
  },

  // TOTAL AMOUNT
  amountBox: {
    width: "100%",
    minHeight: 75,
    backgroundColor: "rgba(25, 245, 140, 0.12)",
    borderRadius: 15,
    padding: 14,
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(25, 245, 140, 0.35)",
  },

  amountLabel: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.5,
  },

  amountSubtext: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  amountValue: {
    color: COLORS.green,
    fontSize: 21,
    fontWeight: "900",
  },

  // COMPLETED STATUS
  completedStatus: {
    minHeight: 43,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 13,
  },

  completedStatusText: {
    color: COLORS.green,
    fontSize: 13,
    fontWeight: "800",
  },

  // THANK YOU MESSAGE
  thankYouBox: {
    width: "100%",
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
  },

  thankYouText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  // RATE YOUR EXPERIENCE BUTTON
  rateButton: {
    width: "100%",
    minHeight: 60,
    backgroundColor: COLORS.green,
    borderRadius: 35,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 12,
    marginBottom: 15,
    shadowColor: COLORS.neon,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },

  rateButtonText: {
    color: COLORS.darkText,
    fontSize: 16,
    fontWeight: "900",
  },

  // BACK TO HOME BUTTON
  homeButton: {
    width: "100%",
    minHeight: 60,
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: COLORS.green,
    borderRadius: 35,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 5,
  },

  homeButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "900",
  },

});

export default styles;