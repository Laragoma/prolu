import react from 'react';
import {StyleSheet, Platform} from 'react-native';


const ITEM_HEIGHT = 48;
const VISIBLE_ROWS = 3;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ROWS;

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#082E19",
  },
  header: {
    paddingTop: Platform.OS === "android" ? 14 : 8,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: "#BBF7D0",
    fontSize: 12,
    marginTop: 2,
  },
  istBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(74,222,128,0.16)",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(74,222,128,0.3)",
  },
  istBadgeText: {
    color: "#DCFCE7",
    fontSize: 10,
    fontWeight: "700",
  },
  sheet: {
    flex: 1,
    backgroundColor: "#F4F7F5",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -12,
  },
  sheetContent: {
    padding: 20,
    paddingBottom: 32,
  },
  topTabsBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: "#E3ECE6",
    marginBottom: 12,
  },
  topTabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    position: "relative",
  },
  topTabItemActive: {
    backgroundColor: "#EAF6EE",
  },
  topTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  topTabTextActive: {
    color: "#0D3B22",
    fontWeight: "700",
  },
  topTabIndicator: {
    position: "absolute",
    bottom: 2,
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#16A34A",
  },
  selectionBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    backgroundColor: "#E8F3EC",
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  selectionTextCol: {
    flex: 1,
  },
  selectionBannerText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#14532D",
  },
  windowRangeText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0D3B22",
    marginTop: 2,
  },
  istClockSub: {
    fontSize: 11,
    color: "#166534",
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPillAvailable: {
    backgroundColor: "#DCFCE7",
  },
  statusPillBusy: {
    backgroundColor: "#FEE2E2",
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  statusTextAvailable: {
    color: "#15803D",
  },
  statusTextBusy: {
    color: "#B91C1C",
  },
  pickerSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#E3ECE6",
    marginBottom: 14,
  },
  startEndRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  timeRangeBox: {
    flex: 1,
    backgroundColor: "#F8FAF9",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#DCE7E0",
  },
  timeRangeBoxActive: {
    backgroundColor: "#EAF6EE",
    borderColor: "#16A34A",
  },
  timeRangeLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#6B7280",
    letterSpacing: 0.4,
  },
  timeRangeValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
    marginTop: 2,
  },
  timeRangeValueActive: {
    color: "#0D3B22",
    fontWeight: "800",
  },
  rangeArrowWrap: {
    paddingHorizontal: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  timeModeBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF3F0",
  },
  timeModeTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  timeModeSub: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  manualToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#EAF6EE",
    borderWidth: 1,
    borderColor: "#86EFAC",
  },
  manualToggleBtnActive: {
    backgroundColor: "#4B5563",
    borderColor: "#374151",
  },
  manualToggleText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#15803D",
  },
  manualToggleTextActive: {
    color: "#FFFFFF",
  },
  slotWheelContainer: {
    borderRadius: 12,
  },
  slotWheelContainerGreyed: {
    backgroundColor: "#F3F4F6",
    opacity: 0.45,
    paddingHorizontal: 6,
  },
  wheelWrapper: {
    height: WHEEL_HEIGHT,
    position: "relative",
    justifyContent: "center",
  },
  wheelWrapperGreyedOut: {
    opacity: 0.55,
  },
  wheelHighlightBand: {
    position: "absolute",
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: "#F0FDF4",
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: "#BBF7D0",
    borderRadius: 10,
  },
  wheelHighlightBandDisabled: {
    backgroundColor: "#E5E7EB",
    borderColor: "#D1D5DB",
  },
  wheelItem: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  wheelItemText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#9CA3AF",
  },
  wheelItemTextSelected: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0D3B22",
  },
  wheelTextGreyed: {
    color: "#9CA3AF",
  },
  wheelSubText: {
    fontSize: 11,
    color: "#B0B7C3",
    marginTop: 1,
  },
  wheelSubTextSelected: {
    color: "#166534",
    fontWeight: "600",
  },
  wheelSubTextGreyed: {
    color: "#9CA3AF",
  },
  manualCard: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E3ECE6",
  },
  manualCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  manualCardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0D3B22",
  },
  manualBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  manualBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#15803D",
  },
  tripleWheelRow: {
    flexDirection: "row",
    gap: 10,
  },
  wheelCol: {
    flex: 1,
  },
  wheelColLabel: {
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
    color: "#15803D",
    marginBottom: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  statChip: {
    flex: 1,
    minWidth: 96,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#E3ECE6",
  },
  statChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  footer: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 24 : 16,
    borderTopWidth: 1,
    borderTopColor: "#E3ECE6",
  },
  proceedBtn: {
    borderRadius: 15,
    overflow: "hidden",
  },
  proceedGradient: {
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  proceedText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
});