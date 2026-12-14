import react from "react";
import { StyleSheet } from "react-native";


export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#EAF8F0",
  },

  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 22,
    paddingHorizontal: 12,
  },

  // Mobile-style narrow wallet layout
  mobileContainer: {
    width: "100%",
    maxWidth: 430,
    minHeight: 780,
    backgroundColor: "#F5FBF7",
    borderRadius: 27,
    overflow: "hidden",
    alignSelf: "center",
    ...({
      boxShadow: "0px 12px 35px rgba(0, 65, 35, 0.13)",
    } as any),
  },

  topBackground: {
    height: 205,
    paddingHorizontal: 19,
    paddingTop: 8,
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
    overflow: "hidden",
  },

  statusBar: {
    height: 31,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 7,
  },

  statusTime: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  statusSymbols: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  header: {
    height: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerButton: {
    width: 38,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    textAlign: "center",
    flex: 1,
  },

  contentPanel: {
    backgroundColor: "#F8FCF9",
    marginTop: -1,
    marginHorizontal: 0,
    paddingHorizontal: 17,
    paddingTop: 17,
    paddingBottom: 28,
    borderTopLeftRadius: 39,
    borderTopRightRadius: 39,
    minHeight: 620,
  },

  balanceCard: {
    minHeight: 158,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 22,
    flexDirection: "row",
    alignItems: "center",
    marginTop: -15,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E8F2EA",
    ...({
      boxShadow: "0px 5px 15px rgba(0, 80, 40, 0.08)",
    } as any),
  },

  balanceLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#19261F",
  },

  balanceAmount: {
    fontSize: 36,
    fontWeight: "900",
    color: "#063D23",
    marginTop: 9,
  },

  balanceSubtitle: {
    fontSize: 12,
    color: "#5E6E64",
    marginTop: 8,
  },

  walletIllustration: {
    width: 76,
    height: 76,
    borderRadius: 20,
    backgroundColor: "#DFF9E5",
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "-8deg" }],
  },

  quickActions: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    minHeight: 120,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 4,
    marginBottom: 19,
    borderWidth: 1,
    borderColor: "#EAF1EB",
  },

  actionItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  actionIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#E8F9EC",
    alignItems: "center",
    justifyContent: "center",
  },

  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#17251D",
    textAlign: "center",
    lineHeight: 17,
  },

  actionDivider: {
    height: 66,
    width: 1,
    backgroundColor: "#E8EEE9",
  },

  offerCard: {
    minHeight: 79,
    borderRadius: 18,
    backgroundColor: "#DDF9E3",
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 25,
  },

  offerTitle: {
    color: "#064B27",
    fontSize: 18,
    fontWeight: "900",
  },

  offerSubtitle: {
    color: "#345B40",
    fontSize: 11,
    marginTop: 4,
  },

  sectionTitle: {
    color: "#14251A",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 14,
  },

  quickAmountRow: {
    flexDirection: "row",
    gap: 7,
    marginBottom: 24,
  },

  quickAmount: {
    flex: 1,
    minHeight: 43,
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0EAE2",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
    ...({
      boxShadow: "0px 2px 5px rgba(0, 50, 20, 0.05)",
    } as any),
  },

  quickAmountSelected: {
    backgroundColor: "#DFF8E5",
    borderColor: "#A9E9B7",
  },

  quickAmountText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1D3024",
  },

  selectedAmountText: {
    color: "#087D3B",
  },

  walletButton: {
    marginTop: 20,
  },

  primaryButton: {
    height: 54,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 13,
    paddingHorizontal: 20,
  },

  primaryButtonText: {
    color: "#003E1E",
    fontSize: 17,
    fontWeight: "900",
  },

  pageSectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#15251B",
    marginBottom: 17,
  },

  amountInputBox: {
    height: 57,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#DCE7DF",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 17,
    marginBottom: 18,
  },

  rupee: {
    fontSize: 25,
    color: "#14251A",
    fontWeight: "700",
    marginRight: 13,
  },

  amountInput: {
    flex: 1,
    height: "100%",
    fontSize: 15,
    color: "#17251D",
    outlineStyle: "none" as any,
  },

  paymentList: {
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#DFE9E1",
    marginTop: 1,
  },

  paymentItem: {
    minHeight: 56,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E9EFEB",
  },

  paymentName: {
    color: "#19251E",
    fontSize: 14,
    fontWeight: "700",
  },

  paymentSubtitle: {
    color: "#829087",
    fontSize: 10,
    marginTop: 3,
  },

  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#BFCAC2",
    alignItems: "center",
    justifyContent: "center",
  },

  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 7,
    backgroundColor: "#16A34A",
  },

  addMoneyButton: {
    marginTop: 48,
  },

  securePayment: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 17,
  },

  secureText: {
    color: "#344E3D",
    fontSize: 12,
    fontWeight: "500",
  },

  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: -2,
    marginBottom: 20,
  },

  filterButton: {
    flex: 1,
    height: 44,
    borderRadius: 25,
    backgroundColor: "#F2F6F3",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E7EEE8",
  },

  filterButtonActive: {
    backgroundColor: "#24CE45",
    borderColor: "#24CE45",
  },

  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#28382D",
  },

  filterTextActive: {
    color: "#003C1B",
    fontWeight: "800",
  },

  transactionList: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },

  dateHeading: {
    color: "#17251D",
    fontSize: 14,
    fontWeight: "900",
    paddingTop: 14,
    paddingBottom: 9,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1EE",
  },

  transactionItem: {
    minHeight: 91,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E9EFEB",
    gap: 12,
  },

  transactionIcon: {
    width: 46,
    height: 46,
    borderRadius: 25,
    backgroundColor: "#E8F9EC",
    alignItems: "center",
    justifyContent: "center",
  },

  transactionInfo: {
    flex: 1,
  },

  transactionTitle: {
    color: "#17251D",
    fontSize: 14,
    fontWeight: "800",
  },

  transactionSubtitle: {
    color: "#65736A",
    fontSize: 12,
    marginTop: 4,
  },

  transactionTime: {
    color: "#65736A",
    fontSize: 11,
    marginTop: 5,
  },

  transactionAmount: {
    fontSize: 14,
    fontWeight: "800",
  },

  creditAmount: {
    color: "#078A37",
  },

  debitAmount: {
    color: "#B83E34",
  },

  emptyState: {
    alignItems: "center",
    padding: 35,
  },

  emptyText: {
    color: "#65736A",
    marginTop: 12,
    fontWeight: "600",
  },

  historySummaryLink: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 20,
  },

  historySummaryLinkText: {
    color: "#08753D",
    fontSize: 14,
    fontWeight: "800",
  },

  periodSelector: {
    height: 49,
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1EAE3",
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    ...({
      boxShadow: "0px 3px 9px rgba(0, 50, 20, 0.05)",
    } as any),
  },

  periodText: {
    flex: 1,
    color: "#17251D",
    fontSize: 13,
    fontWeight: "700",
  },

  periodOptions: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    marginTop: 5,
    borderWidth: 1,
    borderColor: "#E1EAE3",
    overflow: "hidden",
  },

  periodOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1EE",
  },

  periodOptionText: {
    color: "#17251D",
    fontSize: 13,
  },

  chartContainer: {
    height: 245,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },

  chartCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  chartAmount: {
    color: "#10291B",
    fontSize: 27,
    fontWeight: "900",
  },

  chartLabel: {
    color: "#17251D",
    fontSize: 13,
    marginTop: 4,
  },

  expenseRow: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  expenseLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  expenseRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  expenseLabel: {
    color: "#1B2B20",
    fontSize: 12,
    fontWeight: "600",
  },

  expenseAmount: {
    color: "#17251D",
    fontSize: 12,
    fontWeight: "800",
  },

  expensePercentage: {
    color: "#64736A",
    fontSize: 11,
  },

  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 20,
  },

  summaryCard: {
    width: "48%",
    flexGrow: 1,
    minHeight: 116,
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E8EFE9",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    ...({
      boxShadow: "0px 3px 9px rgba(0, 50, 20, 0.05)",
    } as any),
  },

  summaryCardAmount: {
    color: "#14251A",
    fontSize: 17,
    fontWeight: "900",
    marginTop: 8,
  },

  summaryCardLabel: {
    color: "#64736A",
    fontSize: 11,
    marginTop: 4,
  },
});


