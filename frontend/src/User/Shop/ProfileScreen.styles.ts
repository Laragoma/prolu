
import { StyleSheet } from "react-native";

const BG = "#0A0F0D";
const CARD = "#141E1A";
const GREEN = "#39EF75";
const WHITE = "#FFFFFF";
const MUTED = "#B0BEC5";
const BORDER = "rgba(57,239,117,0.15)";


export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  backButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 13,
    backgroundColor: CARD,
  },
  headerText: {
    flex: 1,
    marginLeft: 13,
  },
  headerTitle: {
    color: WHITE,
    fontSize: 20,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: MUTED,
    fontSize: 11,
    marginTop: 3,
  },
  settingsButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 13,
    backgroundColor: CARD,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 17,
    paddingBottom: 35,
  },
  profileCard: {
    backgroundColor: CARD,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    marginBottom: 15,
  },
  profileTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: "rgba(57,239,117,0.10)",
    borderWidth: 1,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    flex: 1,
    marginLeft: 13,
  },
  profileName: {
    color: WHITE,
    fontSize: 17,
    fontWeight: "800",
  },
  profileEmail: {
    color: MUTED,
    fontSize: 11,
    marginTop: 4,
  },
  memberBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(57,239,117,0.10)",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
  },
  memberBadgeText: {
    color: GREEN,
    fontSize: 10,
    fontWeight: "700",
    marginLeft: 4,
  },
  profileDivider: {
    height: 1,
    backgroundColor: BORDER,
    marginVertical: 13,
  },
  profileFooter: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileFooterText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 8,
  },
  premiumCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#201E15",
    borderWidth: 1,
    borderColor: "rgba(255,200,87,0.25)",
    borderRadius: 16,
    padding: 15,
    marginBottom: 22,
  },
  premiumIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "rgba(255,200,87,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  premiumText: {
    flex: 1,
    marginLeft: 12,
  },
  premiumTitle: {
    color: WHITE,
    fontSize: 15,
    fontWeight: "800",
  },
  premiumSubtitle: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },
  sectionTitle: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.1,
    marginTop: 18,
    marginBottom: 11,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 9,
  },
  statCard: {
    flex: 1,
    backgroundColor: CARD,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: 13,
    alignItems: "center",
  },
  statIcon: {
    marginBottom: 7,
  },
  statNumber: {
    color: WHITE,
    fontSize: 21,
    fontWeight: "800",
  },
  statLabel: {
    color: MUTED,
    fontSize: 9,
    marginTop: 5,
    textAlign: "center",
  },
  menuContainer: {
    backgroundColor: CARD,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 13,
  },
  menuItem: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  menuIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(57,239,117,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  menuTextContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  menuTitle: {
    color: WHITE,
    fontSize: 13,
    fontWeight: "700",
  },
  menuSubtitle: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255,100,100,0.25)",
    padding: 16,
    gap: 12,
  },
  logoutText: {
    flex: 1,
    color: "#FF6464",
    fontSize: 14,
    fontWeight: "700",
  },
  versionText: {
    color: "#65736C",
    fontSize: 10,
    textAlign: "center",
    marginTop: 28,
    marginBottom: 10,
    letterSpacing: 1,
  },
});



// export const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: "#031D15",
//   },

//   container: {
//     flex: 1,
//     backgroundColor: "#031D15",
//   },

//   // Header
//   header: {
//     paddingHorizontal: 20,
//     paddingTop: 14,
//     paddingBottom: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "rgba(57,239,117,0.25)",
//   },

//   headerRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//   },

