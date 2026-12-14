
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useOrders } from "./context/OrderContext";
import { getProductById } from "./data/products";
import {styles} from "./OrderDetailsScreen.styles"

const GREEN = "#39EF75";
const BG = "#031D15";
const CARD = "#102B21";
const MUTED = "#A5B5AC";

const statuses = ["Placed", "Processing", "Shipped", "Delivered"];

export default function OrderDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { orders, loading } = useOrders();

  const orderId = Array.isArray(params.orderId)
    ? params.orderId[0]
    : params.orderId;

  const order = orders.find((item) => item.id === orderId);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.muted}>Loading order details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={55} color={GREEN} />
          <Text style={styles.title}>Order Not Found</Text>
          <Pressable onPress={() => router.back()} style={styles.backAction}>
            <Text style={styles.backActionText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const product = getProductById(order.productId);
  const productImage = order.image || product?.images?.[0];

  const formatPrice = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const formatDate = (date: string | Date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  // Demo estimate: five days after order placement.
  const estimatedDelivery = new Date(order.createdAt);
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

  const currentStatusIndex = statuses.indexOf(order.status);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Order information */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Order Information</Text>
            <Text style={styles.status}>{order.status}</Text>
          </View>

          <Text style={styles.label}>ORDER ID</Text>
          <Text style={styles.value}>{order.id}</Text>

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <Text style={styles.label}>Order Date</Text>
            <Text style={styles.value}>
              {formatDate(order.createdAt)}
            </Text>
          </View>

          <View style={styles.rowBetween}>
            <Text style={styles.label}>Estimated Delivery</Text>
            <Text style={styles.deliveryDate}>
              {formatDate(estimatedDelivery)}
            </Text>
          </View>
        </View>

        {/* Product information */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Product Details</Text>

          <View style={styles.productRow}>
            {productImage ? (
              <Image source={productImage} style={styles.productImage} />
            ) : (
              <View style={styles.imageFallback}>
                <Ionicons name="flash-outline" size={32} color={GREEN} />
              </View>
            )}

            <View style={styles.productInfo}>
              <Text style={styles.productName}>{order.productName}</Text>
              <Text style={styles.muted}>Colour: {order.color}</Text>
              <Text style={styles.muted}>
                Quantity: {order.quantity}
              </Text>
              <Text style={styles.price}>
                {formatPrice(order.price)}
              </Text>
            </View>
          </View>
        </View>

        {/* Tracking */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Tracking</Text>

          {statuses.map((status, index) => {
            const completed = index <= currentStatusIndex;

            return (
              <View key={status} style={styles.timelineRow}>
                <View style={styles.timelineIndicator}>
                  <View
                    style={[
                      styles.timelineDot,
                      completed && styles.completedDot,
                    ]}
                  />
                  {index !== statuses.length - 1 && (
                    <View
                      style={[
                        styles.timelineLine,
                        index < currentStatusIndex &&
                          styles.completedLine,
                      ]}
                    />
                  )}
                </View>

                <View style={styles.timelineText}>
                  <Text
                    style={[
                      styles.timelineTitle,
                      completed && styles.completedText,
                    ]}
                  >
                    {status}
                  </Text>
                  <Text style={styles.muted}>
                    {index === 0
                      ? formatDate(order.createdAt)
                      : completed
                      ? "Status updated"
                      : "Awaiting update"}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Delivery address */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <Text style={styles.value}>{order.customerName}</Text>
          <Text style={styles.muted}>{order.phone}</Text>
          <Text style={styles.address}>
            {order.address}, {order.city} - {order.pincode}
          </Text>
        </View>

        {/* Payment details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Payment Details</Text>

          <View style={styles.rowBetween}>
            <Text style={styles.label}>Payment Method</Text>
            <Text style={styles.value}>{order.paymentMethod}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <Text style={styles.label}>Product Total</Text>
            <Text style={styles.value}>
              {formatPrice(order.price * order.quantity)}
            </Text>
          </View>

          <View style={styles.rowBetween}>
            <Text style={styles.label}>Delivery</Text>
            <Text style={styles.deliveryDate}>Free</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalPrice}>
              {formatPrice(order.price * order.quantity)}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


