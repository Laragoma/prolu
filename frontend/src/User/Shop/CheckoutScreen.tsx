

import React, { useState } from "react";
import {
  Platform,
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { styles } from "./CheckoutScreen.styles";
import { useOrders } from "./context/OrderContext";
import { useCart } from "./context/CartContext";

const GREEN = "#39EF75";
const BG = "#031D15";
const MUTED = "#A5B5AC";

export default function CheckoutScreen() {
  const router = useRouter();

  const { placeOrder } = useOrders();
  const {
    cartItems,
    clearCart,
  } = useCart();

  const [isPlacing, setIsPlacing] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  const [payment, setPayment] = useState("Cash on Delivery");

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [placedTotal, setPlacedTotal] = useState(0);
  const [placedItemCount, setPlacedItemCount] = useState(0);

  const getPrice = (price: string) =>
    Number(String(price).replace(/[₹,\s]/g, "")) || 0;

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + getPrice(item.product.price) * item.quantity,
    0
  );

  const formatPrice = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Please add products before checkout.");
      return;
    }

    if (
      !name.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !pincode.trim()
    ) {
      Alert.alert(
        "Missing details",
        "Please complete all delivery details."
      );
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      Alert.alert(
        "Invalid phone number",
        "Enter a valid 10-digit mobile number."
      );
      return;
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      Alert.alert(
        "Invalid PIN code",
        "Enter a valid 6-digit PIN code."
      );
      return;
    }

    if (isPlacing) return;

    setIsPlacing(true);

    try {
      const placed = await placeOrder({
        customerName: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
      });

      setOrderId(placed.orderId);
      setPlacedTotal(placed.total);
      setPlacedItemCount(cartItems.length);

      clearCart();
      setOrderPlaced(true);
    } catch (error) {
      const text = (error as any)?.message ?? "We couldn't save your order. Please try again.";
      if (Platform.OS === "web") (globalThis as any).alert(text);
      else Alert.alert("Order Failed", text);
    } finally {
      setIsPlacing(false);
    }
  };

  // Order success screen
  if (orderPlaced) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={48} color={BG} />
          </View>

          <Text style={styles.successTitle}>Order Placed!</Text>

          <Text style={styles.mutedText}>
            Your order has been successfully placed.
          </Text>

          <View style={styles.orderBox}>
            <Text style={styles.mutedText}>ORDER ID</Text>
            <Text style={styles.orderId}>{orderId}</Text>

            <View style={styles.line} />

            <Text style={styles.mutedText}>Products</Text>
            <Text style={styles.valueText}>
              {placedItemCount} product(s)
            </Text>

            <Text style={styles.mutedText}>Total Amount</Text>
            <Text style={styles.total}>
              {formatPrice(placedTotal)}
            </Text>

            <Text style={styles.mutedText}>Payment Method</Text>
            <Text style={styles.valueText}>{payment} (payment pending)</Text>
          </View>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/Users" as any)}
          >
            <Text style={styles.buttonText}>Continue Shopping</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Empty cart screen
  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.heading}>Your cart is empty</Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/Users/Shop/cart" as any)}
          >
            <Text style={styles.buttonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.replace("/Users/Shop/cart" as any)}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
        </Pressable>

        <Text style={styles.headerTitle}>Checkout</Text>

        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Order Summary */}
        <Text style={styles.sectionTitle}>
          Order Summary ({cartItems.length})
        </Text>

        {cartItems.map((item, index) => (
          <View
            key={`${item.product.id}-${item.selectedColor || "default"}-${index}`}
            style={styles.productCard}
          >
            <Image
              source={item.product.images[0]}
              style={styles.productImage}
            />

            <View style={styles.productInfo}>
              <Text style={styles.productName}>
                {item.product.name}
              </Text>

              <Text style={styles.mutedText}>
                Quantity: {item.quantity}
              </Text>

              <Text style={styles.mutedText}>
                Colour: {item.selectedColor || item.product.colorName || "Default"}
              </Text>

              <Text style={styles.productPrice}>
                {formatPrice(
                  getPrice(item.product.price) * item.quantity
                )}
              </Text>
            </View>
          </View>
        ))}

        {/* Delivery Details */}
        <Text style={styles.sectionTitle}>Delivery Details</Text>

        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            placeholderTextColor={MUTED}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.inputLabel}>Mobile Number</Text>
          <TextInput
            style={styles.input}
            placeholder="10-digit mobile number"
            placeholderTextColor={MUTED}
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={setPhone}
          />

          <Text style={styles.inputLabel}>Delivery Address</Text>
          <TextInput
            style={[styles.input, styles.addressInput]}
            placeholder="House number, street, area"
            placeholderTextColor={MUTED}
            multiline
            value={address}
            onChangeText={setAddress}
          />

          <Text style={styles.inputLabel}>City</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter city"
            placeholderTextColor={MUTED}
            value={city}
            onChangeText={setCity}
          />

          <Text style={styles.inputLabel}>PIN Code</Text>
          <TextInput
            style={styles.input}
            placeholder="6-digit PIN code"
            placeholderTextColor={MUTED}
            keyboardType="number-pad"
            maxLength={6}
            value={pincode}
            onChangeText={setPincode}
          />
        </View>

        {/* Payment Method */}
        <Text style={styles.sectionTitle}>Payment Method</Text>

        <View style={styles.formCard}>
          {["Cash on Delivery", "UPI (Demo)", "Card (Demo)"].map(
            (method) => (
              <Pressable
                key={method}
                style={styles.paymentOption}
                onPress={() => setPayment(method)}
              >
                <View style={styles.paymentLeft}>
                  <Ionicons
                    name={
                      method === "Cash on Delivery"
                        ? "cash-outline"
                        : method === "UPI (Demo)"
                        ? "phone-portrait-outline"
                        : "card-outline"
                    }
                    size={22}
                    color={GREEN}
                  />

                  <Text style={styles.paymentText}>{method}</Text>
                </View>

                <Ionicons
                  name={
                    payment === method
                      ? "radio-button-on"
                      : "radio-button-off"
                  }
                  size={21}
                  color={payment === method ? GREEN : MUTED}
                />
              </Pressable>
            )
          )}

          <Text style={styles.paymentNote}>
            Demo checkout only. No real payment will be processed.
          </Text>
        </View>

        {/* Price Details */}
        <Text style={styles.sectionTitle}>Price Details</Text>

        <View style={styles.formCard}>
          <View style={styles.priceRow}>
            <Text style={styles.mutedText}>Subtotal</Text>
            <Text style={styles.valueText}>
              {formatPrice(subtotal)}
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.mutedText}>Delivery</Text>
            <Text style={styles.freeText}>FREE</Text>
          </View>

          <View style={styles.line} />

          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.total}>
              {formatPrice(subtotal)}
            </Text>
          </View>
        </View>

        <Pressable
          style={[
            styles.primaryButton,
            isPlacing && { opacity: 0.6 },
          ]}
          onPress={handlePlaceOrder}
          disabled={isPlacing}
        >
          <Text style={styles.buttonText}>
            {isPlacing
              ? "Placing Order..."
              : `Place Order • ${formatPrice(subtotal)}`}
          </Text>
        </Pressable>

        <Text style={styles.footerNote}>
          By placing this order, you confirm your delivery details.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}



