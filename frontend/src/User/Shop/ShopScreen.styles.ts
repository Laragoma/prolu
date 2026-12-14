import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  // safeArea: {
  //   flex: 1,
  //   backgroundColor: "#031D15",
  // },

  // container: {
  //   flex: 1,
  //   backgroundColor: "#031D15",
  // },

  //   header: {
  //   paddingHorizontal: 20,
  //   paddingTop: 14,
  //   paddingBottom: 12,
  //   backgroundColor: "#031D15",
  //   borderBottomWidth: 1,                          // Added separator line
  //   borderBottomColor: "rgba(57, 239, 117, 0.25)", // Subtle glowing green divider
  // },
  safeArea: {
  flex: 1,
  backgroundColor: "#06291D",
},

container: {
  flex: 1,
  backgroundColor: "#06291D",
},

header: {
  paddingHorizontal: 20,
  paddingTop: 14,
  paddingBottom: 12,
  backgroundColor: "#031D15",

  // Thin neon green header border
  borderWidth: 1,
  borderColor: "rgba(57, 239, 117, 0.45)",

  // Subtle glow
  shadowColor: "#39EF75",
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.22,
  shadowRadius: 6,
  elevation: 3,
},

  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF", // Fixed: White text so it's clearly visible on dark background
  },

  headerSubtitle: {
    fontSize: 13,
    color: "#A6C1B2", // Fixed: Soft mint-grey matching your emptyText theme
    marginTop: 2,
  },

  headerRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
},

headerTextContainer: {
  flex: 1,
},

profileButton: {
  width: 42,
  height: 42,
  borderRadius: 22,
  borderWidth: 1.5,
  borderColor: "#39EF75",
  backgroundColor: "#092F21",
  alignItems: "center",
  justifyContent: "center",
  marginLeft: 12,

  shadowColor: "#39EF75",
  shadowOpacity: 0.35,
  shadowRadius: 7,
  elevation: 5,
},

profileHead: {
  width: 11,
  height: 11,
  borderRadius: 7,
  borderWidth: 1.8,
  borderColor: "#FFFFFF",
  marginBottom: 2,
},

profileBody: {
  width: 19,
  height: 10,
  borderWidth: 1.8,
  borderColor: "#FFFFFF",
  borderBottomWidth: 0,
  borderTopLeftRadius: 12,
  borderTopRightRadius: 12,
},

  // Prevents horizontal ScrollView inside CategoryTabs from stretching vertically
  tabsWrapper: {
    flexGrow: 0,
    flexShrink: 0,
    paddingVertical: 4,
    backgroundColor: "#031D15",
  },

  content: {
  flex: 1,
  backgroundColor: "#06291D",
},

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 100, // Prevents bottom nav from covering the bottom of product cards
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  productCount: {
    fontSize: 12,
    color: "#40F58C",
  },

  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },

  emptyText: {
    fontSize: 14,
    color: "#A6C1B2",
    textAlign: "center",
  },

  modalOverlay: {
  flex: 1,
  alignItems: "flex-end",
},

modalBackdrop: {
  ...StyleSheet.absoluteFill,
  backgroundColor: "rgba(0, 0, 0, 0.35)",
},

profileMenu: {
  width: 210,
  marginTop: 75,
  marginRight: 18,
  backgroundColor: "#073725",
  borderWidth: 1,
  borderColor: "#39EF75",
  borderRadius: 14,
  paddingHorizontal: 10,
  paddingVertical: 6,

  shadowColor: "#39EF75",
  shadowOpacity: 0.3,
  shadowRadius: 12,
  elevation: 12,
},

menuItem: {
  flexDirection: "row",
  alignItems: "center",
  height: 48,
  paddingHorizontal: 10,
  gap: 13,
},

menuIcon: {
  width: 24,
  fontSize: 19,
  color: "#39EF75",
  textAlign: "center",
},

menuText: {
  fontSize: 14,
  fontWeight: "600",
  color: "#FFFFFF",
},

menuDivider: {
  height: 1,
  backgroundColor: "rgba(57, 239, 117, 0.22)",
  marginHorizontal: 8,
},
});