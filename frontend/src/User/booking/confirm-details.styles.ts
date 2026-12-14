
import { StyleSheet } from "react-native";

const C = {
  bg: "#071B17",
  card: "#0B2B20",
  light: "#103B2A",
  green: "#39EF75",
  greenDark: "#12C85B",
  text: "#E8F0EB",
  muted: "#A5B5AC",
  border: "#286D4C",
  dark: "#052719",
};

export const styles = StyleSheet.create({
  // MAIN SCREEN
  screen: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // HEADER
  top: {
    height: 62,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(57,239,117,0.35)",
    backgroundColor: "rgba(7,27,23,0.95)",
  },

  back: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(16,59,42,0.85)",
    borderWidth: 1.2,
    borderColor: "rgba(57,239,117,0.8)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: C.green,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 7,
  },

  title: {
    color: C.text,
    fontSize: 17,
    fontWeight: "900",
  },

  // SCROLL CONTENT
  content: {
    padding: 17,
    paddingBottom: 30,
  },

  // GLASSMORPHIC CARDS
  glass: {
    borderRadius: 21,
    overflow: "hidden",
    borderWidth: 1.3,
    borderColor: "rgba(57,239,117,0.72)",
    backgroundColor: "rgba(11,43,32,0.55)",
    marginBottom: 17,

    shadowColor: C.green,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.38,
    shadowRadius: 17,
    elevation: 8,
  },

  inner: {
    padding: 16,
    backgroundColor: "rgba(16,59,42,0.14)",
  },

  // STATION DETAILS
  station: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  thumb: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: "rgba(57,239,117,0.14)",
    borderWidth: 1.3,
    borderColor: "rgba(57,239,117,0.7)",
    alignItems: "center",
    justifyContent: "center",

    shadowColor: C.green,
    shadowOpacity: 0.4,
    shadowRadius: 13,
    elevation: 6,
  },

  stationName: {
    color: C.text,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 5,
  },

  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },

  // BOOKING DETAIL ROWS
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },

  label: {
    color: C.muted,
    fontSize: 12,
    flexShrink: 1,
  },

  value: {
    color: C.text,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "right",
    flexShrink: 1,
  },

  // DIVIDER
  line: {
    height: 1,
    backgroundColor: "rgba(57,239,117,0.4)",
    marginVertical: 9,
  },

  // ESTIMATED TOTAL CARD
  total: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },

  totalAmount: {
    color: C.green,
    fontSize: 23,
    fontWeight: "900",
    textShadowColor: "rgba(57,239,117,0.65)",
    textShadowRadius: 13,
  },

  // BOOKING NOTE
  note: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 2,
    marginBottom: 12,
  },

  // BOTTOM BUTTON AREA
  bottom: {
    paddingHorizontal: 17,
    paddingTop: 13,
    paddingBottom: 16,
    backgroundColor: "rgba(7,27,23,0.97)",
    borderTopWidth: 1,
    borderTopColor: "rgba(57,239,117,0.4)",
  },

  primary: {
    minHeight: 56,
    borderRadius: 17,
    backgroundColor: C.green,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,

    shadowColor: C.green,
    shadowOpacity: 0.7,
    shadowRadius: 19,
    elevation: 11,
  },

  primaryText: {
    color: C.dark,
    fontSize: 15,
    fontWeight: "900",
  },
});
