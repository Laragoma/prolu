import { StyleSheet } from "react-native";

const COLORS = {
  primary: "#55B96B",
  primaryDark: "#3F9853",
  softGreen: "#EAF7EC",
  lightGreen: "#8BD49A",
  background: "#F6FBF6",
  white: "#FFFFFF",
  text: "#26352A",
  secondary: "#718174",
  border: "#D8E9DB",
  muted: "#A1AEA3",

  success: "#319653",
  successBg: "#E8F6EB",

  warning: "#C58A25",
  warningBg: "#FFF5DF",

  processing: "#4988C7",
  processingBg: "#EAF3FC",

  danger: "#D45A5A",
  dangerBg: "#FCECEC",
};

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },

  pageHeader: {
    marginBottom: 16,
  },

  headerTopRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 14,
  },

  titleBlock: {
    flexDirection: "column",
    alignItems: "flex-start",
    flexShrink: 1,
    minWidth: 180,
  },

  dateRangeHeaderRight: {
    flex: 1,
    minWidth: 250,
    maxWidth: 380,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },

  dateRangeHeadingText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "right",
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
    backgroundColor: "#EAF7EC",
    alignItems: "center",
    justifyContent: "center",
  },

  pageTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.text,
  },

  pageSubtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 5,
  },

  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
  },

  dateRow: {
    flexDirection: "row",
    gap: 10,
  },

  dateInputContainer: {
    flex: 1,
  },

  inputLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: "600",
    marginBottom: 5,
  },

  dateFieldWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    paddingLeft: 9,
    paddingRight: 4,
  },

  dateInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 11,
    paddingVertical: 0,
  },

  calendarIconButton: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
  },

  helperText: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 7,
    textAlign: "right",
  },

  downloadButton: {
    height: 49,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginBottom: 23,
  },

  downloadButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },

  sectionHeader: {
    marginBottom: 13,
    marginTop: 5,
  },

  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
    marginBottom: 20,
  },

  summaryCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    minHeight: 155,
  },

  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  summaryIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryIndicator: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.secondary,
  },

  summaryTitle: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "600",
  },

  summaryAmount: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 7,
  },

  summaryDescription: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 6,
  },

  chartHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  timeframeContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 18,
    marginBottom: 18,
  },

  timeframeButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: COLORS.white,
  },

  timeframeButtonActive: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.primary,
  },

  timeframeText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "600",
  },

  timeframeTextActive: {
    color: COLORS.primaryDark,
    fontWeight: "800",
  },

  chartArea: {
    flexDirection: "row",
    height: 190,
    paddingTop: 8,
  },

  chartYAxis: {
    width: 47,
    justifyContent: "space-between",
    paddingBottom: 23,
  },

  axisLabel: {
    color: COLORS.secondary,
    fontSize: 9,
  },

  chartBars: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },

  chartBarColumn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    height: "100%",
  },

  chartValue: {
    fontSize: 8,
    color: COLORS.secondary,
    marginBottom: 5,
  },

  chartBarTrack: {
    height: 135,
    width: "55%",
    justifyContent: "flex-end",
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    overflow: "hidden",
  },

  chartBar: {
    width: "100%",
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
  },

  chartLabel: {
    fontSize: 9,
    color: COLORS.secondary,
    marginTop: 7,
    marginBottom: 5,
  },

  chartLegend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 14,
  },

  legendDot: {
    height: 9,
    width: 9,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },

  legendText: {
    fontSize: 11,
    color: COLORS.secondary,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 16,
    gap: 8,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    paddingVertical: 0,
  },

  filterLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 9,
  },

  filterOptions: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 15,
  },

  filterChip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },

  filterChipActive: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.primary,
  },

  filterChipText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: "600",
  },

  filterChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: "800",
  },

  stationChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 8,
    maxWidth: 230,
  },

  stationChipActive: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.primary,
  },

  stationChipText: {
    fontSize: 10,
    color: COLORS.secondary,
  },

  stationChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: "700",
  },

  resetButton: {
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 8,
    marginBottom: 12,
  },

  resetButtonText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: "700",
  },

  transactionList: {
    gap: 12,
  },

  transactionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },

  transactionTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },

  transactionIdGroup: {
    flex: 1,
  },

  transactionId: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "800",
  },

  bookingId: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  transactionDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },

  customerName: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: "800",
  },

  stationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 7,
  },

  stationName: {
    flex: 1,
    color: COLORS.secondary,
    fontSize: 11,
  },

  transactionInfoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 16,
    gap: 13,
  },

  transactionInfo: {
    width: "46%",
  },

  infoLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    marginBottom: 5,
  },

  infoValue: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: "600",
  },

  earningValue: {
    fontSize: 13,
    color: COLORS.success,
    fontWeight: "800",
  },

  transactionBottom: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 14,
    paddingTop: 11,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  paymentDate: {
    fontSize: 10,
    color: COLORS.secondary,
    flex: 1,
  },

  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },

  viewButtonText: {
    fontSize: 10,
    color: COLORS.primaryDark,
    fontWeight: "800",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 30,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 12,
  },

  emptyText: {
    fontSize: 11,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 6,
  },

  paginationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 17,
    gap: 8,
  },

  paginationText: {
    flex: 1,
    fontSize: 10,
    color: COLORS.secondary,
  },

  paginationButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  pageButton: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
  },

  pageButtonDisabled: {
    backgroundColor: "#F0F3F0",
  },

  pageNumber: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: "700",
  },

  bottomSpace: {
    height: 25,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(25, 40, 28, 0.38)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },

  modalCard: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "85%",
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
  },

  calendarModalCard: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
  },

  calendarNavRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 10,
  },

  calendarMonthLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
  },

  calendarWeekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  calendarWeekDay: {
    width: "14.2%",
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.secondary,
  },

  calendarDaysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  calendarDayCell: {
    width: "14.2%",
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },

  calendarDayCellSelected: {
    backgroundColor: COLORS.primary,
  },

  calendarDayText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.text,
  },

  calendarDayTextSelected: {
    color: COLORS.white,
    fontWeight: "800",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
  },

  modalSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  modalScroll: {
    marginTop: 8,
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },

  detailLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    flex: 1,
  },

  detailValue: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },

  detailValueBold: {
    color: COLORS.success,
    fontWeight: "800",
    fontSize: 13,
  },

  modalStatusContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
  },

  modalDoneButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 13,
  },

  modalDoneText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
});