// import React, { useMemo, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   ScrollView,
//   Pressable,
//   Image,
//   Alert,
//   StyleSheet,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";
// import { getProductById } from "./data/products";
// import {styles} from "./CheckoutScreen.styles";
// import { useOrders } from "./context/OrderContext";

// const GREEN = "#39EF75";
// const BG = "#031D15";
// const CARD = "#102B21";
// const MUTED = "#A5B5AC";

// export default function CheckoutScreen() {
//   const router = useRouter();
//   const { addOrder } = useOrders();
//   const [isPlacing, setIsPlacing] = useState(false);
//   const params = useLocalSearchParams<{
//     productId?: string;
//     mode?: string;
//     color?: string;
//   }>();

//   const product = useMemo(
//     () => (params.productId ? getProductById(params.productId) : undefined),
//     [params.productId]
//   );

//   const [name, setName] = useState("");
//   const [phone, setPhone] = useState("");
//   const [address, setAddress] = useState("");
//   const [city, setCity] = useState("");
//   const [pincode, setPincode] = useState("");
//   const [payment, setPayment] = useState("Cash on Delivery");
//   const [orderPlaced, setOrderPlaced] = useState(false);
//   const [orderId, setOrderId] = useState("");

//   const price = product
//     ? Number(String(product.price).replace(/[₹,\s]/g, ""))
//     : 0;

