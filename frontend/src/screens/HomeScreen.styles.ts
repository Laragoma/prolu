
import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const COLORS = {
  darkGreen: "#286B3B",
  green: "#398B50",
  mediumGreen: "#55A968",
  lightGreen: "#EAF7EC",
  softGreen: "#F3FAF4",
  white: "#FFFFFF",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  background: "#F6FBF6",
};

const styles = StyleSheet.create({
  // --------------------------------------------------
  // SCREEN
  // --------------------------------------------------

  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 12,
  },

  // --------------------------------------------------
  // HEADER
  // --------------------------------------------------

  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  // --------------------------------------------------
  // LOCATION
  // --------------------------------------------------

  locationButton: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 7,
  },

  locationIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.17)",
    alignItems: "center",
    justifyContent: "center",
  },

  locationTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  locationLabel: {
    color: "#D6EBDD",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 3,
  },

  locationName: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
  },

  // --------------------------------------------------
  // VEHICLE SELECTOR
  // --------------------------------------------------

  vehiclePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 8,
    backgroundColor: "rgba(255,255,255,0.13)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 13,
    maxWidth: width * 0.34,
  },

  vehicleDetails: {
    flex: 1,
    minWidth: 0,
  },

  vehicleName: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "700",
  },

  vehicleNumber: {
    color: "#D4E9D9",
    fontSize: 8,
    marginTop: 2,
  },

  vehicleDropdown: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  vehicleDropdownText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    lineHeight: 17,
  },

  // --------------------------------------------------
  // HEADER ACTIONS
  // --------------------------------------------------

  topRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  notificationButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.13)",
    alignItems: "center",
    justifyContent: "center",
  },

  profileTopButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.13)",
    alignItems: "center",
    justifyContent: "center",
  },

  // --------------------------------------------------
  // GREETING
  // --------------------------------------------------

  greetingBlock: {
    marginTop: 23,
    marginBottom: 15,
  },

  greeting: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 0.1,
  },

  greetingSubtitle: {
    color: "#D6EBDD",
    fontSize: 12,
    marginTop: 5,
  },

  // --------------------------------------------------
  // SEARCH
  // --------------------------------------------------

  searchBar: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingLeft: 13,
    paddingRight: 5,
    backgroundColor: "rgba(255,255,255,0.13)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
    borderRadius: 13,
  },

  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 12,
    paddingVertical: 9,
  },

  clearSearch: {
    color: COLORS.white,
    fontSize: 22,
    paddingHorizontal: 5,
  },

  micButton: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: "#EAF7EC",
    alignItems: "center",
    justifyContent: "center",
  },

  // --------------------------------------------------
  // CHARGING BANNER
  // --------------------------------------------------

  banner: {
    height: 112,
    marginTop: 17,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#327B45",
  },

  bannerImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },

  bannerOverlay: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  nearbyText: {
    alignItems: "flex-start",
  },

  nearbyTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "700",
  },

  nearbySubtitle: {
    color: "#E5F2E7",
    fontSize: 30,
    marginTop: 5,
  },

  bannerAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EAF7EC",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 10,
  },

  bannerActionText: {
    color: COLORS.darkGreen,
    fontSize: 10,
    fontWeight: "700",
  },

  // --------------------------------------------------
  // CONTENT AREA
  // --------------------------------------------------

  contentSheet: {
    flex: 1,
    paddingHorizontal: 17,
    paddingTop: 17,
    backgroundColor: COLORS.background,
  },

  // --------------------------------------------------
  // QUICK ACTIONS
  // --------------------------------------------------

  quickActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-start",
    marginBottom: 20,
  },

  actionItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  actionCircle: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: COLORS.green,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },

  comingSoonCircle: {
    backgroundColor: "#E5F2E7",
    borderWidth: 1,
    borderColor: "#C8E2CE",
  },

  actionLabel: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
  },

  comingSoonText: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 3,
  },

  // --------------------------------------------------
  // DAILY GREEN QUOTE
  // --------------------------------------------------

  quoteCard: {
    marginBottom: 23,
    borderRadius: 17,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#D0E7D4",
  },

  quoteGradient: {
    paddingHorizontal: 15,
    paddingVertical: 14,
  },

  quoteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  quoteHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  quoteIcon: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "#D1EAD5",
    alignItems: "center",
    justifyContent: "center",
  },

  quoteLabel: {
    color: COLORS.darkGreen,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },

  quoteDate: {
    color: "#718D75",
    fontSize: 9,
    fontWeight: "600",
  },

  quoteMark: {
    color: "#78B582",
    fontSize: 37,
    fontWeight: "800",
    lineHeight: 38,
    marginTop: 8,
    height: 25,
  },

  quoteText: {
    color: "#254E30",
    fontSize: 15,
    lineHeight: 23,
    fontWeight: "700",
    marginTop: 3,
  },

  quoteFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },

  quoteAuthor: {
    color: "#718D75",
    fontSize: 10,
    fontWeight: "600",
  },

  // --------------------------------------------------
  // NEARBY STATIONS
  // --------------------------------------------------

  popularHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    gap: 8,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "700",
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },

  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 5,
    paddingLeft: 5,
  },

  viewAllText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "700",
  },

  // --------------------------------------------------
  // STATION CARD
  // --------------------------------------------------

  stationCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    marginBottom: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
  },

  stationThumbnail: {
    width: 49,
    height: 49,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    alignItems: "center",
    justifyContent: "center",
  },

  stationInfo: {
    flex: 1,
    minWidth: 0,
    marginLeft: 11,
  },

  stationName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },

  stationMeta: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },

  stationArrow: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.lightGreen,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  // --------------------------------------------------
  // EMPTY STATION STATE
  // --------------------------------------------------

  emptySearch: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 19,
    paddingVertical: 23,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
  },

  emptyIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: COLORS.lightGreen,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  emptySearchText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },

  emptySearchSubtext: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 6,
  },

  emptyAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: COLORS.green,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
    marginTop: 13,
  },

  emptyActionText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "700",
  },

  bottomSpace: {
    height: 18,
  },
});

export default styles;
