
import { StyleSheet } from "react-native";

export const modelScreenStyles = StyleSheet.create({
  // ========================================
  // REGISTRATION PROGRESS
  // ========================================

  progressContainer: {
    marginBottom: 22,
  },

  progressHeading: {
    textAlign: "center",
    color: "#758078",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 14,
  },

  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 5,
  },

  progressStep: {
    alignItems: "center",
    width: 54,
  },

  progressCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  progressCompleted: {
    backgroundColor: "#55B96D",
    borderWidth: 0,
  },

  progressPending: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#B8C3BB",
  },

  progressNumber: {
    fontWeight: "800",
    fontSize: 14,
  },

  progressLabel: {
    fontSize: 10,
    marginTop: 8,
  },

  progressLine: {
    flex: 1,
    height: 1,
    marginHorizontal: 2,
    marginBottom: 19,
  },

  // ========================================
  // HEADING
  // ========================================

  headingBlock: {
    marginTop: 0,
    marginBottom: 8,
  },

  heading: {
    color: "#17231C",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 5,
  },

  subtitle: {
    color: "#758078",
    fontSize: 13,
    lineHeight: 19,
  },

  // ========================================
  // SEARCH
  // ========================================

  searchBox: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8E9DB",
    borderRadius: 13,
    paddingHorizontal: 14,
    marginTop: 0,
    marginBottom: 12,
  },

  searchInput: {
    flex: 1,
    color: "#26352A",
    fontSize: 14,
    paddingVertical: 9,
  },

  // ========================================
  // MODEL LIST
  // ========================================

  modelList: {
    gap: 12,
  },

  modelCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1EAE2",
    borderRadius: 16,
    padding: 12,
    minHeight: 98,
  },

  modelCardSelected: {
    borderColor: "#55B96D",
    borderWidth: 1.5,
    backgroundColor: "#F3FBF4",
  },

  modelImageContainer: {
    width: 75,
    height: 75,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    backgroundColor: "#EAF7EC",
    borderRadius: 12,
    overflow: "hidden",
  },

  modelImage: {
    width: "100%",
    height: "100%",
  },

  modelInfo: {
    flex: 1,
    justifyContent: "center",
  },

  modelName: {
    color: "#26352A",
    fontSize: 15,
    fontWeight: "800",
  },

  modelType: {
    color: "#718174",
    fontSize: 12,
    marginTop: 5,
  },

  // ========================================
  // SELECTION INDICATOR
  // ========================================

  selectedCheck: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: "#55B96D",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  selectedCheckText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  chevron: {
    color: "#91A096",
    fontSize: 25,
    marginLeft: 8,
  },

  // ========================================
  // EMPTY RESULTS
  // ========================================

  emptyText: {
    textAlign: "center",
    color: "#718174",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 25,
    paddingHorizontal: 15,
  },

  // ========================================
  // SELECTED MODEL SUMMARY
  // ========================================

  selectedSummary: {
    backgroundColor: "#EAF7EC",
    borderWidth: 1,
    borderColor: "#D8E9DB",
    borderRadius: 12,
    padding: 13,
    marginTop: 16,
  },

  summaryText: {
    color: "#26352A",
    fontSize: 13,
    fontWeight: "700",
  },
});
