import react from "react";
import { StyleSheet } from "react-native";

const GREEN = "#39EF75";
const BG = "#071B17";
const CARD = "rgba(35,75,60,0.35)";

export const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: BG,
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },

  subHeading: {
    color: "#AABBB3",
    fontSize: 12,
    marginTop: 5,
  },

  headerIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "rgba(57,239,117,0.12)",
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },

  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.2)",
    marginBottom: 18,
  },

  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(57,239,117,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  locationText: {
    flex: 1,
  },

  locationLabel: {
    color: "#91A49B",
    fontSize: 10,
    fontWeight: "600",
  },

  locationValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },

  searchContainer: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.2)",
    paddingHorizontal: 15,
    marginBottom: 25,
    gap: 12,
  },

  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
  },

  filterHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
  },

  stationCount: {
    color: GREEN,
    fontSize: 12,
    fontWeight: "600",
  },

  filterContainer: {
    gap: 10,
    paddingBottom: 20,
  },

  filterButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.2)",
  },

  activeFilter: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },

  filterText: {
    color: "#AABBB3",
    fontSize: 12,
    fontWeight: "600",
  },

  activeFilterText: {
    color: BG,
  },

  stationList: {
    gap: 16,
  },

  stationCard: {
    backgroundColor: CARD,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "rgba(57,239,117,0.2)",
    padding: 16,
  },

  stationHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  stationIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: "rgba(57,239,117,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  stationMainInfo: {
    flex: 1,
  },

  stationName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  stationLocation: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 4,
  },

  stationLocationText: {
    color: "#AABBB3",
    fontSize: 10,
    flexShrink: 1,
  },

  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 5,
  },

  availableStatus: {
    backgroundColor: "rgba(57,239,117,0.13)",
  },

  occupiedStatus: {
    backgroundColor: "rgba(255,170,60,0.13)",
  },

  statusText: {
    fontSize: 9,
    fontWeight: "bold",
  },

  availableText: {
    color: GREEN,
  },

  occupiedText: {
    color: "#FFB45C",
  },

  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 20,
    rowGap: 17,
  },

  detailItem: {
    width: "50%",
    flexDirection: "row",
    alignItems: "center",
  },

  detailIcon: {
    marginRight: 8,
  },

  detailText: {
    flex: 1,
  },

  detailLabel: {
    color: "#91A49B",
    fontSize: 10,
  },

  detailValue: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },

  stationFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.09)",
    marginTop: 20,
    paddingTop: 15,
  },

  priceLabel: {
    color: "#91A49B",
    fontSize: 10,
  },

  priceValue: {
    color: GREEN,
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 5,
  },

  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  ratingStar: {
    color: "#FFD166",
    fontSize: 17,
  },

  ratingValue: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },

  detailsButton: {
    backgroundColor: GREEN,
    height: 43,
    borderRadius: 11,
    marginTop: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  detailsButtonText: {
    color: BG,
    fontSize: 12,
    fontWeight: "bold",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 45,
  },

  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 15,
  },

  emptySubtitle: {
    color: "#91A49B",
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },

  footerText: {
    color: "#61766B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 28,
  },

});