import {StyleSheet} from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#031D15",
  },

  container: {
    flex: 1,
    backgroundColor: "#031D15",
  },

  scrollContent: {
  paddingBottom: 115,
},

  heroContainer: {
    height: 285,
    position: "relative",
    backgroundColor: "#09271C",
  },

  heroImage: {
    width: "100%",
    height: "100%",
  },

  heroControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  glowingSquareButton: {
    width: 44,
    height: 44,
    borderRadius: 14, // Gives it that soft rounded-square look
    backgroundColor: '#113822',
    borderWidth: 1.5,
    borderColor: '#00FF66',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00FF66',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4, // Clean mid-glow for Android
  },
  heroBadge: {
    backgroundColor: '#162b20',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#224d37',
  },
  heroBadgeText: {
    color: '#00FF66',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  productInfo: {
    padding: 17,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(60,245,140,0.15)",
  },

  productTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },

  productName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  productSubtitle: {
    fontSize: 12,
    color: "#A6C1B2",
    marginTop: 6,
  },

  priceSection: {
    alignItems: "flex-end",
  },

  price: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#40F58C",
  },

  originalPrice: {
    color: "#A6B5AB",
    fontSize: 11,
    textDecorationLine: "line-through",
    marginTop: 5,
  },

  deliveryRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },

  availabilityBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 6,
  },

  stockDot: {
    width: 7,
    height: 7,
    borderRadius: 10,
  },

  availabilityText: {
    color: "#D7F5E2",
    fontSize: 11,
  },

  deliveryText: {
    color: "#B5C8BD",
    fontSize: 10,
  },

  section: {
    paddingHorizontal: 17,
    marginTop: 22,
  },

  sectionHeadingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 12,
  },

  viewAll: {
    color: "#40F58C",
    fontSize: 11,
  },

  offerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 13,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(53,239,133,0.4)",
    backgroundColor: "rgba(16,75,48,0.4)",
  },

  offerIcon: {
    fontSize: 29,
    marginRight: 14,
  },

  offerContent: {
    flex: 1,
  },

  offerTitle: {
    color: "#42F58B",
    fontSize: 13,
    fontWeight: "bold",
  },

  offerDescription: {
    color: "#D0E5D8",
    fontSize: 11,
    marginTop: 4,
    lineHeight: 17,
  },

  colorOptions: {
    flexDirection: "row",
    gap: 15,
    alignItems: "center",
    paddingVertical: 8,
  },

  colorOuter: {
    width: 34,
    height: 34,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  selectedColor: {
    borderWidth: 2,
    borderColor: "#43F58B",
  },

  colorCircle: {
    width: 23,
    height: 23,
    borderRadius: 15,
  },

  selectedColorText: {
    color: "#B5C8BD",
    fontSize: 11,
    marginTop: 5,
  },

  specificationCard: {
  backgroundColor: "#062B1C",
  borderWidth: 1.5,
  borderColor: "#39EF86",
  borderRadius: 22,
  padding: 20,
  shadowColor: "#00FF66",
  shadowOpacity: 0.45,
  shadowRadius: 13,
  elevation: 10,
},

  specHeader: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
},

specArrow: {
  color: "#39EF86",
  fontSize: 27,
  fontWeight: "bold",
},

  specificationTitle: {
  color: "#FFFFFF",
  fontSize: 18,
  fontWeight: "bold",
},

  specificationSubtitle: {
    color: "#C1D6CA",
    fontSize: 10,
  },

  specGrid: {
  flexDirection: "column",
  gap: 17,
  marginTop: 20,
},

  specItem: {
  width: "100%",
  flexDirection: "row",
  alignItems: "center",
  gap: 12,
},

  specIcon: {
  color: "#40F58C",
  fontSize: 19,
  width: 25,
  textAlign: "center",
},

  specText: {
  color: "#E0EEE5",
  fontSize: 13,
  lineHeight: 21,
  flex: 1,
},

