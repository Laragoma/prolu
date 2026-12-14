
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import DevNavBypass from "../../frontend/src/components/common/DevNavBypass";
import { CartProvider } from "../src/User/Shop/context/CartContext";
import { OrderProvider } from "../src/User/Shop/context/OrderContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <OrderProvider>
      <CartProvider>
        <StatusBar style="light" />

        <Stack
          initialRouteName="welcome"
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            contentStyle: {
              backgroundColor: "#031D15",
            },
          }}
        />

        <DevNavBypass />
      </CartProvider>
      </OrderProvider>
    </SafeAreaProvider>
  );
}