//   const formatPrice = (amount: number) =>
//     `₹${amount.toLocaleString("en-IN")}`;

  
// const handlePlaceOrder = async () => {
//   if (!product) {
//     Alert.alert("Product not found", "Please select a product again.");
//     return;
//   }

//   if (
//     !name.trim() ||
//     !phone.trim() ||
//     !address.trim() ||
//     !city.trim() ||
//     !pincode.trim()
//   ) {
//     Alert.alert("Missing details", "Please complete all delivery details.");
//     return;
//   }

//   if (!/^[6-9]\d{9}$/.test(phone.trim())) {
//     Alert.alert("Invalid phone number", "Enter a valid 10-digit mobile number.");
//     return;
//   }

//   if (!/^\d{6}$/.test(pincode.trim())) {
//     Alert.alert("Invalid PIN code", "Enter a valid 6-digit PIN code.");
//     return;
//   }

//   if (isPlacing) return;

//   setIsPlacing(true);

//   const newOrderId = `EV${Date.now().toString().slice(-8)}`;

//   try {
//     await addOrder({
//       id: newOrderId,
//       productId: product.id,
//       productName: product.name,
//       image: product.images[0],
//       price: price,
//       quantity: 1,
//       color: String(params.color || product.colorName || "Default"),
//       customerName: name.trim(),
//       phone: phone.trim(),
//       address: address.trim(),
//       city: city.trim(),
//       pincode: pincode.trim(),
//       paymentMethod: payment,
//       status: "Placed",
//       createdAt: new Date().toISOString(),
//     });

//     setOrderId(newOrderId);
//     setOrderPlaced(true);

//   } catch (error) {
//     console.error("Order placement failed:", error);
//     Alert.alert(
//       "Order Failed",
//       "We couldn't save your order. Please try again."
//     );
//   } finally {
//     setIsPlacing(false);
//   }
// };

//   if (orderPlaced) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.successContainer}>
//           <View style={styles.successIcon}>
//             <Ionicons name="checkmark" size={48} color={BG} />
//           </View>

//           <Text style={styles.successTitle}>Order Placed!</Text>
//           <Text style={styles.mutedText}>
//             Your order has been successfully placed.
//           </Text>

//           <View style={styles.orderBox}>
//             <Text style={styles.mutedText}>ORDER ID</Text>
//             <Text style={styles.orderId}>{orderId}</Text>
//             <View style={styles.line} />
//             <Text style={styles.mutedText}>Product</Text>
//             <Text style={styles.valueText}>{product?.name}</Text>
//             <Text style={styles.mutedText}>Total Amount</Text>
//             <Text style={styles.total}>{formatPrice(price)}</Text>
//             <Text style={styles.mutedText}>Payment Method</Text>
//             <Text style={styles.valueText}>{payment}</Text>
//           </View>

//           <Pressable
//             style={styles.primaryButton}
//             onPress={() => router.replace("/Users" as any)}
//           >
//             <Text style={styles.buttonText}>Continue Shopping</Text>
//           </Pressable>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   if (!product) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.center}>
//           <Text style={styles.heading}>Product not found</Text>
//           <Pressable
//             style={styles.primaryButton}
//             onPress={() => router.back()}
//           >
//             <Text style={styles.buttonText}>Go Back</Text>
//           </Pressable>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <Pressable onPress={() => router.back()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
//         </Pressable>
//         <Text style={styles.headerTitle}>Checkout</Text>
//         <View style={{ width: 40 }} />
//       </View>

//       <ScrollView
//         contentContainerStyle={styles.content}
//         keyboardShouldPersistTaps="handled"
//         showsVerticalScrollIndicator={false}
//       >
//         <Text style={styles.sectionTitle}>Order Summary</Text>

