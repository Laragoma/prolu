
import React from "react";
import { StyleSheet } from "react-native";

const COLORS = {
  background: "#F6FBF6",
  card: "#FFFFFF",
  cardLight: "#EAF7EC",
  green: "#55B96B",
  greenDark: "#3F8F50",
  white: "#FFFFFF",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  orange: "#E99A3D",
};

export const styles = StyleSheet.create({
  // MAIN PAGE
  outerContainer: {
    flex: 1,
    width: "100%",
    backgroundColor: COLORS.background,
    alignItems: "center",
  },

  pageContainer: {
    flex: 1,
    width: "100%",
    maxWidth: 390,
    alignSelf: "center",
    backgroundColor: COLORS.background,
    overflow: "hidden",
  },

  homeWrapper: {
    flex: 1,
    width: "100%",
  },

  homeScroll: {
    flex: 1,
    width: "100%",
  },

  homeContent: {
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 30,
  },

  // HEADER
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  logo: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },

  brandName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1,
  },

  brandSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 3,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  notificationDot: {
    position: "absolute",
    right: 9,
    top: 8,
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.orange,
  },

  // SUPPLIER BUSINESS CARD
  profileCard: {
    borderRadius: 17,
    padding: 17,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  profileTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  profileIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.cardLight,
    alignItems: "center",
    justifyContent: "center",
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.cardLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
    backgroundColor: COLORS.green,
  },

  activeText: {
    color: COLORS.greenDark,
    fontSize: 10,
    fontWeight: "700",
  },

  supplierName: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 13,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 5,
  },

  locationText: {
    color: COLORS.muted,
    fontSize: 11,
  },

  profileDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },

  supplierIdRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  supplierIdLabel: {
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 1,
  },

  supplierIdValue: {
    color: COLORS.greenDark,
    fontSize: 11,
    fontWeight: "700",
  },

  // WELCOME
  welcomeSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  welcomeTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: "800",
  },

  welcomeSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },

  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.cardLight,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
  },

  dateText: {
    color: COLORS.greenDark,
    fontSize: 10,
    fontWeight: "600",
  },

  // CALENDAR MODAL
  calendarOverlay: {
    flex: 1,
    backgroundColor: "rgba(38,53,42,0.35)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  calendarModal: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },

  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  calendarTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
  },

  closeButton: {
    padding: 5,
  },

  calendarClose: {
    color: COLORS.muted,
    fontSize: 20,
  },

  monthNavigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  monthArrow: {
    width: 35,
    height: 35,
    borderRadius: 9,
    backgroundColor: COLORS.cardLight,
    justifyContent: "center",
    alignItems: "center",
  },

  monthTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },

  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  calendarCell: {
    width: "14.2857%",
    height: 42,
    justifyContent: "center",
    alignItems: "center",
  },

  weekdayText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
  },

  calendarDay: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  calendarDayText: {
    color: COLORS.text,
    fontSize: 12,
  },

  selectedCalendarDay: {
    backgroundColor: COLORS.green,
  },

  selectedCalendarDayText: {
    color: COLORS.white,
    fontWeight: "800",
  },

  todayCalendarDay: {
    borderWidth: 1,
    borderColor: COLORS.green,
  },

  calendarTodayButton: {
    backgroundColor: COLORS.green,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 18,
  },

  calendarTodayButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "800",
  },

  // STATISTICS
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginBottom: 23,
  },

  statCard: {
    width: "48%",
    backgroundColor: COLORS.card,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    minHeight: 128,
    shadowColor: "#3F8F50",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
    elevation: 2,
  },

  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: COLORS.cardLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  statTitle: {
    color: COLORS.muted,
    fontSize: 10,
  },

  statValue: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
    marginTop: 5,
  },

  statSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 4,
  },

  // SECTION HEADERS
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 3,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },

  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  viewAllText: {
    color: COLORS.greenDark,
    fontSize: 10,
    fontWeight: "700",
  },

  // CHART
  chartCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 22,
    shadowColor: "#3F8F50",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 7,
    elevation: 2,
  },

  chartTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  chartAmount: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "800",
  },

  chartLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },

  growthBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.cardLight,
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  growthText: {
    color: COLORS.greenDark,
    fontSize: 10,
    fontWeight: "700",
  },

  chartContainer: {
    marginTop: 15,
    width: "100%",
  },

  chartMonths: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },

  chartMonthText: {
    color: COLORS.muted,
    fontSize: 9,
  },

  // QUICK ACTIONS
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 23,
    gap: 7,
  },

  quickAction: {
    flex: 1,
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 3,
  },

  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.cardLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 7,
  },

  quickActionText: {
    color: COLORS.text,
    fontSize: 9,
    fontWeight: "600",
    textAlign: "center",
  },

  // BOOKINGS
  bookingsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    marginBottom: 22,
  },

  bookingItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 14,
    gap: 10,
  },

  bookingAvatar: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.cardLight,
    alignItems: "center",
    justifyContent: "center",
  },

  bookingInfo: {
    flex: 1,
  },

  bookingName: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
  },

  bookingStation: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 4,
  },

  bookingTime: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 4,
  },

  bookingAmount: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "800",
  },

  bookingStatus: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginTop: 6,
  },

  bookingStatusText: {
    fontSize: 8,
    fontWeight: "700",
  },

  bookingDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  // STATION STATUS
  stationStatusCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    marginBottom: 10,
  },

  stationStatusItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 10,
  },

  stationStatusIcon: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: COLORS.cardLight,
    alignItems: "center",
    justifyContent: "center",
  },

  stationStatusInfo: {
    flex: 1,
  },

  stationStatusTitle: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
  },

  stationStatusSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 3,
  },

  stationStatusNumber: {
    color: COLORS.greenDark,
    fontSize: 18,
    fontWeight: "800",
  },

  // BLANK PAGES
  blankPage: {
    flex: 1,
    width: "100%",
    backgroundColor: COLORS.background,
  },
});
