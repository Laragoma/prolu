import { StyleSheet } from "react-native";


const COLORS = {
  background: "#071B17",
  card: "#0B2B20",
  primary: "#39EF75",
  text: "#E8F0EB",
  secondary: "#A5B5AC",
  border: "#286D4C",
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 13,
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 30,
    gap: 14,
  },
  stationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 12,
    gap: 12,
  },
  stationImage: {
    width: 82,
    height: 88,
    borderRadius: 13,
    backgroundColor: "#103B2A",
  },
  imagePlaceholder: {
    width: 82,
    height: 88,
    borderRadius: 13,
    backgroundColor: "#103B2A",
    alignItems: "center",
    justifyContent: "center",
  },
  stationInfo: {
    flex: 1,
    gap: 7,
  },
  stationName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 5,
  },
  address: {
    color: COLORS.secondary,
    fontSize: 11,
    flex: 1,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  rating: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "600",
  },
  distance: {
    color: COLORS.secondary,
    fontSize: 11,
  },
  removeButton: {
    padding: 7,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 18,
  },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
  },
  exploreButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 22,
  },
  exploreButtonText: {
    color: "#052719",
    fontSize: 14,
    fontWeight: "700",
  },
});
