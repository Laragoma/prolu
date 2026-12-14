import React from "react";
import WalletScreen from "../../src/User/screens/WalletScreen";

export default function WalletPreview() {
  return <WalletScreen/>;
}



// import React from "react";
// import { Tabs } from "expo-router";
// import { View, StyleSheet } from "react-native";

// import {
//   House,
//   Wallet,
//   ShoppingBag,
//   CalendarDays,
//   MapPinned,
//   UserRound,
// } from "lucide-react-native";

// const GREEN = "#39EF75";
// const WHITE = "#E8F0EB";

// function TabIcon({
//   Icon,
//   focused,
// }: {
//   Icon: React.ElementType<any>;
//   focused: boolean;
// }) {
//   return (
//     <View style={focused ? styles.activeIcon : styles.icon}>
//       <Icon
//         size={24}
//         color={focused ? GREEN : WHITE}
//         strokeWidth={focused ? 2.5 : 1.8}
//       />
//     </View>
//   );
// }

// export default function TabLayout() {
//   return (
//     <Tabs
//       initialRouteName="index"
//       screenOptions={{
//         headerShown: false,
//         tabBarActiveTintColor: GREEN,
//         tabBarInactiveTintColor: WHITE,
//         tabBarShowLabel: true,
//         tabBarHideOnKeyboard: false,
//         tabBarStyle: styles.footer,
//         tabBarLabelStyle: styles.label,
//         tabBarItemStyle: styles.item,
//       }}
//     >
//       <Tabs.Screen
//         name="index"
//         options={{
//           title: "Home",
//           tabBarIcon: ({ focused }) => (
//             <TabIcon Icon={House} focused={focused} />
//           ),
//         }}
//       />

//       <Tabs.Screen
//         name="wallet"
//         options={{
//           title: "Wallet",
//           tabBarIcon: ({ focused }) => (
//             <TabIcon Icon={Wallet} focused={focused} />
//           ),
//         }}
//       />

//       <Tabs.Screen
//         name="shop"
//         options={{
//           title: "Shop",
//           tabBarIcon: ({ focused }) => (
//             <TabIcon Icon={ShoppingBag} focused={focused} />
//           ),
//         }}
//       />

//       <Tabs.Screen
//         name="book-slot"
//         options={{
//           title: "Book Slot",
//           tabBarIcon: ({ focused }) => (
//             <TabIcon Icon={CalendarDays} focused={focused} />
//           ),
//         }}
//       />

//       <Tabs.Screen
//         name="trips"
//         options={{
//           title: "Trips",
//           tabBarIcon: ({ focused }) => (
//             <TabIcon Icon={MapPinned} focused={focused} />
//           ),
//         }}
//       />

//       <Tabs.Screen
//         name="driver"
//         options={{
//           title: "Driver",
//           tabBarIcon: ({ focused }) => (
//             <TabIcon Icon={UserRound} focused={focused} />
//           ),
//         }}
//       />
//     </Tabs>
//   );
// }

// const styles = StyleSheet.create({
//   footer: {
//     height: 82,
//     backgroundColor: "#071B17",
//     borderTopWidth: 1,
//     borderTopColor: "#286D4C",
//     paddingTop: 6,
//     paddingBottom: 5,
//     elevation: 0,
//   },

//   item: {
//     flex: 1,
//   },

//   label: {
//     fontSize: 10,
//     fontWeight: "700",
//     marginTop: 3,
//   },

//   icon: {
//     width: 46,
//     height: 35,
//     alignItems: "center",
//     justifyContent: "center",
//     borderRadius: 22,
//   },

//   activeIcon: {
//     width: 46,
//     height: 35,
//     borderRadius: 22,
//     backgroundColor: "#12452D",
//     borderWidth: 1,
//     borderColor: GREEN,
//     alignItems: "center",
//     justifyContent: "center",
//     shadowColor: GREEN,
//     shadowOffset: { width: 0, height: 0 },
//     shadowOpacity: 0.75,
//     shadowRadius: 10,
//     elevation: 8,
//   },
// });
