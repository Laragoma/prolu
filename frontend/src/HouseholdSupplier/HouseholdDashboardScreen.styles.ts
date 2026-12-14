import { StyleSheet } from "react-native";

const GREEN = "#00A653";
const DARK_GREEN = "#064E32";
const TEXT = "#172820";
const MUTED = "#87958D";
const BORDER = "#E7EEE9";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 15,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  brand: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    color: GREEN,
    marginBottom: 5,
  },

  welcome: {
    fontSize: 23,
    fontWeight: "800",
    color: DARK_GREEN,
  },

  subtitle: {
    fontSize: 12,
    color: MUTED,
    marginTop: 5,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#EAF8EF",
    justifyContent: "center",
    alignItems: "center",
  },

  notificationDot: {
    position: "absolute",
    right: 9,
    top: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1FAF4",
    borderRadius: 12,
    padding: 13,
    marginBottom: 16,
    gap: 8,
  },

  locationText: {
    flex: 1,
    fontSize: 13,
    color: DARK_GREEN,
    fontWeight: "600",
  },

  statusCard: {
    backgroundColor: "#EAF8EF",
    borderRadius: 20,
    padding: 17,
    marginBottom: 23,
    borderWidth: 1,
    borderColor: "#D7F0DF",
  },

  statusTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  statusHeading: {
    fontSize: 16,
    fontWeight: "800",
    color: DARK_GREEN,
  },

  statusDescription: {
    fontSize: 11,
    color: MUTED,
    marginTop: 5,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },

  activeBadge: {
    backgroundColor: "#D4F4DE",
  },

  inactiveBadge: {
    backgroundColor: "#FCE5E5",
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusBadgeText: {
    fontSize: 10,
    fontWeight: "800",
  },

  statusBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
  },

  statusInfo: {
    flex: 1,
    paddingRight: 10,
  },

  statusMainText: {
    fontSize: 14,
    fontWeight: "700",
    color: DARK_GREEN,
  },

  statusSmallText: {
    fontSize: 10,
    color: MUTED,
    marginTop: 5,
    lineHeight: 15,
  },

  toggleTrack: {
    width: 49,
    height: 27,
    borderRadius: 20,
    justifyContent: "center",
    padding: 3,
  },

  toggleCircle: {
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    elevation: 2,
  },

  toggleOn: {
    alignSelf: "flex-end",
  },

  toggleOff: {
    alignSelf: "flex-start",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 5,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: DARK_GREEN,
  },

  sectionLink: {
    fontSize: 12,
    fontWeight: "700",
    color: GREEN,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 22,
  },

  statCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    marginBottom: 11,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  statIconGreen: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#E7F8ED",
    justifyContent: "center",
    alignItems: "center",
  },

  statIconBlue: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#EAF3FF",
    justifyContent: "center",
    alignItems: "center",
  },

  statIconOrange: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#FFF5E6",
    justifyContent: "center",
    alignItems: "center",
  },

  statNumber: {
    fontSize: 24,
    fontWeight: "800",
    color: DARK_GREEN,
    marginTop: 11,
  },

  statLabel: {
    fontSize: 11,
    color: MUTED,
    marginTop: 4,
    fontWeight: "600",
  },

  upcomingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 22,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  bookingUserRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#E7F8ED",
    justifyContent: "center",
    alignItems: "center",
  },

  bookingUserInfo: {
    flex: 1,
    marginLeft: 11,
  },

  userName: {
    fontSize: 14,
    fontWeight: "800",
    color: TEXT,
  },

  vehicleName: {
    fontSize: 11,
    color: MUTED,
    marginTop: 4,
  },

  upcomingBadge: {
    backgroundColor: "#E8F3FF",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
  },

  upcomingBadgeText: {
    fontSize: 10,
    color: "#2785CF",
    fontWeight: "700",
  },

  bookingDivider: {
    height: 1,
    backgroundColor: BORDER,
    marginVertical: 13,
  },

  bookingDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  detailLabel: {
    fontSize: 11,
    color: MUTED,
  },

  detailValue: {
    fontSize: 11,
    fontWeight: "700",
    color: TEXT,
    textAlign: "right",
  },

  amountText: {
    fontSize: 15,
    color: GREEN,
    fontWeight: "800",
  },

  recentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: BORDER,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  recentHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  expandedDetails: {
    marginTop: 2,
  },

  completedText: {
    fontSize: 11,
    fontWeight: "800",
    color: GREEN,
  },

  stationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1FAF4",
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
  },

  stationIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  stationInfo: {
    flex: 1,
    marginLeft: 12,
  },

  stationName: {
    fontSize: 13,
    fontWeight: "800",
    color: DARK_GREEN,
  },

  stationDescription: {
    fontSize: 11,
    color: MUTED,
    marginTop: 4,
  },

  stationPower: {
    fontSize: 11,
    color: GREEN,
    fontWeight: "700",
    marginTop: 4,
  },

  bottomSpace: {
    height: 15,
  },

  bottomNavigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: BORDER,
    paddingTop: 10,
    paddingBottom: 8,
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -3 },
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  navText: {
    fontSize: 10,
    fontWeight: "600",
    color: MUTED,
  },

  activeNavText: {
    color: GREEN,
    fontWeight: "800",
  },
});

export default styles;