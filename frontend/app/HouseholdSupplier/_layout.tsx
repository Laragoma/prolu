import React from "react";
import { Stack } from "expo-router";

export default function HouseholdSupplierLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: {
          backgroundColor: "#071B17",
        },
        gestureEnabled: true,
      }}
    >
      {/* Household Supplier Dashboard */}
      <Stack.Screen
        name="index"
        options={{
          title: "Household Dashboard",
        }}
      />

      {/* Household Supplier Bookings */}
      <Stack.Screen
        name="bookings"
        options={{
          title: "Bookings",
        }}
      />

      {/* Household Supplier Earnings */}
      <Stack.Screen
        name="earnings"
        options={{
          title: "Earnings",
        }}
      />

      {/* Household Supplier Analytics */}
      <Stack.Screen
        name="analytics"
        options={{
          title: "Analytics",
        }}
      />

      {/* Household Supplier Profile */}
      <Stack.Screen
        name="profile"
        options={{
          title: "Profile",
        }}
      />
    </Stack>
  );
}