specDivider: {
  height: 1,
  backgroundColor: "rgba(60,245,140,0.4)",
  marginTop: 16,
},

  specFooter: {
    borderTopWidth: 1,
    borderTopColor: "rgba(60,245,140,0.2)",
    paddingTop: 10,
    marginTop: 15,
  },

  benefitsCard: {
    flexDirection: "row",
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(55,235,130,0.35)",
    overflow: "hidden",
    backgroundColor: "rgba(13,65,43,0.45)",
  },

  benefitItem: {
    flex: 1,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "rgba(255,255,255,0.12)",
  },

  benefitIcon: {
    fontSize: 21,
    color: "#42F58B",
    marginBottom: 8,
  },

  benefitTitle: {
    fontSize: 10,
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  benefitSubtitle: {
    fontSize: 9,
    color: "#AFC5B6",
    marginTop: 3,
  },

  highlightCard: {
    width: 190,
    marginRight: 12,
    borderRadius: 13,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(55,235,130,0.4)",
    backgroundColor: "rgba(13,65,43,0.45)",
  },

  highlightImage: {
    height: 95,
    backgroundColor: "#10412D",
    justifyContent: "center",
    alignItems: "center",
  },

  highlightIcon: {
    color: "#40F58C",
    fontSize: 42,
  },

  highlightContent: {
    padding: 10,
  },

  highlightTitle: {
    color: "#42F58B",
    fontWeight: "bold",
    fontSize: 12,
  },

  highlightSubtitle: {
    color: "#C0D4C8",
    fontSize: 10,
    marginTop: 5,
    lineHeight: 15,
  },

  brochureCard: {
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(55,235,130,0.4)",
    backgroundColor: "rgba(13,65,43,0.45)",
  },

  brochurePreview: {
    height: 195,
    backgroundColor: "#061A13",
    padding: 18,
    justifyContent: "space-between",
  },

  brochureLogo: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  brochureDiagram: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 45,
  },

  chargerShape: {
    width: 65,
    height: 105,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#8C9D92",
    justifyContent: "center",
    alignItems: "center",
  },

  chargerBolt: {
    fontSize: 37,
    color: "#42F58B",
  },

  chargerShapeSmall: {
    width: 85,
    height: 45,
    borderWidth: 1,
    borderColor: "#8C9D92",
  },

  brochureCaption: {
    color: "#40F58C",
    fontSize: 11,
    textAlign: "center",
  },

  brochureFooter: {
    padding: 14,
  },

  brochureTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  brochureSubtitle: {
    color: "#AFC5B6",
    fontSize: 10,
    marginTop: 5,
  },

  boxCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(55,235,130,0.35)",
    backgroundColor: "rgba(13,65,43,0.4)",
    overflow: "hidden",
  },

  boxItem: {
    color: "#C5D9CD",
    fontSize: 11,
    lineHeight: 22,
  },

  faqCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(55,235,130,0.35)",
    backgroundColor: "rgba(13,65,43,0.4)",
    overflow: "hidden",
  },

  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.12)",
    paddingVertical: 14,
  },

  faqQuestionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  faqQuestion: {
    color: "#FFFFFF",
    fontSize: 11,
    flex: 1,
    paddingRight: 10,
  },

  faqArrow: {
    color: "#42F58B",
    fontSize: 20,
  },

  faqAnswer: {
    color: "#B6CCBE",
    fontSize: 11,
    lineHeight: 19,
    marginTop: 10,
  },

  viewMore: {
    color: "#42F58B",
    fontSize: 12,
    fontWeight: "bold",
    textDecorationLine: "underline",
    marginTop: 15,
  },

  rewardsButton: {
    position: "absolute",
    right: 16,
    bottom: 18,
    borderRadius: 25,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#40F58C",
  },

  rewardsBlur: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    backgroundColor: "rgba(5,35,23,0.7)",
  },

  rewardsText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
  },

  imageSection: {
  width: "100%",
  height: 300,
  position: "relative",
  backgroundColor: "#06291D",
  justifyContent: "center",
  alignItems: "center",
},

productImage: {
  width: "100%",
  height: "100%",
},

imageActionButton: {
  position: "absolute",
  top: 16,
  width: 46,
  height: 46,
  borderRadius: 15,
  backgroundColor: "#082B1E",
  borderWidth: 1,
  borderColor: "#20B968",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 10,
  elevation: 6,
},

backButton: {
  left: 15,
},

shareButton: {
  right: 15,
},


  purchaseBar: {
  position: "absolute",
  bottom: 28,
  left: 14,
  right: 14,
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
  padding: 7,
  borderRadius: 40,
  backgroundColor: "#062B1C",
  borderWidth: 1.5,
  borderColor: "#39EF86",
  shadowColor: "#00FF66",
  shadowOpacity: 0.5,
  shadowRadius: 12,
  elevation: 12,
},

addToCartButton: {
  flex: 1,
  height: 52,
  borderRadius: 30,
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "#0D6B3C",
  borderWidth: 1,
  borderColor: "#39EF86",
},

buyNowButton: {
  flex: 1,
  height: 52,
  borderRadius: 30,
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "#39EF86",
},

cartButtonText: {
  color: "#FFFFFF",
  fontSize: 14,
  fontWeight: "bold",
},

buyNowText: {
  color: "#031D15",
  fontSize: 15,
  fontWeight: "bold",
},
});
