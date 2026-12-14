
import React from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { useCart } from "./context/CartContext";
import {styles} from "./CartScreen.styles"

const GREEN = "#39EF75";
const WHITE = "#E8F0EB";

function getPrice(price: string): number {
  return Number(price.replace(/[₹,\s]/g, "")) || 0;
}

function formatPrice(price: number): string {
  return `₹${price.toLocaleString("en-IN")}`;
}

export default function CartScreen() {
  const router = useRouter();

  const {
    cartItems,
    cartCount,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + getPrice(item.product.price) * item.quantity,
    0
  );

  const handleBackToShop = () => {
    router.replace("Users/shop" as any);
  };

  const handleCheckout = () => {
    router.push("/Users/Shop/checkout" as any);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={handleBackToShop}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>My Cart</Text>
          <Text style={styles.headerSubtitle}>
            {cartCount} items in your cart
          </Text>
        </View>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptySubtitle}>
            Explore our EV chargers and add your favourites.
          </Text>

          <Pressable
            style={styles.shopButton}
            onPress={handleBackToShop}
          >
            <Text style={styles.shopButtonText}>
              Explore EV Store
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {cartItems.map((item) => {
              const product = item.product;
              const itemKey = `${product.id}-${item.selectedColor ?? ""}`;

              return (
                <View key={itemKey} style={styles.productCard}>
                  <Image
                    source={product.images[0]}
                    style={styles.productImage}
                    resizeMode="contain"
                  />

                  <View style={styles.productInfo}>
                    <Text style={styles.productName}>
                      {product.name}
                    </Text>

                    <Text style={styles.productModel}>
                      {product.model}
                    </Text>

                    <Text style={styles.productPrice}>
                      {product.price}
                    </Text>

                    {item.selectedColor ? (
                      <Text style={styles.colorText}>
                        Colour: {item.selectedColor}
                      </Text>
                    ) : null}

                    <View style={styles.quantityRow}>
                      <View style={styles.quantityControl}>
                        <Pressable
                          style={styles.quantityButton}
                          onPress={() =>
                            updateQuantity(
                              product.id,
                              item.quantity - 1,
                              item.selectedColor
                            )
                          }
                        >
                          <Text style={styles.quantityButtonText}>−</Text>
                        </Pressable>

                        <Text style={styles.quantityText}>
                          {item.quantity}
                        </Text>

                        <Pressable
                          style={styles.quantityButton}
                          onPress={() =>
                            updateQuantity(
                              product.id,
                              item.quantity + 1,
                              item.selectedColor
                            )
                          }
                        >
                          <Text style={styles.quantityButtonText}>+</Text>
                        </Pressable>
                      </View>

                      <Pressable
                        onPress={() =>
                          removeFromCart(
                            product.id,
                            item.selectedColor
                          )
                        }
                      >
                        <Text style={styles.removeText}>Remove</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Price Details</Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>
                  {formatPrice(subtotal)}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery Charges</Text>
                <Text style={styles.freeText}>FREE</Text>
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalValue}>
                  {formatPrice(subtotal)}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.bottomBar}>
            <View>
              <Text style={styles.bottomLabel}>Total Amount</Text>
              <Text style={styles.bottomPrice}>
                {formatPrice(subtotal)}
              </Text>
            </View>

            <Pressable
              style={styles.checkoutButton}
              onPress={handleCheckout}
            >
              <Text style={styles.checkoutButtonText}>
                Proceed to Checkout →
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