//         <View style={styles.productCard}>
//           <Image source={product.images[0]} style={styles.productImage} />
//           <View style={styles.productInfo}>
//             <Text style={styles.productName}>{product.name}</Text>
//             <Text style={styles.mutedText}>Quantity: 1</Text>
//             <Text style={styles.mutedText}>
//               Colour: {params.color || product.colorName || "Default"}
//             </Text>
//             <Text style={styles.productPrice}>{formatPrice(price)}</Text>
//           </View>
//         </View>

//         <Text style={styles.sectionTitle}>Delivery Details</Text>

//         <View style={styles.formCard}>
//           <Text style={styles.inputLabel}>Full Name</Text>
//           <TextInput
//             style={styles.input}
//             placeholder="Enter your full name"
//             placeholderTextColor={MUTED}
//             value={name}
//             onChangeText={setName}
//           />

//           <Text style={styles.inputLabel}>Mobile Number</Text>
//           <TextInput
//             style={styles.input}
//             placeholder="10-digit mobile number"
//             placeholderTextColor={MUTED}
//             keyboardType="phone-pad"
//             maxLength={10}
//             value={phone}
//             onChangeText={setPhone}
//           />

//           <Text style={styles.inputLabel}>Delivery Address</Text>
//           <TextInput
//             style={[styles.input, styles.addressInput]}
//             placeholder="House number, street, area"
//             placeholderTextColor={MUTED}
//             multiline
//             value={address}
//             onChangeText={setAddress}
//           />

//           <Text style={styles.inputLabel}>City</Text>
//           <TextInput
//             style={styles.input}
//             placeholder="Enter city"
//             placeholderTextColor={MUTED}
//             value={city}
//             onChangeText={setCity}
//           />

//           <Text style={styles.inputLabel}>PIN Code</Text>
//           <TextInput
//             style={styles.input}
//             placeholder="6-digit PIN code"
//             placeholderTextColor={MUTED}
//             keyboardType="number-pad"
//             maxLength={6}
//             value={pincode}
//             onChangeText={setPincode}
//           />
//         </View>

//         <Text style={styles.sectionTitle}>Payment Method</Text>

//         <View style={styles.formCard}>
//           {["Cash on Delivery", "UPI (Demo)", "Card (Demo)"].map((method) => (
//             <Pressable
//               key={method}
//               style={styles.paymentOption}
//               onPress={() => setPayment(method)}
//             >
//               <View style={styles.paymentLeft}>
//                 <Ionicons
//                   name={
//                     method === "Cash on Delivery"
//                       ? "cash-outline"
//                       : method === "UPI (Demo)"
//                       ? "phone-portrait-outline"
//                       : "card-outline"
//                   }
//                   size={22}
//                   color={GREEN}
//                 />
//                 <Text style={styles.paymentText}>{method}</Text>
//               </View>

//               <Ionicons
//                 name={
//                   payment === method
//                     ? "radio-button-on"
//                     : "radio-button-off"
//                 }
//                 size={21}
//                 color={payment === method ? GREEN : MUTED}
//               />
//             </Pressable>
//           ))}
//           <Text style={styles.paymentNote}>
//             Demo checkout only. No real payment will be processed.
//           </Text>
//         </View>

//         <Text style={styles.sectionTitle}>Price Details</Text>

//         <View style={styles.formCard}>
//           <View style={styles.priceRow}>
//             <Text style={styles.mutedText}>Subtotal</Text>
//             <Text style={styles.valueText}>{formatPrice(price)}</Text>
//           </View>
//           <View style={styles.priceRow}>
//             <Text style={styles.mutedText}>Delivery</Text>
//             <Text style={styles.freeText}>FREE</Text>
//           </View>
//           <View style={styles.line} />
//           <View style={styles.priceRow}>
//             <Text style={styles.totalLabel}>Total</Text>
//             <Text style={styles.total}>{formatPrice(price)}</Text>
//           </View>
//         </View>

//         <Pressable
//             style={[
//                 styles.primaryButton,
//                 isPlacing && { opacity: 0.6 },
//             ]}
//             onPress={handlePlaceOrder}
//             disabled={isPlacing}
//             >
//             <Text style={styles.buttonText}>
//                 {isPlacing ? "Placing Order..." : `Place Order • ${formatPrice(price)}`}
//             </Text>
//             </Pressable>

//         <Text style={styles.footerNote}>
//           By placing this order, you confirm your delivery details.
//         </Text>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }
