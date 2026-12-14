import { StyleSheet } from "react-native";

const GREEN = "#39EF75";
const BG = "#071B17";
const CARD = "rgba(35,75,60,0.35)";

export const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: BG,
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },

  subHeading: {
    color: "#AABBB3",
    fontSize: 13,
    marginTop: 5,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(57,239,117,0.15)",
    borderWidth: 1,
    borderColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: GREEN,
    fontSize: 21,
    fontWeight: "bold",
  },

  welcomeCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.4)",
    marginBottom: 28,
  },

  welcomeContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  welcomeTextContainer: {
    flex: 1,
    paddingRight: 10,
  },

  welcomeTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },

  welcomeSubtitle: {
    color: "#B0BEC5",
    fontSize: 13,
    marginTop: 8,
  },

  availabilityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 22,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
  },

  availabilityInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  availabilityText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  availabilityButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: GREEN,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },

  offlineButton: {
    backgroundColor: "#34443B",
  },

  availabilityButtonText: {
    color: BG,
    fontSize: 11,
    fontWeight: "bold",
  },

  offlineButtonText: {
    color: "#FFFFFF",
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 15,
  },

  // Two-column KPI layout
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
    marginBottom: 28,
  },

  statCard: {
    width: "48.3%",
    backgroundColor: CARD,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.2)",
    padding: 15,
    minHeight: 135,
    justifyContent: "space-between",
  },

  statTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  statIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "rgba(57,239,117,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  statTitle: {
    color: "#AABBB3",
    fontSize: 12,
    marginTop: 13,
  },

  statValue: {
    color: GREEN,
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 5,
  },

  // Current trip
  currentTripCard: {
    backgroundColor: CARD,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.2)",
    padding: 16,
    marginBottom: 28,
  },

  tripHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  tripIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: "rgba(57,239,117,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  tripHeaderText: {
    flex: 1,
    marginLeft: 12,
  },

  tripTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  tripSubtitle: {
    color: "#AABBB3",
    fontSize: 11,
    marginTop: 5,
  },

  availableBadge: {
    backgroundColor: "rgba(57,239,117,0.12)",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },

  availableBadgeText: {
    color: GREEN,
    fontSize: 10,
    fontWeight: "bold",
  },

  tripDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.09)",
    marginVertical: 15,
  },

  tripMessage: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  tripMessageText: {
    color: "#AABBB3",
    fontSize: 12,
    flex: 1,
  },

  // Driver information
  infoCard: {
    backgroundColor: CARD,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.2)",
    paddingHorizontal: 16,
    marginBottom: 25,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },

  lastInfoRow: {
    borderBottomWidth: 0,
  },

  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "rgba(57,239,117,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  infoText: {
    flex: 1,
  },

  infoLabel: {
    color: "#AABBB3",
    fontSize: 12,
  },

  infoValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 5,
  },

  logoutButton: {
    backgroundColor: GREEN,
    borderRadius: 14,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  logoutText: {
    color: BG,
    fontSize: 16,
    fontWeight: "bold",
  },

});
