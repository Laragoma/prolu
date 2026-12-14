
import { StyleSheet } from "react-native";

const C = {
  green: "#55B96B",
  greenDark: "#3F8F50",
  greenSoft: "#EAF7EC",
  greenLight: "#8BD49A",
  background: "#F6FBF6",
  white: "#FFFFFF",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  orange: "#E99A3D",
  orangeSoft: "#FFF4E5",
  blue: "#4388D1",
  blueSoft: "#EDF5FF",
  red: "#D65B5B",
  redSoft: "#FFF0F0",
  greySoft: "#F0F3F0",
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },

  content: {
    paddingHorizontal: 17,
    paddingTop: 16,
    paddingBottom: 35,
  },

  // Page header
  pageHeader: {
    marginBottom: 22,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },

  backArrow: {
    color: C.greenDark,
    fontSize: 28,
    fontWeight: "600",
    marginTop: -3,
  },

  title: {
    color: C.text,
    fontSize: 26,
    fontWeight: "800",
  },

  subtitle: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },

  // Section headings
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    color: C.text,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },

  smallDate: {
    color: C.greenDark,
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 12,
  },

  // Booking overview cards
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  summaryCard: {
    width: "48.5%",
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    padding: 13,
    marginBottom: 10,
  },

  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  summaryLabel: {
    color: C.muted,
    fontSize: 11,
    fontWeight: "700",
  },

  summaryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  summaryValue: {
    color: C.text,
    fontSize: 26,
    fontWeight: "800",
    marginTop: 9,
  },

  summarySubtitle: {
    color: C.muted,
    fontSize: 10,
    marginTop: 3,
  },

  // Pending banner styles
  pendingBanner: {
    backgroundColor: C.orangeSoft,
    borderColor: "#F2D5A7",
    borderWidth: 1,
    borderRadius: 13,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  pendingBannerText: {
    flex: 1,
  },

  pendingTitle: {
    color: C.text,
    fontSize: 13,
    fontWeight: "800",
  },

  pendingSubtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  viewPendingButton: {
    backgroundColor: C.orange,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    marginLeft: 8,
  },

  viewPendingText: {
    color: C.white,
    fontSize: 11,
    fontWeight: "800",
  },

  // Filters
  horizontalFilters: {
    paddingBottom: 13,
    paddingRight: 5,
  },

  filterChip: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 22,
    marginRight: 8,
  },

  selectedChip: {
    backgroundColor: C.green,
    borderColor: C.green,
  },

  filterChipText: {
    color: C.muted,
    fontSize: 11,
    fontWeight: "700",
  },

  selectedChipText: {
    color: C.white,
  },

  filterLabel: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 3,
    marginBottom: 8,
  },

  // Search
  searchBox: {
    height: 46,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    marginBottom: 15,
  },

  searchIcon: {
    color: C.greenDark,
    fontSize: 22,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    color: C.text,
    fontSize: 12,
    paddingVertical: 8,
  },

  clearText: {
    color: C.greenDark,
    fontWeight: "700",
    fontSize: 11,
    paddingLeft: 8,
  },

  resultText: {
    color: C.muted,
    fontSize: 11,
    marginBottom: 12,
  },

  // Booking cards
  bookingCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 15,
    padding: 14,
    marginBottom: 12,
  },

  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  bookingMain: {
    flex: 1,
    paddingRight: 8,
  },

  vehicleName: {
    color: C.text,
    fontSize: 15,
    fontWeight: "800",
  },

  vehicleNumber: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  customerName: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 6,
  },

  bookingStation: {
    color: C.muted,
    fontSize: 10,
    marginTop: 5,
  },

  bookingRight: {
    alignItems: "flex-end",
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  expandIcon: {
    color: C.greenDark,
    fontSize: 22,
    fontWeight: "700",
    marginTop: 6,
  },

  // Quick booking information
  quickInfo: {
    backgroundColor: C.background,
    borderRadius: 10,
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },

  quickItem: {
    flex: 1,
    paddingRight: 3,
  },

  quickLabel: {
    color: C.muted,
    fontSize: 9,
    marginBottom: 5,
  },

  quickValue: {
    color: C.text,
    fontSize: 10,
    fontWeight: "700",
  },

  quickAmount: {
    color: C.greenDark,
    fontSize: 11,
    fontWeight: "800",
  },

  // Expanded booking details
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 14,
  },

  bookingId: {
    color: C.greenDark,
    fontSize: 11,
    fontWeight: "800",
  },

  detailHeading: {
    color: C.muted,
    fontSize: 11,
    fontWeight: "800",
    marginTop: 13,
    marginBottom: 5,
  },

  detailValue: {
    color: C.text,
    fontSize: 12,
    fontWeight: "600",
  },

  detailMuted: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },

  amountBox: {
    alignItems: "flex-end",
  },

  amount: {
    color: C.greenDark,
    fontSize: 18,
    fontWeight: "800",
  },

  disclaimer: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 12,
  },

  // Booking status messages
  infoMessage: {
    backgroundColor: C.greenSoft,
    padding: 11,
    borderRadius: 9,
    marginTop: 14,
  },

  infoMessageText: {
    color: C.greenDark,
    fontSize: 11,
    fontWeight: "700",
  },

  cancelMessage: {
    backgroundColor: C.redSoft,
    padding: 11,
    borderRadius: 9,
    marginTop: 14,
  },

  cancelMessageText: {
    color: C.red,
    fontSize: 11,
    fontWeight: "700",
  },

  // Empty state
  emptyBox: {
    paddingVertical: 35,
    alignItems: "center",
  },

  emptyTitle: {
    color: C.text,
    fontSize: 15,
    fontWeight: "800",
  },

  emptyText: {
    color: C.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 6,
  },

  // Station-wise summary
  footer: {
    marginTop: 18,
  },

  stationCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 13,
    padding: 13,
    marginBottom: 10,
  },

  stationName: {
    color: C.text,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 13,
  },

  stationStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  stationStat: {
    alignItems: "center",
    flex: 1,
  },

  stationStatValue: {
    color: C.greenDark,
    fontSize: 17,
    fontWeight: "800",
  },

  stationStatLabel: {
    color: C.muted,
    fontSize: 9,
    marginTop: 4,
  },


reviewContainer: {
  backgroundColor: "#EAF7EC",
  borderRadius: 12,
  padding: 15,
  marginTop: 15,
  borderWidth: 1,
  borderColor: "#D8E9DB",
},

reviewTitle: {
  color: "#26352A",
  fontSize: 14,
  fontWeight: "800",
  marginBottom: 12,
},

reviewLoading: {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
},

reviewCustomer: {
  color: "#26352A",
  fontSize: 13,
  fontWeight: "800",
},

reviewStars: {
  color: "#E99A3D",
  fontSize: 24,
  marginTop: 7,
},

reviewRating: {
  color: "#3F8F50",
  fontWeight: "800",
  fontSize: 12,
  marginTop: 3,
},

reviewText: {
  color: "#26352A",
  fontSize: 12,
  lineHeight: 19,
  marginTop: 10,
},

reviewDate: {
  color: "#718174",
  fontSize: 10,
  marginTop: 10,
},

reviewSubmitted: {
  color: "#3F8F50",
  fontSize: 11,
  fontWeight: "800",
  marginTop: 10,
},

reviewMuted: {
  color: "#718174",
  fontSize: 12,
  lineHeight: 19,
},

reviewPending: {
  color: "#E99A3D",
  fontSize: 11,
  fontWeight: "800",
  marginTop: 9,
},

reviewError: {
  color: "#D65B5B",
  fontSize: 12,
},

});
