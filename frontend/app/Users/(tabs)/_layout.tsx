
import React from "react";
import { Tabs } from "expo-router";
import { View, StyleSheet } from "react-native";

import {
  House,
  CalendarDays,
  ClipboardList,
  MapPinned,
  ShoppingBag,
} from "lucide-react-native";

const GREEN = "#39EF75";
const WHITE = "#E8F0EB";

function TabIcon({
  Icon,
  focused,
}: {
  Icon: any;
  focused: boolean;
}) {
  return (
    <View style={focused ? styles.activeIcon : styles.icon}>
      <Icon
        size={23}
        color={focused ? GREEN : WHITE}
        strokeWidth={focused ? 2.5 : 1.8}
      />
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: GREEN,
        tabBarInactiveTintColor: WHITE,
        tabBarStyle: styles.footer,
        tabBarLabelStyle: styles.label,
        tabBarItemStyle: styles.item,
      }}
    >
      {/* 1. HOME */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={House} focused={focused} />
          ),
        }}
      />

      {/* 2. BOOK SLOT */}
      <Tabs.Screen
        name="book-slot"
        options={{
          title: "Book Slot",
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={CalendarDays} focused={focused} />
          ),
        }}
      />

      {/* 3. MY BOOKINGS */}
      <Tabs.Screen
        name="my-bookings"
        options={{
          title: "My Bookings",
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={ClipboardList} focused={focused} />
          ),
        }}
      />

      {/* 4. TRIPS - EXISTING PAGE */}
      <Tabs.Screen
        name="trips"
        options={{
          title: "Trips",
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={MapPinned} focused={focused} />
          ),
        }}
      />

      {/* 5. SHOP */}
      <Tabs.Screen
        name="shop"
        options={{
          title: "Shop",
          tabBarIcon: ({ focused }) => (
            <TabIcon Icon={ShoppingBag} focused={focused} />
          ),
        }}
      />

      {/* HIDDEN SCREENS */}
      <Tabs.Screen
        name="wallet"
        options={{ href: null }}
      />

      <Tabs.Screen
        name="driver"
        options={{ href: null }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  footer: {
    height: 76,
    backgroundColor: "#071B17",
    borderTopWidth: 1,
    borderTopColor: "#286D4C",
    paddingTop: 5,
    paddingBottom: 5,
    elevation: 0,
  },

  item: {
    flex: 1,
  },

  label: {
    fontSize: 10,
    fontWeight: "700",
  },

  icon: {
    width: 43,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },

  activeIcon: {
    width: 43,
    height: 34,
    borderRadius: 22,
    backgroundColor: "#12452D",
    borderWidth: 1,
    borderColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: GREEN,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.75,
    shadowRadius: 10,
    elevation: 8,
  },
});
