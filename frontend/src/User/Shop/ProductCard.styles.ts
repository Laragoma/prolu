import { StyleSheet } from "react-native";

export const GLOW_LEVEL: "light" | "medium" | "strong" = "medium";

export const glowSettings = {
  light: {
    borderColor: "rgba(32, 185, 104, 0.35)",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },

  medium: {
    borderColor: "#20B968",
    shadowOpacity: 0.20,
    shadowRadius: 8,
    elevation: 5,
  },

  strong: {
    borderColor: "#39EF75",
    shadowOpacity: 0.38,
    shadowRadius: 14,
    elevation: 8,
  },
}[GLOW_LEVEL];


export const styles = StyleSheet.create({
  card: {
  width: "48%",
  backgroundColor: "#0A3526",
  borderRadius: 18,
  borderWidth: 1,
  ...glowSettings,
  overflow: "hidden",
  marginBottom: 14,
  shadowColor: "#39EF75",
  shadowOffset: {
    width: 0,
    height: 2,
  },
},

  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },

 imageContainer: {
  height: 135,
  backgroundColor: "#10432F",
  justifyContent: "center",
  alignItems: "center",
  position: "relative",
},

  productImage: {
    width: "100%",
    height: "100%", // Ensures the charger image fits nicely inside the green box block
  },

  imageIcon: {
    fontSize: 52,
    color: "#39F58A",
  },

  imageLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 3,
  },

  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.62)",
    justifyContent: "center",
    alignItems: "center",
    padding: 5,
  },

  stockText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "bold",
    textAlign: "center",
  },

  details: {
    padding: 11,
    gap: 8,
  },

  // Split header row containing Left Info & Right Price
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  leftInfo: {
    flex: 1,
  },

  productName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  power: {
    fontSize: 12,
    color: "#A9C0B3",
    marginTop: 1,
  },

  // Price aligned to the right side
  priceContainer: {
    alignItems: "flex-end",
  },

  price: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#40F58C",
  },

  originalPrice: {
    fontSize: 10,
    color: "#9AAFA3",
    textDecorationLine: "line-through",
    marginTop: 1,
  },

  stockContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },

  stockDot: {
    width: 7,
    height: 7,
    borderRadius: 10,
  },

  stockTextSmall: {
    fontSize: 11,
    color: "#D1E3D8",
  },

  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },

  blackCircle: {
    width: 13,
    height: 13,
    borderRadius: 10,
    backgroundColor: "#111111",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  colorText: {
    fontSize: 11,
    color: "#B8C9BF",
  },
  
});


