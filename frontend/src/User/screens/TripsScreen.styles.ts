import { StyleSheet } from "react-native";
const GREEN = "#36F5A0";
export const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#00170F",
  },

  scroll: {
    flex: 1,
  },

  container: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(54,245,160,0.25)",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "900",
  },

  headerSubtitle: {
    color: "#A9CDB8",
    fontSize: 13,
    marginTop: 5,
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#063321",
  },

  headerIconText: {
    color: GREEN,
    fontSize: 28,
    fontWeight: "900",
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 18,
  },

  statCard: {
    width: "48%",
    minHeight: 115,
    padding: 14,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "rgba(54,245,160,0.65)",
    backgroundColor: "#06291C",
  },

  statIcon: {
    color: GREEN,
    fontSize: 22,
    marginBottom: 8,
  },

  statValue: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
  },

  statLabel: {
    color: "#A9CDB8",
    fontSize: 11,
    marginTop: 6,
  },

  card: {
    padding: 17,
    marginBottom: 17,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(54,245,160,0.58)",
    backgroundColor: "#06291C",
    elevation: 4,
  },

  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 17,
  },

  sectionSymbol: {
    color: GREEN,
    fontSize: 25,
    fontWeight: "900",
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },

  inputLabel: {
    color: "#D4E9DC",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 8,
  },

  input: {
    minHeight: 49,
    borderWidth: 1,
    borderColor: "rgba(54,245,160,0.6)",
    borderRadius: 13,
    paddingHorizontal: 14,
    color: "#FFFFFF",
    backgroundColor: "#002419",
    fontSize: 13,
    marginBottom: 12,
  },

  vehicleOptions: {
    gap: 8,
    marginBottom: 14,
  },

  vehicleOption: {
    minHeight: 43,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2C9B68",
    backgroundColor: "#002419",
    paddingHorizontal: 12,
    justifyContent: "center",
  },

  vehicleOptionSelected: {
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: "#06452D",
  },

  vehicleText: {
    color: "#FFFFFF",
    fontSize: 12,
  },

  vehicleTextSelected: {
    color: GREEN,
    fontWeight: "800",
  },

  primaryButton: {
    minHeight: 51,
    borderRadius: 28,
    backgroundColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
  },

  primaryButtonText: {
    color: "#002416",
    fontSize: 15,
    fontWeight: "900",
  },

  demoNote: {
    color: "#94B8A2",
    fontSize: 10,
    marginTop: 10,
    textAlign: "center",
  },

  activeCard: {
    padding: 17,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: GREEN,
    backgroundColor: "#073824",
    marginBottom: 17,
  },

  activeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },

  activeTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
  },

  activeId: {
    color: "#A9D9BB",
    fontSize: 11,
    marginTop: 4,
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#064C30",
    borderWidth: 1,
    borderColor: GREEN,
  },

  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: GREEN,
  },

  activeBadgeText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: "800",
  },

  routeBox: {
    padding: 15,
    borderRadius: 14,
    backgroundColor: "#002419",
    borderWidth: 1,
    borderColor: "rgba(54,245,160,0.3)",
  },

  routePoint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 10,
    backgroundColor: GREEN,
  },

  destinationDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },

  routeTextBox: {
    flex: 1,
  },

  routeLabel: {
    color: "#8EBAA0",
    fontSize: 9,
    fontWeight: "800",
    marginBottom: 3,
  },

  routePlace: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  routeLine: {
    height: 23,
    width: 2,
    backgroundColor: GREEN,
    marginLeft: 5,
    marginVertical: 3,
  },

  activeInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 15,
    gap: 8,
  },

  activeInfoText: {
    color: "#D5E9DD",
    fontSize: 11,
    flexShrink: 1,
  },

  activeActions: {
    flexDirection: "row",
    gap: 10,
  },

  pauseButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#002419",
  },

  pauseButtonText: {
    color: GREEN,
    fontWeight: "800",
    fontSize: 13,
  },

  completeButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 25,
    backgroundColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
  },

  completeButtonText: {
    color: "#002416",
    fontWeight: "900",
    fontSize: 13,
  },

  cancelButton: {
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },

  cancelButtonText: {
    color: "#FF8989",
    fontSize: 12,
    fontWeight: "800",
  },

  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 5,
    marginBottom: 8,
  },

  filterChip: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#2C9B68",
    paddingHorizontal: 15,
    paddingVertical: 9,
    backgroundColor: "#002419",
  },

  filterChipSelected: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },

  filterText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },

  filterTextSelected: {
    color: "#002416",
  },

  dateRow: {
    flexDirection: "row",
    gap: 9,
  },

  dateInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 11,
  },

  clearButton: {
    alignSelf: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },

  clearButtonText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: "800",
  },

  emptyText: {
    color: "#B9D4C4",
    textAlign: "center",
    fontSize: 13,
    paddingVertical: 25,
  },

  tripItem: {
    padding: 13,
    marginTop: 12,
    borderRadius: 15,
    backgroundColor: "#002419",
    borderWidth: 1,
    borderColor: "rgba(54,245,160,0.32)",
  },

  tripTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  tripId: {
    color: GREEN,
    fontSize: 13,
    fontWeight: "900",
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
  },

  completedBadge: {
    backgroundColor: "#064B30",
    borderColor: GREEN,
  },

  activeStatusBadge: {
    backgroundColor: "#514117",
    borderColor: "#F7D36A",
  },

  cancelledBadge: {
    backgroundColor: "#4C2222",
    borderColor: "#FF7777",
  },

  statusText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },

  tripRoute: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 9,
  },

  smallRouteDot: {
    width: 9,
    height: 9,
    borderRadius: 8,
    backgroundColor: GREEN,
  },

  tripLocation: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 1,
  },

  arrow: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "900",
  },

  tripDate: {
    color: "#9FC2AE",
    fontSize: 10,
    marginBottom: 14,
  },

  tripMetrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(54,245,160,0.2)",
    paddingTop: 13,
    marginBottom: 13,
    gap: 5,
  },

  metric: {
    flex: 1,
    alignItems: "center",
  },

  metricValue: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },

  metricLabel: {
    color: "#9FC2AE",
    fontSize: 9,
    marginTop: 5,
  },

  tripActions: {
    flexDirection: "row",
    gap: 9,
  },

  detailsButton: {
    flex: 1,
    minHeight: 39,
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  detailsButtonText: {
    color: GREEN,
    fontSize: 11,
    fontWeight: "800",
  },

  invoiceButton: {
    flex: 1,
    minHeight: 39,
    borderRadius: 20,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  invoiceButtonText: {
    color: "#002416",
    fontSize: 11,
    fontWeight: "900",
  },

  footer: {
    color: "#7FAE91",
    fontSize: 10,
    textAlign: "center",
    paddingVertical: 15,
  },
});