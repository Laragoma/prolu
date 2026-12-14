import { StyleSheet } from "react-native";

export const COLORS = {
  primary: "#087443",
  green: "#16C65B",
  white: "#FFFFFF",
  background: "#F7FAF7",
  text: "#17251D",
  muted: "#89938D",
  border: "#D9E2DC",
  lightGreen: "#EAF8EF",
  error: "#DC2626",
  darkGreen: "#075B35",
};

const styles = StyleSheet.create({
  // MAIN SCREEN
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // HEADER
  header: {
    height: 125,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingTop: 12,
  },

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 55,
  },

  headerButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "bold",
  },

  wave: {
    position: "absolute",
    bottom: -25,
    left: 0,
    right: 0,
    height: 45,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },

  // CONTENT
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  heading: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: "bold",
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 7,
    lineHeight: 21,
  },

  // SELECTED VEHICLE CARD
  vehicleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.lightGreen,
    padding: 15,
    borderRadius: 14,
    marginTop: 22,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: "#D1EEDB",
  },

  vehicleIconBox: {
    width: 55,
    height: 55,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  vehicleInfo: {
    flex: 1,
  },

  vehicleCategory: {
    color: "#16834B",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 4,
  },

  vehicleBrand: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "bold",
  },

  vehicleModel: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 3,
  },

  // INPUT SECTIONS
  inputSection: {
    marginBottom: 24,
  },

  inputLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 9,
  },

  optionalText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "normal",
  },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 13,
    height: 55,
  },

  inputError: {
    borderColor: COLORS.error,
  },

  textInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: COLORS.text,
    height: "100%",
  },

  helperText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 8,
    lineHeight: 18,
  },

  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 7,
  },

  // INFORMATION CARD
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS.lightGreen,
    borderRadius: 12,
    padding: 14,
    marginTop: 3,
    marginBottom: 20,
  },

  infoText: {
    flex: 1,
    color: COLORS.darkGreen,
    fontSize: 12,
    lineHeight: 19,
    marginLeft: 10,
  },

  // FOOTER
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 15,
    backgroundColor: COLORS.background,
  },

  continueButton: {
    backgroundColor: COLORS.green,
    height: 58,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },

  continueText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 12,
  },

  continueArrow: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "bold",
  },
});

export default styles;