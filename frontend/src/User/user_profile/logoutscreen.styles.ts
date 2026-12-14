
import { StyleSheet } from "react-native";

const GREEN = "#00FF88";
const WHITE = "#FFFFFF";
const SECONDARY = "#A5B5AC";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0F0D",
  },
  background: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "rgba(0,255,136,0.08)",
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: WHITE,
    fontSize: 20,
    fontWeight: "700",
  },
  headerSpacer: {
    width: 44,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  card: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.45)",
    backgroundColor: "rgba(18,28,24,0.8)",
    padding: 25,
    alignItems: "center",
    overflow: "hidden",
  },
  iconCircle: {
    width: 115,
    height: 115,
    borderRadius: 60,
    borderWidth: 1.5,
    borderColor: "rgba(0,255,136,0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  title: {
    color: WHITE,
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 14,
  },
  description: {
    color: SECONDARY,
    fontSize: 14,
    lineHeight: 23,
    textAlign: "center",
    marginBottom: 25,
  },
  infoBox: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 15,
    backgroundColor: "rgba(0,255,136,0.07)",
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.2)",
    marginBottom: 28,
  },
  infoText: {
    color: "#C5D5CC",
    fontSize: 12,
    flex: 1,
  },
  logoutButton: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 14,
  },
  buttonGradient: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  logoutButtonText: {
    color: "#052719",
    fontSize: 16,
    fontWeight: "800",
  },
  cancelButton: {
    width: "100%",
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,255,136,0.35)",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,255,136,0.05)",
  },
  cancelButtonText: {
    color: GREEN,
    fontSize: 15,
    fontWeight: "700",
  },
  footer: {
    color: "#60766A",
    fontSize: 10,
    letterSpacing: 2,
    textAlign: "center",
    paddingBottom: 15,
  },
});
