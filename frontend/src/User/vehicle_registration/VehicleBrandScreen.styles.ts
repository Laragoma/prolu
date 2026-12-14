
import { StyleSheet, Platform } from "react-native";

export const COLORS = {
  primary: "#55B96B",
  primaryDark: "#278A45",
  primaryLight: "#EAF7EC",
  primarySoft: "#F2FAF3",

  background: "#F7FBF7",
  white: "#FFFFFF",

  text: "#26352A",
  heading: "#1E3023",
  muted: "#718174",

  border: "#D8E9DB",
  borderLight: "#E9F1EA",

  success: "#269B50",
  shadow: "#1B512A",
};

export const styles = StyleSheet.create({

  // -----------------------------------
  // MAIN SCREEN
  // -----------------------------------

  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // -----------------------------------
  // HEADER
  // -----------------------------------

  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 12 : 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: COLORS.heading,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  wave: {
    position: "absolute",
    bottom: -12,
    left: 0,
    right: 0,
    height: 12,
    backgroundColor: COLORS.white,
  },

  // -----------------------------------
  // CONTENT
  // -----------------------------------

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
  },

  heading: {
    fontSize: 25,
    fontWeight: "900",
    color: COLORS.heading,
    letterSpacing: -0.5,
    marginBottom: 7,
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.muted,
    marginBottom: 18,
  },

  // -----------------------------------
  // CATEGORY BADGE
  // -----------------------------------

  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 9,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  categoryText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: "800",
    marginLeft: 8,
  },

  // -----------------------------------
  // SEARCH
  // -----------------------------------

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 15,
    height: 52,
    marginBottom: 22,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 10,
    paddingVertical: 0,
  },

  // -----------------------------------
  // BRAND GRID
  // -----------------------------------

  brandGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingBottom: 20,
  },

  brandCard: {
    width: "48%",
    minHeight: 145,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 17,
    paddingHorizontal: 10,
    marginBottom: 15,

    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.045,
    shadowRadius: 10,
    elevation: 2,
  },

  brandCardSelected: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
    borderWidth: 1.8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.10,
    elevation: 4,
  },

  check: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  checkText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "900",
  },

  // -----------------------------------
  // BRAND LOGOS
  // -----------------------------------

  logoContainer: {
    width: 85,
    height: 65,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    marginBottom: 11,
  },

  selectedLogoContainer: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.border,
  },

  brandLogo: {
    width: "100%",
    height: "100%",
  },

  logoFallback: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  brandMark: {
    color: COLORS.primaryDark,
    fontSize: 23,
    fontWeight: "900",
  },

  brandName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  selectedBrandName: {
    color: COLORS.primaryDark,
    fontWeight: "900",
  },

  // -----------------------------------
  // EMPTY SEARCH STATE
  // -----------------------------------

  emptyText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 35,
  },

  emptySubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },

  // -----------------------------------
  // BOTTOM CONTINUE SECTION
  // -----------------------------------

  footer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingTop: 13,
    paddingBottom: Platform.OS === "android" ? 16 : 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },

  continueButton: {
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primaryDark,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.17,
    shadowRadius: 9,
    elevation: 4,
  },

  continueText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 0.3,
  },

  continueArrow: {
    marginLeft: 10,
  },
});
