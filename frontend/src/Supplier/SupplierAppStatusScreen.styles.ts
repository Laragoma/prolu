import react from "react";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 13,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EEF3EF",
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F0F8F1",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#26352A",
  },

  headerSubtitle: {
    fontSize: 12,
    color: "#8A9B8E",
    marginTop: 3,
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#EAF7EC",
    alignItems: "center",
    justifyContent: "center",
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 35,
  },

  heroCard: {
    backgroundColor: "#F0F9F1",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#DCEFE0",
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 21,
    backgroundColor: "#55B96B",
    alignItems: "center",
    justifyContent: "center",
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 30,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 7,
  },

  statusBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },

  heroTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#26352A",
    marginTop: 20,
  },

  heroDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: "#718276",
    marginTop: 9,
  },

  referenceBox: {
    marginTop: 22,
    padding: 15,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2EFE4",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  referenceLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#91A194",
  },

  referenceNumber: {
    fontSize: 16,
    fontWeight: "800",
    color: "#3B9E55",
    marginTop: 5,
    letterSpacing: 0.5,
  },

  demoSection: {
    marginTop: 27,
  },

  section: {
    marginTop: 27,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#26352A",
  },

  sectionSubtitle: {
    fontSize: 12,
    color: "#89988C",
    lineHeight: 18,
    marginTop: 5,
  },

  demoTag: {
    color: "#42A95E",
    backgroundColor: "#EAF7EC",
    fontSize: 10,
    fontWeight: "900",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    overflow: "hidden",
  },

  statusSelector: {
    flexDirection: "row",
    backgroundColor: "#F2F5F2",
    padding: 5,
    borderRadius: 13,
    marginTop: 14,
  },

  statusOption: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 10,
  },

  statusOptionActive: {
    backgroundColor: "#55B96B",
  },

  statusOptionText: {
    color: "#748276",
    fontSize: 11,
    fontWeight: "700",
  },

  statusOptionTextActive: {
    color: "#FFFFFF",
  },

  timelineCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#E9F0EA",
    padding: 17,
    marginTop: 14,
  },

  timelineRow: {
    flexDirection: "row",
    minHeight: 86,
  },

  timelineVisual: {
    width: 34,
    alignItems: "center",
  },

  completedCircle: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  pendingCircle: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#E3EAE4",
    marginVertical: 3,
  },

  timelineLineCompleted: {
    backgroundColor: "#75C887",
  },

  timelineContent: {
    flex: 1,
    paddingLeft: 10,
    paddingTop: 3,
    paddingBottom: 20,
  },

  timelineTitle: {
    color: "#8B998E",
    fontSize: 13,
    fontWeight: "700",
  },

  timelineTitleActive: {
    color: "#344C39",
  },

  timelineDescription: {
    fontSize: 11,
    color: "#95A197",
    lineHeight: 17,
    marginTop: 5,
  },

  detailsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#F4FAF5",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E5F1E7",
  },

  detailsHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  detailsIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E2F3E5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  detailsCard: {
    paddingHorizontal: 15,
    paddingTop: 7,
    paddingBottom: 13,
    marginTop: 9,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9F0EA",
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F3F0",
  },

  detailRowLast: {
    borderBottomWidth: 0,
  },

  detailLabel: {
    color: "#89978C",
    fontSize: 12,
    flex: 1,
  },

  detailValue: {
    color: "#344C39",
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
    textAlign: "right",
  },

  demoNote: {
    color: "#A1AEA3",
    fontSize: 10,
    marginTop: 5,
  },

  infoCard: {
    flexDirection: "row",
    backgroundColor: "#F1F9F2",
    borderRadius: 17,
    padding: 16,
    marginTop: 25,
    borderWidth: 1,
    borderColor: "#E0F0E2",
  },

  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#E1F2E4",
    alignItems: "center",
    justifyContent: "center",
  },

  infoContent: {
    flex: 1,
    marginLeft: 12,
  },

  infoTitle: {
    color: "#344C39",
    fontSize: 14,
    fontWeight: "800",
  },

  infoDescription: {
    color: "#7C8E80",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 6,
  },

  supportCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 16,
    marginTop: 17,
    borderWidth: 1,
    borderColor: "#E8EFE9",
  },

  supportIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#EAF7EC",
    alignItems: "center",
    justifyContent: "center",
  },

  supportContent: {
    flex: 1,
    marginLeft: 12,
  },

  supportTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#344C39",
  },

  supportDescription: {
    color: "#89978C",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },

  supportButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#55B96B",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
  },

  supportButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    marginLeft: 7,
  },

  backHomeButton: {
    backgroundColor: "#55B96B",
    height: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
  },

  backHomeText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FCECEC",
    borderWidth: 1,
    borderColor: "#F5D0D0",
    height: 50,
    borderRadius: 15,
    marginTop: 20,
  },

  logoutButtonText: {
    color: "#D45A5A",
    fontSize: 14,
    fontWeight: "800",
  },

  footerText: {
    color: "#A1AEA3",
    fontSize: 10,
    textAlign: "center",
    marginTop: 18,
  },
});