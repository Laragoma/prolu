import react from 'react';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7FAF8",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 35,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#EAF2ED",
    alignItems: "center",
    justifyContent: "center",
  },

  stepText: {
    color: "#15945A",
    fontSize: 13,
    fontWeight: "700",
  },

  // ADD VEHICLE HEADER
  addVehicleHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 24,
    gap: 13,
  },

  addVehicleIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#E5F5EA",
    justifyContent: "center",
    alignItems: "center",
  },

  addVehicleTextContainer: {
    flex: 1,
  },

  addVehicleTitle: {
    color: "#183D2D",
    fontSize: 21,
    fontWeight: "800",
  },

  addVehicleSubtitle: {
    color: "#718078",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  // PROGRESS STEPPER
  progressContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginTop: 5,
    marginBottom: 32,
    paddingHorizontal: 2,
  },

  stepItem: {
    alignItems: "center",
    width: 54,
  },

  stepCircle: {
    width: 35,
    height: 35,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#B8C9BF",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  activeStepCircle: {
    backgroundColor: "#15945A",
    borderColor: "#15945A",
  },

  stepNumber: {
    color: "#718078",
    fontSize: 14,
    fontWeight: "700",
  },

  activeStepNumber: {
    color: "#FFFFFF",
  },

  stepLabel: {
    color: "#89968E",
    fontSize: 10,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },

  activeStepLabel: {
    color: "#15945A",
    fontWeight: "800",
  },

  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: "#DCE6DF",
    marginTop: 17,
    marginHorizontal: 3,
  },

  activeProgressLine: {
    backgroundColor: "#15945A",
  },

  // TITLE
  titleContainer: {
    marginBottom: 20,
  },

  title: {
    color: "#183D2D",
    fontSize: 21,
    fontWeight: "800",
  },

  subtitle: {
    color: "#829087",
    fontSize: 12,
    marginTop: 7,
  },

  // CATEGORY GRID
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 15,
  },

  categoryCard: {
    minHeight: 190,
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1.2,
    borderColor: "#E1EAE4",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 14,
    position: "relative",

    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },

  selectedCard: {
    borderColor: "#15945A",
    borderWidth: 2,
    backgroundColor: "#F1FAF4",
  },

  // IMAGE AREA
  imageContainer: {
    width: "100%",
    height: 112,
    borderRadius: 13,
    backgroundColor: "#EDF6EF",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 11,
  },

  selectedImageContainer: {
    backgroundColor: "#DFF2E4",
  },

  categoryImage: {
    width: "94%",
    height: "94%",
  },

  // SELECTED BADGE
  selectedBadge: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: "#15945A",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },

  // CATEGORY TEXT
  categoryTitle: {
    color: "#183D2D",
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
  },

  categorySubtitle: {
    color: "#829087",
    fontSize: 10,
    fontWeight: "500",
    marginTop: 5,
    textAlign: "center",
  },

  // CONTINUE BUTTON
  continueButton: {
    marginTop: 30,
    marginBottom: 10,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#15945A",
  },

  buttonContent: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});
