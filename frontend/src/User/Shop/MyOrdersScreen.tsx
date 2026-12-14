
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useOrders } from "./context/OrderContext";
import {styles} from "./MyOrdersScreen.styles";

const GREEN = "#39EF75";
const BG = "#031D15";
const CARD = "#102B21";
const MUTED = "#A5B5AC";

export default function MyOrdersScreen() {
  const router = useRouter();
  const { orders, loading } = useOrders();

  const formatPrice = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return GREEN;
      case "Shipped":
        return "#5DBBFF";
      case "Processing":
        return "#FFC857";
      default:
        return "#B7C5BC";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
  onPress={() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/shop/profile" as any);
    }
  }}
  style={styles.backButton}
>
  <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
</Pressable>
        <Text style={styles.headerTitle}>My Orders</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <Text style={styles.muted}>Loading your orders...</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="bag-handle-outline" size={65} color={GREEN} />
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.muted}>
            Your EV charger purchases will appear here.
          </Text>
          <Pressable
            style={styles.shopButton}
            onPress={() => router.replace("/Users/Shop" as any)}
          >
            <Text style={styles.shopButtonText}>Explore Shop</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.countText}>
            {orders.length} {orders.length === 1 ? "Order" : "Orders"}
          </Text>

          {orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderTop}>
                <View>
                  <Text style={styles.orderLabel}>ORDER ID</Text>
                  <Text style={styles.orderId}>{order.id}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { borderColor: getStatusColor(order.status) },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: getStatusColor(order.status) },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(order.status) },
                    ]}
                  >
                    {order.status}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.productRow}>
                {order.image ? (
                  <Image source={order.image} style={styles.productImage} />
                ) : (
                  <View style={styles.imageFallback}>
                    <Ionicons name="flash-outline" size={30} color={GREEN} />
                  </View>
                )}

                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{order.productName}</Text>
                  <Text style={styles.muted}>Colour: {order.color}</Text>
                  <Text style={styles.muted}>
                    Quantity: {order.quantity}
                  </Text>
                  <Text style={styles.price}>
                    {formatPrice(order.price * order.quantity)}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.orderBottom}>
                <View>
                  <Text style={styles.orderLabel}>ORDER DATE</Text>
                  <Text style={styles.dateText}>
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </Text>
                </View>

                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "Users/Shop/order-details" as any,
                      params: { orderId: order.id },
                    })
                  }
                  style={styles.detailsButton}
                >
                  <Text style={styles.detailsText}>View Details</Text>
                  <Ionicons name="chevron-forward" size={16} color={GREEN} />
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}