// import { StyleSheet } from "react-native";


// const GREEN = "#36F5A0";

// export const styles = StyleSheet.create({
//   page: {
//     flex: 1,
//     backgroundColor: "#00170F",
//   },

//   scroll: {
//     flex: 1,
//   },

//   container: {
//     paddingHorizontal: 16,
//     paddingTop: 18,
//     paddingBottom: 30,
//   },

//   topbar: {
//     minHeight: 54,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     borderBottomWidth: 1,
//     borderBottomColor: "rgba(54,255,158,0.2)",
//     marginBottom: 16,
//     paddingBottom: 12,
//   },

//   backButton: {
//     width: 42,
//     height: 42,
//     borderRadius: 13,
//     borderWidth: 1,
//     borderColor: GREEN,
//     backgroundColor: "#002419",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   backText: {
//     color: "#FFFFFF",
//     fontSize: 34,
//     lineHeight: 38,
//     marginTop: -4,
//   },

//   topbarTitle: {
//     color: "#FFFFFF",
//     fontSize: 24,
//     fontWeight: "800",
//   },

//   topbarSpace: {
//     width: 42,
//   },

//   glass: {
//     backgroundColor: "#06291C",
//     borderWidth: 1,
//     borderColor: "rgba(50,255,151,0.58)",
//     borderRadius: 20,
//     shadowColor: "#00FF84",
//     shadowOpacity: 0.12,
//     shadowRadius: 12,
//     elevation: 5,
//   },

