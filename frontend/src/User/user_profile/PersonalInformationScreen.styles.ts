
import { StyleSheet, Dimensions } from "react-native";

const GREEN_BRIGHT = "#39EF75";
const GREEN_NEON = "#55FFA0";
const BG_DARK = "#05140F";
const CARD_BG = "rgba(11, 36, 27, 0.78)";
const INPUT_BG = "rgba(5, 22, 16, 0.88)";
const BORDER_GLOW = "rgba(57, 239, 117, 0.55)";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BG_DARK,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 36,
  },

  // TOP HEADER
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  topIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(14, 46, 34, 0.78)",
    borderWidth: 1,
    borderColor: BORDER_GLOW,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: GREEN_BRIGHT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  topIconBtnActive: {
    backgroundColor: "rgba(57, 239, 117, 0.2)",
    borderColor: GREEN_NEON,
  },
  topTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.3,
  },

  // PROFILE BANNER
  bannerCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 22,
    borderWidth: 1.2,
    borderColor: BORDER_GLOW,
    padding: 16,
    marginTop: 4,
    marginBottom: 20,
    gap: 16,
    shadowColor: GREEN_BRIGHT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  avatarWrapper: {
    position: "relative",
  },
  avatarRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(6, 26, 19, 0.92)",
    borderWidth: 2,
    borderColor: GREEN_NEON,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: GREEN_BRIGHT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 12,
    elevation: 8,
  },
  cameraBadge: {
    position: "absolute",
    bottom: 0,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#143829",
    borderWidth: 1,
    borderColor: BORDER_GLOW,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerTextCol: {
    flex: 1,
    gap: 4,
  },
  bannerName: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
  },
  bannerSubtitle: {
    color: "#B6C9C0",
    fontSize: 13.5,
    fontWeight: "500",
  },
  verifiedPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "rgba(12, 48, 34, 0.92)",
    borderWidth: 1,
    borderColor: "rgba(57, 239, 117, 0.5)",
  },
  verifiedText: {
    color: GREEN_NEON,
    fontSize: 12,
    fontWeight: "600",
  },

  // SECTION HEADERS
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
    marginTop: 4,
  },
  sectionIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(14, 46, 34, 0.78)",
    borderWidth: 1,
    borderColor: BORDER_GLOW,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  sectionSubtitle: {
    color: "#9DB0A7",
    fontSize: 12.5,
    marginTop: 1,
  },

  // READ-ONLY DISPLAY CARD (2nd Attachment Style)
  cardBox: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    borderWidth: 1.1,
    borderColor: BORDER_GLOW,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 18,
    shadowColor: GREEN_BRIGHT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(57, 239, 117, 0.14)",
  },
  detailLeft: {
    flexDirection: "row",
    alignItems: "center",
    width: 142,
    gap: 10,
  },
  detailLabel: {
    color: "#E8F0EB",
    fontSize: 14,
    fontWeight: "500",
  },
  colon: {
    color: "#9DB0A7",
    fontSize: 14,
    fontWeight: "600",
    marginHorizontal: 8,
  },
  detailValue: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "700",
    textAlign: "right",
  },

  // EDIT MODE INPUTS (ONLY WHEN EDIT ICON IS TAPPED)
  editLabel: {
    color: "#DCE8E2",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: INPUT_BG,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(57, 239, 117, 0.35)",
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 8,
  },
  textInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    paddingVertical: 0,
  },
  genderRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
    marginBottom: 10,
  },
  genderChip: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    backgroundColor: INPUT_BG,
    borderWidth: 1,
    borderColor: "rgba(57, 239, 117, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  genderChipActive: {
    backgroundColor: "rgba(57, 239, 117, 0.2)",
    borderColor: GREEN_NEON,
  },
  genderText: {
    color: "#B6C9C0",
    fontSize: 13,
    fontWeight: "600",
  },
  genderTextActive: {
    color: GREEN_NEON,
    fontWeight: "700",
  },

  // BOTTOM CTA BUTTON
  saveWrapper: {
    marginTop: 6,
    borderRadius: 30,
    shadowColor: GREEN_BRIGHT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 16,
    elevation: 10,
  },
  saveButton: {
    height: 54,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveButtonText: {
    color: "#081A12",
    fontSize: 16,
    fontWeight: "800",
  },
});