import React, { useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  PanResponder,
} from "react-native";
import { useRouter } from "expo-router";

const DEV_ROUTES = [
  { label: "User Home", route: "/Users" },
  { label: "Welcome", route: "/welcome" },
  { label: "Welcome", route: "/account-type" },
  {label: "DRegister", route:"/Driver/d_registration"},
  { label: "DLogin", route: "/Driver/d_login" },
  { label: "Dhome", route: "/Driver/(tabs)/index" },
  { label: "trips", route: "/Driver/(tabs)/trips" },
  { label: "Supplier", route: "/Supplier" },


  
];

export default function DevNavBypass() {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      // Only claim the gesture if the finger moves > 5px (allows child Pressables to register taps)
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: () => {
        pan.flattenOffset();
      },
    })
  ).current;

  const navigateTo = (route: string) => {
    setExpanded(false);
    router.push(route as any);
  };

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.floatingWrapper,
        { transform: [{ translateX: pan.x }, { translateY: pan.y }] },
      ]}
    >
      {!expanded ? (
        /* Small Movable Pill */
        <Pressable
          style={styles.devButton}
          onPress={() => setExpanded(true)}
        >
          <Text style={styles.devButtonText}>H</Text>
        </Pressable>
      ) : (
        /* Compact Movable Navigation Box */
        <View style={styles.compactBox}>
          <View style={styles.header}>
            <Text style={styles.title}>⠿ Dev Nav</Text>
            <Pressable
              onPress={() => setExpanded(false)}
              hitSlop={8}
              style={styles.closeBtn}
            >
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          {DEV_ROUTES.map((item) => (
            <Pressable
              key={item.route}
              style={styles.routeButton}
              onPress={() => navigateTo(item.route)}
            >
              <Text style={styles.routeText}>{item.label}</Text>
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          ))}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  floatingWrapper: {
    position: "absolute",
    right: 16,
    bottom: 105,
    zIndex: 9999,
    elevation: 10,
  },

  devButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#39EF75",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#39EF75",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
  },

  devButtonText: {
    color: "#031D15",
    fontSize: 14,
    fontWeight: "900",
  },

  compactBox: {
    width: 175,
    backgroundColor: "rgba(7, 27, 23, 0.95)",
    borderRadius: 14,
    padding: 10,
    borderWidth: 1.5,
    borderColor: "#39EF75",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 6,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#286D4C",
  },

  title: {
    color: "#39EF75",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.4,
  },

  closeBtn: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },

  closeText: {
    color: "#E8F0EB",
    fontSize: 13,
    fontWeight: "700",
  },

  routeButton: {
    backgroundColor: "#102D24",
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginBottom: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#286D4C",
  },

  routeText: {
    color: "#E8F0EB",
    fontSize: 12,
    fontWeight: "600",
  },

  arrow: {
    color: "#39EF75",
    fontSize: 15,
    fontWeight: "700",
  },
});