//   intro: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 18,
//     gap: 16,
//     marginBottom: 16,
//   },

//   introIcon: {
//     width: 70,
//     height: 70,
//     borderRadius: 20,
//     borderWidth: 1,
//     borderColor: GREEN,
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "rgba(0,255,130,0.07)",
//   },

//   largeSymbol: {
//     color: GREEN,
//     fontSize: 39,
//     fontWeight: "900",
//   },

//   introCopy: {
//     flex: 1,
//   },

//   introTitle: {
//     color: "#FFFFFF",
//     fontSize: 25,
//     fontWeight: "800",
//     marginBottom: 5,
//   },

//   subText: {
//     color: "#D1E9DC",
//     fontSize: 13,
//     lineHeight: 19,
//   },

//   balanceCard: {
//     minHeight: 140,
//     padding: 22,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 16,
//   },

//   balanceContent: {
//     flex: 1,
//     borderRightWidth: 1,
//     borderRightColor: GREEN,
//     paddingRight: 12,
//   },

//   balanceLabel: {
//     color: "#FFFFFF",
//     fontSize: 16,
//     fontWeight: "700",
//     marginBottom: 10,
//   },

//   balanceValue: {
//     color: "#FFFFFF",
//     fontSize: 34,
//     fontWeight: "900",
//   },

//   balanceHint: {
//     color: "#A8CDB8",
//     fontSize: 10,
//     marginTop: 6,
//   },

//   balanceArt: {
//     color: GREEN,
//     fontSize: 70,
//     marginHorizontal: 15,
//   },

//   section: {
//     padding: 17,
//     marginBottom: 16,
//   },

//   sectionTitleRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 9,
//     marginBottom: 15,
//   },

//   sectionSymbol: {
//     color: GREEN,
//     fontSize: 24,
//     fontWeight: "900",
//     width: 26,
//   },

//   sectionTitle: {
//     color: "#FFFFFF",
//     fontSize: 19,
//     fontWeight: "800",
//     flexShrink: 1,
//   },

//   quickAmounts: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 9,
//     marginBottom: 15,
//   },

//   amountOption: {
//     width: "48%",
//     minHeight: 42,
//     borderRadius: 24,
//     borderWidth: 1,
//     borderColor: GREEN,
//     backgroundColor: "#002419",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingHorizontal: 5,
//   },

//   amountOptionSelected: {
//     backgroundColor: GREEN,
//   },

//   amountOptionText: {
//     color: "#FFFFFF",
//     fontSize: 14,
//     fontWeight: "700",
//   },

//   amountOptionTextSelected: {
//     color: "#002015",
//   },

//   amountInputWrap: {
//     minHeight: 54,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//     borderWidth: 1,
//     borderColor: GREEN,
//     borderRadius: 15,
//     paddingHorizontal: 15,
//     backgroundColor: "#002419",
//   },

//   rupeeSymbol: {
//     color: "#FFFFFF",
//     fontSize: 23,
//     fontWeight: "800",
//   },

//   amountInput: {
//     flex: 1,
//     color: "#FFFFFF",
//     fontSize: 16,
//     paddingVertical: 10,
//   },

//   addMoneyButton: {
//     minHeight: 50,
//     borderRadius: 28,
//     backgroundColor: "#36EFA0",
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: 10,
//   },

//   addMoneyButtonText: {
//     color: "#002416",
//     fontSize: 16,
//     fontWeight: "800",
//   },

//   message: {
//     color: "#51FFAD",
//     fontSize: 13,
//     marginTop: 12,
//   },

