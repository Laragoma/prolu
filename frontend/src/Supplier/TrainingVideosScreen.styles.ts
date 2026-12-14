import { StyleSheet } from "react-native";

export const COLORS = {
  primary: "#55B96B",
  primaryDark: "#3F9853",
  lightGreen: "#8BD49A",
  softGreen: "#EAF7EC",
  background: "#F6FBF6",
  white: "#FFFFFF",
  text: "#26352A",
  secondary: "#718174",
  border: "#D8E9DB",
  darkEmerald: "#06281E",
};

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.softGreen,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSpacer: {
    width: 38,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },

  bannerCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
  },

  bannerBadge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },

  bannerBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.primaryDark,
  },

  bannerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
  },

  bannerSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 6,
    lineHeight: 18,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 11,
  },

  videoCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  videoCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.softGreen,
  },

  thumbnailBox: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: COLORS.darkEmerald,
    alignItems: "center",
    justifyContent: "center",
  },

  videoInfo: {
    flex: 1,
  },

  categoryTag: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.primaryDark,
    textTransform: "uppercase",
  },

  videoTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 3,
  },

  videoMeta: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  detailCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 18,
    padding: 18,
    marginTop: 10,
  },

  detailHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  detailCategory: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.primaryDark,
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  detailDuration: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.secondary,
  },

  detailTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 8,
  },

  detailDescription: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: 14,
  },

  topicsBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },

  topicsHeading: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 8,
  },

  topicItem: {
    fontSize: 12,
    color: COLORS.secondary,
    lineHeight: 19,
    marginBottom: 3,
  },

  watchButton: {
    backgroundColor: COLORS.primaryDark,
    height: 46,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  watchButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
});