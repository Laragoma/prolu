import { StyleSheet } from "react-native";

export const COLORS = {
  green: "#079B4B",
  brightGreen: "#16C653",
  darkGreen: "#006B3C",
  paleGreen: "#F0FBF2",
  text: "#101713",
  muted: "#68736D",
  border: "#E7ECE8",
  white: "#FFFFFF",
  background: "#F7F9F7",
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.darkGreen,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // HEADER
  header: {
    height: 142,
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  headerTop: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "800",
  },

  headerIcon: {
    color: COLORS.white,
    fontSize: 25,
  },

  wave: {
    position: "absolute",
    bottom: -1,
    left: 0,
    right: 0,
    height: 36,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 42,
    borderTopRightRadius: 42,
  },

  // CONTENT
  content: {
    flex: 1,
    marginTop: -2,
    paddingHorizontal: 20,
    paddingTop: 10,
  },

  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 15,
    color: COLORS.muted,
    marginTop: 6,
    marginBottom: 22,
  },

  // VEHICLE CATEGORY
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  categoryCard: {
    width: "48.2%",
    minHeight: 180,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
    padding: 10,
  },

  categoryCardSelected: {
    borderColor: COLORS.green,
    borderWidth: 2,
    backgroundColor: COLORS.paleGreen,
  },

  vehicleImage: {
    width: 150,
    height: 90,
    resizeMode: "contain",
    marginBottom: 8,
    alignSelf: "center",
  },

  vehicleEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },

  categoryName: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
  },

  categorySubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
    textAlign: "center",
  },

  check: {
    position: "absolute",
    right: 9,
    top: 8,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: COLORS.green,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },

  checkText: {
    color: COLORS.white,
    fontWeight: "900",
    fontSize: 16,
  },

  // SEARCH
  searchBox: {
    height: 52,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    marginBottom: 20,
  },

  searchIcon: {
    fontSize: 21,
    color: COLORS.muted,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },

  // BRAND GRID
  brandGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  brandCard: {
    width: "31.5%",
    minHeight: 116,
    marginBottom: 12,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    overflow: "hidden",
  },

  brandCardSelected: {
    borderWidth: 2,
    borderColor: COLORS.green,
    backgroundColor: COLORS.paleGreen,
  },

  brandMark: {
    fontSize: 23,
    fontWeight: "900",
    color: COLORS.darkGreen,
    letterSpacing: 0.5,
    textAlign: "center",
  },

  brandName: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 8,
    textAlign: "center",
  },

  // MODEL LIST
  modelList: {
    gap: 12,
    paddingBottom: 15,
  },

  modelCard: {
    minHeight: 104,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
  },

  modelCardSelected: {
    borderColor: COLORS.green,
    borderWidth: 2,
    backgroundColor: COLORS.paleGreen,
  },

  carThumb: {
    width: 92,
    height: 66,
    borderRadius: 13,
    backgroundColor: "#EDF4EF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
    overflow: "hidden",
  },

  carEmoji: {
    fontSize: 43,
  },

  modelImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  modelInfo: {
    flex: 1,
  },

  modelName: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  modelType: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 5,
  },

  chevron: {
    fontSize: 27,
    color: COLORS.text,
    paddingLeft: 5,
  },

  // FOOTER
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    backgroundColor: COLORS.background,
  },

  continueButton: {
    height: 55,
    borderRadius: 30,
    backgroundColor: COLORS.brightGreen,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },

  continueDisabled: {
    opacity: 0.45,
  },

  continueText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "800",
  },

  continueArrow: {
    color: COLORS.white,
    fontSize: 22,
    marginLeft: 12,
  },

  // SELECTED SUMMARY
  selectedSummary: {
    backgroundColor: COLORS.paleGreen,
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#BCE8C7",
  },

  summaryText: {
    color: COLORS.darkGreen,
    fontWeight: "700",
    fontSize: 14,
  },

  // EMPTY RESULTS
  emptyText: {
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 24,
    fontSize: 14,
  },
});

export default styles;