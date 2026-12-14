
import { StyleSheet, Dimensions } from "react-native";

const screenWidth = Dimensions.get("window").width;

export const colors = {
  bgDeep: "#031610",
  bgMid: "#052418",
  bgCard: "rgba(34, 214, 111, 0.07)",
  bgCardStrong: "rgba(34, 214, 111, 0.15)",
  border: "rgba(46, 230, 122, 0.55)",
  borderSoft: "rgba(46, 230, 122, 0.28)",
  green: "#2ee67a",
  greenDarkText: "#04241a",
  text: "#ffffff",
  textMuted: "#a9c7b8",
  debit: "#ff6b6b",
  inputBackground: "#e9eeeb",
  inputText: "#0b1f17",
};

export const styles = StyleSheet.create({
  walletPage: {
    width: "100%",
    maxWidth: 380,
    alignSelf: "center",
    minHeight: "100%",
    paddingHorizontal: 13,
    paddingTop: 16,
    paddingBottom: 28,
    backgroundColor: colors.bgDeep,
  },

  toast: {
    position: "absolute",
    top: 16,
    alignSelf: "center",
    zIndex: 50,
    maxWidth: "90%",
    paddingVertical: 11,
    paddingHorizontal: 16,
    backgroundColor: colors.green,
    borderRadius: 999,
    elevation: 8,
  },

  toastText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.greenDarkText,
  },

  walletHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 9,
    padding: 12,
    marginBottom: 11,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: "#06251a",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },

  headerSubtitle: {
    marginTop: 4,
    fontSize: 11,
    color: colors.textMuted,
  },

  walletIcon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 50,
    backgroundColor: colors.bgCardStrong,
  },

  walletIconText: {
    fontSize: 19,
    color: colors.green,
  },

  walletPills: {
    flexDirection: "row",
    gap: 7,
    marginBottom: 11,
  },

  pill: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.borderSoft,
    borderRadius: 999,
    backgroundColor: "#06251a",
  },

  pillText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.text,
  },

  pillActive: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },

  pillActiveText: {
    color: colors.greenDarkText,
  },

  walletBalance: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    padding: 15,
    marginBottom: 11,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: "#07301f",
    elevation: 5,
  },

  balanceContent: {
    flex: 1,
  },

  balanceTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingVertical: 5,
    paddingHorizontal: 9,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: "#06251a",
  },

  balanceDot: {
    width: 7,
    height: 7,
    borderRadius: 50,
    backgroundColor: colors.green,
  },

  balanceTagText: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.text,
  },

  balanceLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },

  balanceAmount: {
    marginVertical: 5,
    fontSize: 29,
    fontWeight: "800",
    color: colors.green,
  },

  balanceNote: {
    fontSize: 10,
    color: colors.textMuted,
  },

  balanceSymbol: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 50,
    backgroundColor: colors.bgCardStrong,
  },

  balanceSymbolText: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.green,
  },

  commonCard: {
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 11,
    borderWidth: 1.5,
    borderColor: colors.borderSoft,
    borderRadius: 18,
    backgroundColor: colors.bgCard,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },

  sectionSubtitle: {
    marginTop: 4,
    fontSize: 11,
    color: colors.textMuted,
  },

  quickAmounts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 11,
  },

  chip: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: colors.bgCard,
  },

  chipText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.green,
  },

  chipActive: {
    backgroundColor: colors.green,
  },

  chipActiveText: {
    color: colors.greenDarkText,
  },

  addMoneyControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 11,
  },

  amountInput: {
    flex: 1,
    minWidth: 0,
    padding: 10,
    fontSize: 12,
    color: colors.inputText,
    borderRadius: 10,
    backgroundColor: colors.inputBackground,
  },

  addMoneyButton: {
    paddingVertical: 11,
    paddingHorizontal: 11,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: colors.green,
  },

  addMoneyButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.greenDarkText,
  },

  walletOffer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    marginBottom: 11,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: "#07301f",
  },

  offerIcon: {
    paddingRight: 9,
    fontSize: 24,
    borderRightWidth: 1,
    borderRightColor: colors.borderSoft,
  },

  offerText: {
    flex: 1,
    minWidth: 0,
  },

  offerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.green,
  },

  offerSubtitle: {
    marginTop: 2,
    fontSize: 10,
    color: colors.textMuted,
  },

  offerArrow: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 50,
    backgroundColor: colors.green,
  },

  offerArrowText: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.greenDarkText,
  },

  walletStats: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 11,
  },

  walletStatCard: {
    flex: 1,
    minWidth: 0,
    flexDirection: "column",
    alignItems: "center",
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.bgCard,
  },

  statIcon: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.green,
  },

  statLabel: {
    fontSize: 9,
    textAlign: "center",
    color: colors.textMuted,
  },

  statValue: {
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
    color: colors.text,
  },

  transactionHeading: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 7,
    marginBottom: 10,
  },

  transactionList: {
    flexDirection: "column",
    gap: 7,
  },

  emptyState: {
    paddingVertical: 14,
    fontSize: 12,
    textAlign: "center",
    color: colors.textMuted,
  },

  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 7,
    padding: 9,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 14,
    backgroundColor: "#06251a",
  },

  transactionInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    minWidth: 0,
  },

  transactionIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 9,
    backgroundColor: colors.bgCardStrong,
  },

  transactionIconText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.green,
  },

  transactionTitle: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.text,
  },

  transactionDate: {
    marginTop: 2,
    fontSize: 9,
    color: colors.textMuted,
  },

  transactionAmount: {
    flexShrink: 0,
    alignItems: "flex-end",
  },

  transactionAmountText: {
    fontSize: 12,
    fontWeight: "700",
  },

  credit: {
    color: colors.green,
  },

  debit: {
    color: colors.debit,
  },

  transactionType: {
    marginTop: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    fontSize: 9,
    color: colors.green,
    borderRadius: 999,
    backgroundColor: colors.bgCardStrong,
  },

  paymentOptions: {
    flexDirection: "row",
    gap: 6,
    marginTop: 11,
  },

  paymentOption: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: colors.borderSoft,
    borderRadius: 11,
    backgroundColor: "#06251a",
  },

  paymentIcon: {
    fontSize: 19,
    color: colors.green,
  },

  paymentLabel: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
    color: colors.text,
  },

  paymentNote: {
    marginTop: 10,
    fontSize: 10,
    lineHeight: 16,
    color: colors.textMuted,
  },

  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingBottom: 20,
  },
});

export default styles;
