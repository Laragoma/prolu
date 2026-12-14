import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
//   container: {
//   paddingHorizontal: 16,
//   paddingVertical: 2,  // Minimal top/bottom padding to remove dead space
//   gap: 8,
//   alignItems: "center",
//   backgroundColor: '#0B0F19', // Matches your page background
// },
container: {
  paddingHorizontal: 16,
  paddingVertical: 7,
  gap: 8,
  alignItems: "center",

  // Green category background
  backgroundColor: "#06452C",

  borderBottomWidth: 1,
  borderBottomColor: "rgba(57, 239, 117, 0.25)",
},
  tab: {
    borderWidth: 1,
    borderColor: "#C8C8CE",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },

  activeTab: {
  backgroundColor: "rgba(57, 239, 117, 0.16)",
  borderColor: "#39EF75",

  shadowColor: "#39EF75",
  shadowOpacity: 0.35,
  shadowRadius: 8,
  shadowOffset: {
    width: 0,
    height: 0,
  },

  elevation: 5,
},

  tabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#C8C8CE", // Adjusted for high visibility on your dark background
  },

  activeText: {
  color: "#39EF75",
  fontWeight: "700",
},
});