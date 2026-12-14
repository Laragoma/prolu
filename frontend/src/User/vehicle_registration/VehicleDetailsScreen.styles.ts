import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export const COLORS = {
  green: "#55B96B",
  greenDark: "#3D9F55",
  greenLight: "#EAF7EC",
  background: "#F6FBF6",
  white: "#FFFFFF",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  error: "#D94B4B",
};

const styles = StyleSheet.create({
  // ========================================
  // MAIN SCREEN
  // ========================================

  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardContainer: {
    flex: 1,
  },

  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // ========================================
  // HEADER
  // ========================================

  header: {
    height: 112,
    backgroundColor: COLORS.green,
    paddingHorizontal: 20,
    paddingTop: 8,
    overflow: "hidden",
  },

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 2,
  },

  headerButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "800",
  },

  wave: {
    position: "absolute",
    width: width * 1.3,
    height: 100,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.08)",
    bottom: -75,
    left: -width * 0.15,
  },

  // ========================================
  // CONTENT
  // ========================================

  content: {
    flex: 1,
  },

  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 25,
  },

  // ========================================
  // REGISTRATION PROGRESS
  // ========================================

  progressContainer: {
    marginBottom: 25,
  },

  progressLabel: {
    textAlign: "center",
    color: COLORS.muted,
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

  progressCircleActive: {
    backgroundColor: COLORS.green,
  },

  progressCircleInactive: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "#B8C3BB",
  },

  progressNumber: {
    color: COLORS.muted,
    fontWeight: "800",
    fontSize: 14,
  },

  progressNumberActive: {
    color: COLORS.white,
  },

  progressStepLabel: {
    fontSize: 10,
    marginTop: 8,
    fontWeight: "500",
    color: "#87918A",
  },

  progressStepLabelActive: {
    fontWeight: "800",
    color: COLORS.text,
  },

  progressLine: {
    flex: 1,
    height: 1,
    marginHorizontal: 2,
    marginBottom: 19,
    backgroundColor: "#DCE4DE",
  },

  progressLineActive: {
    backgroundColor: COLORS.green,
  },

  // ========================================
  // HEADING
  // ========================================

  heading: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 7,
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.muted,
    marginBottom: 25,
  },

  // ========================================
  // INPUTS
  // ========================================

  inputSection: {
    marginBottom: 23,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 10,
  },

  requiredMark: {
    color: COLORS.error,
  },

  optionalText: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.muted,
  },

  inputBox: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 15,
  },

  inputError: {
    borderColor: COLORS.error,
    backgroundColor: "#FFF9F9",
  },

  textInput: {
    flex: 1,
    height: "100%",
    marginLeft: 11,
    fontSize: 15,
    color: COLORS.text,
    fontWeight: "600",
  },

  helperText: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 8,
    lineHeight: 16,
  },

  errorText: {
    fontSize: 11,
    color: COLORS.error,
    marginTop: 8,
    lineHeight: 16,
    fontWeight: "600",
  },

  // ========================================
  // FOOTER
  // ========================================

  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  continueButton: {
    height: 54,
    backgroundColor: COLORS.green,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.greenDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 7,
    elevation: 4,
  },

  continueText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
    marginRight: 10,
  },

  // ========================================
  // SUCCESS MODAL
  // ========================================

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.70)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },

  successModal: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
    elevation: 20,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
  },

  successIconBox: {
    width: 78,
    height: 78,
    borderRadius: 40,
    backgroundColor: "#E5FBEF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  successTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#14251C",
    textAlign: "center",
    marginBottom: 10,
  },

  successDescription: {
    fontSize: 14,
    color: "#66736B",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },

  registrationSummary: {
    width: "100%",
    backgroundColor: "#F1FAF4",
    borderRadius: 12,
    padding: 13,
    marginBottom: 22,
  },

  registrationSummaryLabel: {
    fontSize: 11,
    color: "#66736B",
    textAlign: "center",
    marginBottom: 5,
  },

  registrationSummaryValue: {
    fontSize: 17,
    fontWeight: "800",
    color: "#14251C",
    textAlign: "center",
    letterSpacing: 1,
  },

  successButton: {
    width: "100%",
    height: 52,
    backgroundColor: "#16C75A",
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  successButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
  },

  successButtonIcon: {
    marginLeft: 9,
  },
});

export default styles;