//   backButton: {
//     width: 42,
//     height: 42,
//     borderRadius: 10,
//     borderWidth: 1.5,
//     borderColor: "#39EF75",
//     backgroundColor: "#092F21",
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   headerText: {
//     flex: 1,
//   },

//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "bold",
//     color: "#FFFFFF",
//   },

//   headerSubtitle: {
//     fontSize: 12,
//     color: "#A6C1B2",
//     marginTop: 3,
//   },

//   // Scroll content
//   scrollView: {
//     flex: 1,
//   },

//   content: {
//     paddingHorizontal: 18,
//     paddingTop: 20,
//     paddingBottom: 40,
//   },

//   // Profile card
//   profileCard: {
//     backgroundColor: "#102B21",
//     borderRadius: 17,
//     padding: 17,
//     borderWidth: 1,
//     borderColor: "rgba(57,239,117,0.25)",
//   },

//   profileTop: {
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   avatarContainer: {
//     width: 78,
//     height: 78,
//     borderRadius: 40,
//     backgroundColor: "#183F2D",
//     borderWidth: 2,
//     borderColor: "#39EF75",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   profileInfo: {
//     flex: 1,
//     marginLeft: 15,
//   },

//   profileName: {
//     color: "#FFFFFF",
//     fontSize: 18,
//     fontWeight: "800",
//   },

//   profileEmail: {
//     color: "#A5B5AC",
//     fontSize: 12,
//     marginTop: 5,
//   },

//   memberBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     alignSelf: "flex-start",
//     backgroundColor: "#193D2B",
//     borderRadius: 20,
//     paddingHorizontal: 9,
//     paddingVertical: 5,
//     marginTop: 9,
//     gap: 5,
//   },

//   memberBadgeText: {
//     color: "#39EF75",
//     fontSize: 10,
//     fontWeight: "700",
//   },

//   profileDivider: {
//     height: 1,
//     backgroundColor: "#315342",
//     marginVertical: 15,
//   },

//   profileFooter: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },

//   profileFooterText: {
//     color: "#A5B5AC",
//     fontSize: 12,
//   },

//   // Section titles
//   sectionTitle: {
//     color: "#A5B5AC",
//     fontSize: 11,
//     fontWeight: "800",
//     letterSpacing: 1.3,
//     marginTop: 25,
//     marginBottom: 12,
//   },

//   // Statistics
//   statsContainer: {
//     flexDirection: "row",
//     gap: 9,
//   },

//   statCard: {
//     flex: 1,
//     backgroundColor: "#102B21",
//     borderRadius: 13,
//     paddingVertical: 15,
//     paddingHorizontal: 7,
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#244235",
//   },

//   statIcon: {
//     width: 39,
//     height: 39,
//     borderRadius: 20,
//     backgroundColor: "#183D2C",
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 9,
//   },

//   statNumber: {
//     color: "#FFFFFF",
//     fontSize: 21,
//     fontWeight: "900",
//   },

//   statLabel: {
//     color: "#A5B5AC",
//     fontSize: 10,
//     marginTop: 5,
//     textAlign: "center",
//   },

//   // Menu
//   menuContainer: {
//     backgroundColor: "#102B21",
//     borderRadius: 14,
//     paddingHorizontal: 14,
//     borderWidth: 1,
//     borderColor: "#244235",
//   },

//   menuItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 15,
//     gap: 12,
//   },

//   menuBorder: {
//     borderBottomWidth: 1,
//     borderBottomColor: "#315342",
//   },

//   menuIconContainer: {
//     width: 42,
//     height: 42,
//     borderRadius: 11,
//     backgroundColor: "#183D2C",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   menuTextContainer: {
//     flex: 1,
//   },

//   menuTitle: {
//     color: "#FFFFFF",
//     fontSize: 13,
//     fontWeight: "700",
//   },

//   menuSubtitle: {
//     color: "#A5B5AC",
//     fontSize: 10,
//     marginTop: 4,
//   },

//   comingSoonText: {
//     color: "#8A9D91",
//     fontSize: 10,
//     fontWeight: "600",
//   },

//   // Footer
//   versionText: {
//     color: "#60786A",
//     fontSize: 10,
//     textAlign: "center",
//     marginTop: 27,
//     letterSpacing: 1,
//   },
// });
