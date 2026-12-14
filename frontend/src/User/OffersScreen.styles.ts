import { StyleSheet } from "react-native";

const COLORS = {
  background: "#F1F8F2",
  white: "#FFFFFF",
  green: "#398B50",
  deepGreen: "#286B3B",
  darkerGreen: "#205B32",
  mist: "#E2F2E5",
  text: "#26352A",
  muted: "#718174",
  border: "#D8E9DB",
  pale: "#F7FBF7",
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 34 },

  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 20, gap: 12 },
  backButton: {
    width: 42, height: 42, borderRadius: 15, backgroundColor: COLORS.white,
    alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border,
  },
  headerText: { flex: 1 },
  pageTitle: { color: COLORS.text, fontSize: 21, fontWeight: "800" },
  pageSubtitle: { color: COLORS.muted, fontSize: 12, marginTop: 3 },
  headerIcon: {
    width: 42, height: 42, borderRadius: 15, backgroundColor: COLORS.white,
    alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border,
  },

  hero: {
    minHeight: 218, borderRadius: 25, padding: 20, overflow: "hidden",
    justifyContent: "space-between", marginBottom: 25,
  },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroPill: {
    flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.13)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7,
  },
  heroPillText: { color: "#E7F5E9", fontSize: 9, fontWeight: "800", letterSpacing: 0.8 },
  heroTitle: { color: COLORS.white, fontSize: 29, lineHeight: 34, fontWeight: "800", marginTop: 15 },
  heroDescription: { color: "#E2F0E4", fontSize: 12, lineHeight: 19, maxWidth: "88%", marginTop: 7 },
  heroButton: {
    backgroundColor: COLORS.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11,
    flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 9, marginTop: 15,
  },
  heroButtonText: { color: COLORS.deepGreen, fontSize: 12, fontWeight: "800" },
  heroDecorOne: {
    position: "absolute", width: 170, height: 170, borderRadius: 85,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", right: -65, top: 30,
  },
  heroDecorTwo: {
    position: "absolute", width: 115, height: 115, borderRadius: 58,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.10)", right: -35, top: 58,
  },
  heroLeaf: { position: "absolute", right: 25, bottom: 24, transform: [{ rotate: "-20deg" }] },

  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: "800" },
  sectionSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  countPill: { backgroundColor: "#E3F1E5", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  countText: { color: COLORS.deepGreen, fontSize: 10, fontWeight: "800" },

  categoryList: { gap: 8, paddingBottom: 15 },
  categoryChip: {
    flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 13, paddingVertical: 10,
    borderRadius: 22, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border,
  },
  categoryChipActive: { backgroundColor: COLORS.deepGreen, borderColor: COLORS.deepGreen },
  categoryText: { color: "#52705A", fontSize: 11, fontWeight: "700" },
  categoryTextActive: { color: COLORS.white },

  searchBox: {
    height: 46, borderRadius: 14, backgroundColor: COLORS.white, borderWidth: 1,
    borderColor: COLORS.border, flexDirection: "row", alignItems: "center",
    paddingHorizontal: 13, gap: 9, marginBottom: 24,
  },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 13, paddingVertical: 0 },

  featuredHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 },
  sparkleIcon: {
    width: 35, height: 35, borderRadius: 12, backgroundColor: "#E4F2E6",
    alignItems: "center", justifyContent: "center",
  },

  offerCard: {
    backgroundColor: COLORS.white, borderRadius: 19, padding: 14, flexDirection: "row",
    gap: 12, borderWidth: 1, borderColor: "#E4EEE5", marginBottom: 12,
    shadowColor: "#315C39", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.045, shadowRadius: 10, elevation: 2,
  },
  offerIconWrap: { width: 54, height: 54, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  offerBody: { flex: 1 },
  offerTopLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 5 },
  offerEyebrow: { color: "#839286", fontSize: 8, fontWeight: "800", letterSpacing: 0.8, flex: 1 },
  offerCategoryTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  offerCategoryText: { fontSize: 9, fontWeight: "800" },
  offerTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", marginTop: 8 },
  offerDescription: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  offerBottomLine: {
    borderTopWidth: 1, borderTopColor: "#EDF2ED", marginTop: 11, paddingTop: 9,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  offerBenefit: { color: COLORS.deepGreen, fontSize: 9, fontWeight: "800", letterSpacing: 0.4 },
  detailsLink: { flexDirection: "row", alignItems: "center", gap: 1 },
  detailsText: { color: COLORS.green, fontSize: 10, fontWeight: "800" },

  emptyState: {
    backgroundColor: COLORS.white, borderRadius: 20, padding: 25, alignItems: "center",
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 18,
  },
  emptyIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: COLORS.mist, alignItems: "center", justifyContent: "center" },
  emptyTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginTop: 12 },
  emptyDescription: { color: COLORS.muted, fontSize: 11, marginTop: 5, textAlign: "center" },
  resetButton: { marginTop: 14, backgroundColor: COLORS.deepGreen, borderRadius: 11, paddingHorizontal: 15, paddingVertical: 10 },
  resetButtonText: { color: COLORS.white, fontSize: 11, fontWeight: "800" },

  referralCard: {
    borderRadius: 19, padding: 15, flexDirection: "row", alignItems: "center",
    marginTop: 9, borderWidth: 1, borderColor: "#D7E9D9",
  },
  referralIcon: { width: 43, height: 43, borderRadius: 14, backgroundColor: "#D2EAD6", alignItems: "center", justifyContent: "center" },
  referralText: { flex: 1, marginLeft: 11, marginRight: 8 },
  referralTitle: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  referralDescription: { color: "#657A69", fontSize: 10, lineHeight: 15, marginTop: 4 },
  referralArrow: { width: 33, height: 33, borderRadius: 12, backgroundColor: COLORS.white, alignItems: "center", justifyContent: "center" },
  footerNote: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 18, paddingHorizontal: 8 },
  footerText: { color: "#849487", fontSize: 9, textAlign: "center", flexShrink: 1 },

  modalBackdrop: { flex: 1, backgroundColor: "rgba(20,42,25,0.42)", justifyContent: "flex-end" },
  modalCard: {
    backgroundColor: COLORS.pale, borderTopLeftRadius: 27, borderTopRightRadius: 27,
    paddingHorizontal: 21, paddingTop: 12, paddingBottom: 28,
  },
  modalHandle: { width: 42, height: 4, borderRadius: 3, backgroundColor: "#C8D8CA", alignSelf: "center", marginBottom: 17 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  modalEyebrow: { color: COLORS.green, fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  modalClose: { width: 34, height: 34, borderRadius: 12, backgroundColor: "#E7F1E8", alignItems: "center", justifyContent: "center" },
  modalTitle: { color: COLORS.text, fontSize: 21, fontWeight: "800", marginTop: 12 },
  modalDescription: { color: COLORS.muted, fontSize: 12, lineHeight: 19, marginTop: 6 },
  modalBenefit: { flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: "#E4F2E6", borderRadius: 13, padding: 12, marginTop: 17 },
  modalBenefitText: { color: COLORS.deepGreen, fontSize: 11, fontWeight: "800" },
  modalSectionTitle: { color: COLORS.text, fontSize: 12, fontWeight: "800", marginTop: 18, marginBottom: 8 },
  couponBox: { borderWidth: 1, borderStyle: "dashed", borderColor: "#A8C9AD", borderRadius: 13, padding: 11, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: COLORS.white },
  couponCode: { color: COLORS.deepGreen, fontSize: 14, fontWeight: "900", letterSpacing: 1 },
  copyButton: { backgroundColor: "#E2F2E5", borderRadius: 9, paddingHorizontal: 11, paddingVertical: 8 },
  copyButtonText: { color: COLORS.deepGreen, fontSize: 10, fontWeight: "800" },
  detailRow: { flexDirection: "row", alignItems: "flex-start", gap: 9, marginBottom: 8 },
  detailText: { color: COLORS.muted, fontSize: 10, lineHeight: 16, flex: 1 },
  modalAction: { backgroundColor: COLORS.deepGreen, borderRadius: 13, padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, marginTop: 14 },
  modalActionText: { color: COLORS.white, fontSize: 12, fontWeight: "800" },
  modalDisclaimer: { color: "#849487", fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 10 },
});

export default styles;