//   helperText: {
//     color: "#9FC2AE",
//     fontSize: 11,
//     marginTop: 8,
//   },

//   paymentOptions: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 9,
//     marginTop: 12,
//   },

//   paymentOption: {
//     width: "48%",
//     minHeight: 58,
//     paddingHorizontal: 8,
//     borderWidth: 1,
//     borderColor: "rgba(62,224,139,0.7)",
//     borderRadius: 14,
//     backgroundColor: "#002116",
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 7,
//   },

//   paymentOptionSelected: {
//     borderWidth: 2,
//     borderColor: GREEN,
//     backgroundColor: "#06452D",
//   },

//   paymentOptionText: {
//     color: "#FFFFFF",
//     fontSize: 13,
//   },

//   paymentOptionTextSelected: {
//     color: GREEN,
//     fontWeight: "800",
//   },

//   checkMark: {
//     color: GREEN,
//     fontWeight: "900",
//   },

//   offerBanner: {
//     minHeight: 100,
//     padding: 17,
//     marginBottom: 16,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 13,
//   },

//   offerIcon: {
//     color: GREEN,
//     fontSize: 35,
//   },

//   offerCopy: {
//     flex: 1,
//   },

//   offerTitle: {
//     color: "#FFFFFF",
//     fontSize: 23,
//     fontWeight: "900",
//     marginBottom: 4,
//   },

//   offerDescription: {
//     color: "#E0F0E5",
//     fontSize: 12,
//   },

//   offerDecoration: {
//     color: "rgba(44,255,151,0.65)",
//     fontSize: 45,
//   },

//   filterRow: {
//     gap: 7,
//     paddingBottom: 14,
//   },

//   filterChip: {
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 20,
//     borderWidth: 1,
//     borderColor: "#36D98C",
//     backgroundColor: "#002116",
//   },

//   filterChipSelected: {
//     backgroundColor: GREEN,
//   },

//   filterChipText: {
//     color: "#FFFFFF",
//     fontSize: 11,
//   },

//   filterChipTextSelected: {
//     color: "#002015",
//     fontWeight: "800",
//   },

//   transactionItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     paddingVertical: 13,
//     borderTopWidth: 1,
//     borderTopColor: "rgba(48,232,137,0.22)",
//   },

//   transactionIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 22,
//     borderWidth: 1,
//     borderColor: GREEN,
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   transactionIconText: {
//     color: GREEN,
//     fontSize: 19,
//     fontWeight: "800",
//   },

//   transactionInfo: {
//     flex: 1,
//     minWidth: 0,
//   },

//   transactionTitle: {
//     color: "#FFFFFF",
//     fontSize: 13,
//     fontWeight: "800",
//     marginBottom: 3,
//   },

//   transactionDescription: {
//     color: "#BFD5C6",
//     fontSize: 10,
//     marginBottom: 4,
//   },

//   transactionDate: {
//     color: "#D5E6DB",
//     fontSize: 9,
//   },

//   transactionRight: {
//     alignItems: "flex-end",
//     gap: 7,
//   },

//   transactionAmount: {
//     fontSize: 13,
//     fontWeight: "900",
//   },

//   credit: {
//     color: "#31F39A",
//   },

//   debit: {
//     color: "#FF7777",
//   },

//   status: {
//     color: "#72FFC0",
//     backgroundColor: "rgba(0,160,85,0.2)",
//     borderWidth: 1,
//     borderColor: "rgba(44,239,146,0.45)",
//     borderRadius: 18,
//     paddingHorizontal: 8,
//     paddingVertical: 5,
//     fontSize: 9,
//   },

//   emptyText: {
//     color: "#C0D9C9",
//     textAlign: "center",
//     paddingVertical: 22,
//     fontSize: 13,
//   },

//   summaryGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 10,
//   },

//   summaryItem: {
//     width: "48%",
//     minHeight: 75,
//     padding: 11,
//     borderRadius: 12,
//     backgroundColor: "rgba(0,25,15,0.65)",
//     borderWidth: 1,
//     borderColor: "rgba(62,224,139,0.28)",
//   },

//   summaryLabel: {
//     color: "#C5DCCB",
//     fontSize: 10,
//     marginBottom: 8,
//   },

//   summaryValue: {
//     color: "#FFFFFF",
//     fontSize: 17,
//     fontWeight: "900",
//   },

//   footer: {
//     color: "#7FAE91",
//     fontSize: 10,
//     textAlign: "center",
//     paddingVertical: 12,
//   },
// });