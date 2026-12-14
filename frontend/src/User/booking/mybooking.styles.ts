
import { StyleSheet } from "react-native";

const COLORS = {
  bg: "#041B12",
  green: "#00E995",
  greenDark: "#00C982",
  white: "#FFFFFF",
  muted: "#B8D2C5",
  card: "#07583B",
  cardLight: "#0A6746",
  border: "rgba(0,233,149,0.20)",
  darkText: "#123B2B",
  softGreen: "#E1F8EB",
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 17,
    paddingBottom: 38,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 27,
  },

  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  logoText: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 0.3,
  },

  logoEV: {
    color: COLORS.green,
  },

  notification: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  notificationDot: {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#FF405B",
    right: 9,
    top: 8,
    borderWidth: 1,
    borderColor: COLORS.bg,
  },

  // PAGE HEADING
  pageHeading: {
    marginBottom: 21,
  },

  heading: {
    color: COLORS.white,
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: 0.2,
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },

  // STATISTICS
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 23,
  },

  statCard: {
    flex: 1,
    minHeight: 112,
    borderRadius: 19,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    justifyContent: "center",
  },

  statIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: "rgba(0,233,149,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },

  statNumber: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "900",
  },

  statLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 2,
  },

  // FILTERS
  filterContainer: {
    flexDirection: "row",
    padding: 5,
    borderRadius: 17,
    backgroundColor: "#073522",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
    gap: 6,
  },

  filterButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 5,
  },

  activeFilter: {
    backgroundColor: COLORS.green,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "800",
  },

  activeFilterText: {
    color: "#003B27",
  },

  // LIST HEADING
  bookingList: {
    gap: 14,
  },

  listHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },

  listTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
  },

  listCount: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "600",
  },

  // BOOKING CARD
  bookingCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    overflow: "hidden",
  },

  bookingCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  bookingIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "rgba(0,233,149,0.13)",
    alignItems: "center",
    justifyContent: "center",
  },

  bookingMain: {
    flex: 1,
    minWidth: 0,
  },

  bookingStation: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "900",
  },

  cardLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },

  cardLocation: {
    color: COLORS.muted,
    fontSize: 10,
    flex: 1,
  },

  cardDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexWrap: "wrap",
    marginTop: 9,
  },

  cardDate: {
    color: "#D7EADF",
    fontSize: 10,
    fontWeight: "700",
    marginRight: 5,
  },

  cardArrow: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "rgba(0,233,149,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },

  cardDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.10)",
    marginVertical: 13,
  },

  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  presentBadge: {
    backgroundColor: "rgba(0,233,149,0.13)",
  },

  pastBadge: {
    backgroundColor: "rgba(190,205,195,0.13)",
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  presentDot: {
    backgroundColor: COLORS.green,
  },

  pastDot: {
    backgroundColor: "#B8C7BE",
  },

  statusBadgeText: {
    fontSize: 9,
    fontWeight: "900",
  },

  presentBadgeText: {
    color: COLORS.green,
  },

  pastBadgeText: {
    color: "#D0DBD4",
  },

  cardAmount: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "900",
  },

  cardPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },

  // EXPANDED DETAILS
  expandedDetails: {
    marginTop: 18,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
  },

  expandedTitle: {
    color: COLORS.green,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 19,
  },

  detailSection: {
    marginBottom: 19,
  },

  detailSectionTitle: {
    color: "#8DAF9C",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 7,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },

  infoRowLast: {
    borderBottomWidth: 0,
  },

  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
  },

  infoTextContainer: {
    flex: 1,
  },

  infoLabel: {
    color: "#A8C5B5",
    fontSize: 10,
    fontWeight: "600",
  },

  infoValue: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "800",
    marginTop: 4,
    lineHeight: 18,
  },

  starIcon: {
    color: "#D99B16",
    fontSize: 20,
    fontWeight: "900",
  },

  // STATION NAVIGATION
  navigationButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#E6F8ED",
    borderRadius: 13,
    padding: 13,
    marginBottom: 13,
  },

  navigationText: {
    flex: 1,
    color: "#008F5C",
    fontSize: 12,
    fontWeight: "800",
  },

  // CHARGE BUTTON
  chargeButton: {
    minHeight: 51,
    borderRadius: 15,
    backgroundColor: COLORS.green,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  chargeButtonText: {
    color: "#003B27",
    fontSize: 14,
    fontWeight: "900",
  },

  // LOADING
  loadingCard: {
    minHeight: 220,
    backgroundColor: COLORS.card,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    gap: 13,
  },

  loadingText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
  },

  // EMPTY STATE
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 22,
    paddingVertical: 36,
    alignItems: "center",
  },

  emptyIcon: {
    width: 78,
    height: 78,
    borderRadius: 25,
    backgroundColor: "rgba(0,233,149,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  emptyTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "900",
    textAlign: "center",
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 22,
  },

  primaryButton: {
    width: "100%",
    minHeight: 55,
    borderRadius: 16,
    backgroundColor: COLORS.green,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
  },

  primaryButtonText: {
    color: "#003B27",
    fontSize: 15,
    fontWeight: "900",
  },

  // FOOTER
  footerText: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 25,
  },
});

export default styles;
