import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { styles } from "./payment-method.styles";

interface SavedCard {
  id: string;
  label: string;
  brand: string;
  last4: string;
}

interface UpiAppOption {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  tint: string;
  badgeBg: string;
}

const UPI_APPS: UpiAppOption[] = [
  {
    id: "gpay",
    name: "GPay",
    icon: "logo-google",
    tint: "#1A73E8",
    badgeBg: "#E8F0FE",
  },
  {
    id: "phonepe",
    name: "PhonePe",
    icon: "phone-portrait",
    tint: "#5F259F",
    badgeBg: "#F3E8FF",
  },
  {
    id: "paytm",
    name: "Paytm",
    icon: "wallet",
    tint: "#00BAF2",
    badgeBg: "#E0F7FE",
  },
  {
    id: "bhim",
    name: "BHIM",
    icon: "shield-checkmark",
    tint: "#EA580C",
    badgeBg: "#FFEDD5",
  },
  {
    id: "amazonpay",
    name: "Amazon Pay",
    icon: "cart",
    tint: "#D97706",
    badgeBg: "#FEF3C7",
  },
];

const UPI_HANDLES = ["@okicici", "@oksbi", "@ybl", "@paytm"];

function getParam(
  value: string | string[] | undefined,
  fallback = ""
): string {
  if (Array.isArray(value)) {
    return String(value[0] ?? fallback);
  }
  return value !== undefined && value !== "" ? String(value) : fallback;
}

export default function PaymentMethod() {
  const p = useLocalSearchParams<Record<string, string | string[]>>();

  // Saved cards state (default Mastercard + any newly added cards)
  const [savedCards, setSavedCards] = useState<SavedCard[]>([
    {
      id: "card-default",
      label: "Mastercard •••• 7425",
      brand: "Mastercard",
      last4: "7425",
    },
  ]);

  const [method, setMethod] = useState<string>("UPI App");
  const [selectedUpiApp, setSelectedUpiApp] = useState<string>("GPay");
  const [upi, setUpi] = useState<string>("");
  const [walletBalance, setWalletBalance] = useState<number>(1000);

  // Add New Card form state
  const [showAddCard, setShowAddCard] = useState<boolean>(false);
  const [cardHolder, setCardHolder] = useState<string>("");
  const [cardNumber, setCardNumber] = useState<string>("");
  const [cardExpiry, setCardExpiry] = useState<string>("");
  const [cardCvv, setCardCvv] = useState<string>("");

  // Booking & pricing params passed from BookSlotScreen
  const rawAmount = Number(getParam(p.amount, "432"));
  const rawFee = Number(getParam(p.fee, "10"));
  const amount = Number.isFinite(rawAmount) ? rawAmount : 432;
  const fee = Number.isFinite(rawFee) ? rawFee : 10;

  const rawTotal = Number(getParam(p.total, String(amount + fee)));
  const total = Number.isFinite(rawTotal) ? rawTotal : amount + fee;

  const connector = getParam(p.connector, "CCS2");
  const powerKw = getParam(p.powerKw, "60");
  const slotDate = getParam(p.date, "Today");
  const slotTime = getParam(p.time, "04:30 PM IST");
  const hub = getParam(p.hub, "Gachibowli Fast Hub, Hyderabad");
  const vehicle = getParam(p.vehicle, "Tata Nexon EV");
  const energyKwh = getParam(p.energyKwh, "24");
  const duration = getParam(p.duration, "38 min");

  const selectMethod = (value: string) => {
    setMethod(value);
  };

  const handleSelectUpiApp = (appName: string) => {
    setSelectedUpiApp(appName);
    setMethod("UPI App");
  };

  // Format 16-digit card number with spaces every 4 digits
  const handleCardNumberChange = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 16);
    const grouped = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardNumber(grouped);
  };

  // Format expiry as MM/YY
  const handleExpiryChange = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  // Append or replace UPI bank handle chip
  const applyUpiHandle = (handle: string) => {
    const prefix = upi.includes("@") ? upi.split("@")[0] : upi.trim();
    const base = prefix || "chaitanya";
    setUpi(`${base}${handle}`);
  };

  // Save new card into selectable list
  const handleSaveCard = () => {
    const digits = cardNumber.replace(/\s/g, "");
    if (!cardHolder.trim()) {
      Alert.alert("Missing Name", "Please enter the cardholder name.");
      return;
    }
    if (digits.length < 12) {
      Alert.alert("Invalid Card", "Please enter a valid 12–16 digit card number.");
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
      Alert.alert("Invalid Expiry", "Please enter expiry in MM/YY format.");
      return;
    }
    if (cardCvv.trim().length < 3) {
      Alert.alert("Invalid CVV", "Please enter a 3 or 4 digit CVV.");
      return;
    }

    const last4 = digits.slice(-4);
    const brand = digits.startsWith("4")
      ? "Visa"
      : digits.startsWith("5")
      ? "Mastercard"
      : digits.startsWith("6")
      ? "RuPay"
      : "Card";

    const newLabel = `${brand} •••• ${last4}`;
    const newCard: SavedCard = {
      id: `card-${Date.now()}`,
      label: newLabel,
      brand,
      last4,
    };

    setSavedCards((prev) => [...prev, newCard]);
    setMethod(newLabel);
    setShowAddCard(false);
    setCardHolder("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
  };

  // Return cleanly to BookSlotScreen
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/Users/booking/bookslot" as any);
    }
  };

  // Complete slot booking payment & redirect to Success screen
  const payNow = () => {
    if (!Number.isFinite(total) || total <= 0) {
      Alert.alert("Invalid Amount", "Please check your booking amount.");
      return;
    }

    if (method === "UPI App" && !selectedUpiApp) {
      Alert.alert("Select UPI App", "Please choose a UPI app to continue.");
      return;
    }

    if (method === "UPI") {
      if (!upi.trim() || !/^[\w.-]+@[\w.-]+$/.test(upi.trim())) {
        Alert.alert(
          "Invalid UPI ID",
          "Please enter a valid UPI ID (e.g., name@okicici)."
        );
        return;
      }
    }

    if (method === "EVConnect Wallet") {
      if (walletBalance < total) {
        Alert.alert(
          "Insufficient Balance",
          `Wallet balance (₹${walletBalance.toFixed(
            2
          )}) is less than ₹${total.toFixed(2)}. Please choose another method.`
        );
        return;
      }
      setWalletBalance((prev) => Number((prev - total).toFixed(2)));
    }

    const bookingId = `EVB${Date.now().toString().slice(-8)}`;
    const resolvedMethod =
      method === "UPI App"
        ? `UPI (${selectedUpiApp})`
        : method === "UPI"
        ? `UPI - ${upi.trim()}`
        : method;

    router.replace({
      pathname: "/Users/booking/success" as any,
      params: {
        amount: String(amount),
        fee: String(fee),
        total: String(total),
        connector,
        powerKw,
        date: slotDate,
        time: slotTime,
        hub,
        vehicle,
        energyKwh,
        duration,
        paymentMethod: resolvedMethod,
        bookingId,
        paymentStatus: "SUCCESS",
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#082E19" />

      {/* Forest Green Header matching BookSlotScreen */}
      <LinearGradient
        colors={["#082E19", "#10532E", "#197542"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={goBack}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Back to slot selection"
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Select Payment</Text>
            <Text style={styles.headerSubtitle}>
              {hub} · {vehicle}
            </Text>
          </View>

          <View style={styles.istBadge}>
            <Ionicons name="shield-checkmark-outline" size={12} color="#86EFAC" />
            <Text style={styles.istBadgeText}>SECURE</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Main Light Rounded Sheet */}
      <KeyboardAvoidingView
        style={styles.sheet}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Active Slot Banner matching BookSlotScreen */}
          <View style={styles.selectionBanner}>
            <View style={styles.selectionTextCol}>
              <Text style={styles.selectionBannerText}>
                {connector} ({powerKw} kW) · {slotDate} · {slotTime}
              </Text>
              <Text style={styles.selectionBannerSub}>
                Est. {energyKwh} kWh · {duration} charging session
              </Text>
            </View>
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>Reserved</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Payment Methods</Text>

          {/* UPI PAYMENTS (QUICK UPI APPS WITH SMALL ICONS) */}
          <Pressable
            onPress={() => selectMethod("UPI App")}
            style={[styles.card, method === "UPI App" && styles.cardActive]}
          >
            <View style={styles.methodRow}>
              <View
                style={[
                  styles.iconBox,
                  method === "UPI App" && styles.iconBoxActive,
                ]}
              >
                <Ionicons
                  name="qr-code-outline"
                  size={20}
                  color={method === "UPI App" ? "#0D3B22" : "#15803D"}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.methodText}>UPI Payments</Text>
                <Text style={styles.methodSubText}>
                  Instant pay via installed UPI apps
                </Text>
              </View>

              <Ionicons
                name={
                  method === "UPI App" ? "radio-button-on" : "radio-button-off"
                }
                size={20}
                color={method === "UPI App" ? "#15803D" : "#9CA3AF"}
              />
            </View>

            {/* Small UPI App Buttons with Icons */}
            <View style={styles.upiAppsGrid}>
              {UPI_APPS.map((app) => {
                const isAppSelected =
                  method === "UPI App" && selectedUpiApp === app.name;
                return (
                  <Pressable
                    key={app.id}
                    onPress={() => handleSelectUpiApp(app.name)}
                    style={[
                      styles.upiAppPill,
                      isAppSelected && styles.upiAppPillActive,
                    ]}
                  >
                    <View
                      style={[
                        styles.upiMiniIcon,
                        { backgroundColor: app.badgeBg },
                      ]}
                    >
                      <Ionicons name={app.icon} size={13} color={app.tint} />
                    </View>
                    <Text
                      style={[
                        styles.upiAppLabel,
                        isAppSelected && styles.upiAppLabelActive,
                      ]}
                    >
                      {app.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Pressable>

          {/* PAY USING UPI ID */}
          <Pressable
            onPress={() => selectMethod("UPI")}
            style={[styles.card, method === "UPI" && styles.cardActive]}
          >
            <View style={styles.methodRow}>
              <View
                style={[
                  styles.iconBox,
                  method === "UPI" && styles.iconBoxActive,
                ]}
              >
                <Ionicons
                  name="phone-portrait-outline"
                  size={20}
                  color={method === "UPI" ? "#0D3B22" : "#15803D"}
                />
              </View>

              <Text style={styles.methodText}>Pay using UPI ID</Text>

              <Ionicons
                name={method === "UPI" ? "radio-button-on" : "radio-button-off"}
                size={20}
                color={method === "UPI" ? "#15803D" : "#9CA3AF"}
              />
            </View>

            {method === "UPI" && (
              <View style={styles.expandedArea}>
                <TextInput
                  value={upi}
                  onChangeText={setUpi}
                  placeholder="yourname@upi"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  style={styles.input}
                />

                <View style={styles.chipRow}>
                  {UPI_HANDLES.map((handle) => (
                    <Pressable
                      key={handle}
                      onPress={() => applyUpiHandle(handle)}
                      style={styles.upiChip}
                    >
                      <Text style={styles.upiChipText}>{handle}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </Pressable>

          {/* SAVED & NEWLY ADDED CARDS */}
          {savedCards.map((card) => {
            const isSelected = method === card.label;
            return (
              <Pressable
                key={card.id}
                onPress={() => selectMethod(card.label)}
                style={[styles.card, isSelected && styles.cardActive]}
              >
                <View style={styles.methodRow}>
                  <View
                    style={[
                      styles.iconBox,
                      isSelected && styles.iconBoxActive,
                    ]}
                  >
                    <Ionicons
                      name="card-outline"
                      size={20}
                      color={isSelected ? "#0D3B22" : "#15803D"}
                    />
                  </View>

                  <Text style={styles.methodText}>{card.label}</Text>

                  <Ionicons
                    name={isSelected ? "radio-button-on" : "radio-button-off"}
                    size={20}
                    color={isSelected ? "#15803D" : "#9CA3AF"}
                  />
                </View>
              </Pressable>
            );
          })}

          {/* EVCONNECT WALLET */}
          <Pressable
            onPress={() => selectMethod("EVConnect Wallet")}
            style={[
              styles.card,
              method === "EVConnect Wallet" && styles.cardActive,
            ]}
          >
            <View style={styles.methodRow}>
              <View
                style={[
                  styles.iconBox,
                  method === "EVConnect Wallet" && styles.iconBoxActive,
                ]}
              >
                <Ionicons
                  name="wallet-outline"
                  size={20}
                  color={method === "EVConnect Wallet" ? "#0D3B22" : "#15803D"}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.methodText}>EVConnect Wallet</Text>
                <Text
                  style={[
                    styles.walletSub,
                    walletBalance < total && styles.walletSubLow,
                  ]}
                >
                  Available Balance: ₹{walletBalance.toFixed(2)}
                </Text>
              </View>

              <Ionicons
                name={
                  method === "EVConnect Wallet"
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                size={20}
                color={method === "EVConnect Wallet" ? "#15803D" : "#9CA3AF"}
              />
            </View>
          </Pressable>

          {/* ADD NEW CARD (EXPANDABLE WORKING FORM) */}
          <View style={styles.card}>
            <Pressable
              onPress={() => setShowAddCard((prev) => !prev)}
              style={styles.methodRow}
            >
              <View style={styles.iconBox}>
                <Ionicons
                  name={showAddCard ? "close-outline" : "add-outline"}
                  size={22}
                  color="#15803D"
                />
              </View>

              <Text style={styles.methodText}>
                {showAddCard ? "Cancel New Card" : "Add New Card"}
              </Text>

              <Ionicons
                name={showAddCard ? "chevron-up" : "chevron-down"}
                size={18}
                color="#6B7280"
              />
            </Pressable>

            {showAddCard && (
              <View style={styles.expandedArea}>
                <TextInput
                  value={cardHolder}
                  onChangeText={setCardHolder}
                  placeholder="Cardholder Name"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="words"
                  style={styles.input}
                />

                <TextInput
                  value={cardNumber}
                  onChangeText={handleCardNumberChange}
                  placeholder="Card Number (16 digits)"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  maxLength={19}
                  style={styles.input}
                />

                <View style={styles.rowInputs}>
                  <TextInput
                    value={cardExpiry}
                    onChangeText={handleExpiryChange}
                    placeholder="MM/YY"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    maxLength={5}
                    style={[styles.input, { flex: 1 }]}
                  />

                  <TextInput
                    value={cardCvv}
                    onChangeText={(t) =>
                      setCardCvv(t.replace(/\D/g, "").slice(0, 4))
                    }
                    placeholder="CVV"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    secureTextEntry
                    maxLength={4}
                    style={[styles.input, { flex: 1 }]}
                  />
                </View>

                <Pressable onPress={handleSaveCard} style={styles.saveCardBtn}>
                  <Text style={styles.saveCardBtnText}>Save & Select Card</Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* BOOKING SUMMARY */}
          <Text style={styles.sectionTitle}>Booking Summary</Text>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.muted}>Station</Text>
              <Text style={[styles.value, { flex: 1, textAlign: "right" }]}>
                {hub}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.muted}>Charger & Vehicle</Text>
              <Text style={styles.value}>
                {connector} ({powerKw} kW) · {vehicle}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.muted}>Slot Schedule</Text>
              <Text style={styles.value}>
                {slotDate} · {slotTime}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.muted}>Charging Amount ({energyKwh} kWh)</Text>
              <Text style={styles.value}>₹{amount.toFixed(2)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.muted}>Service Fee</Text>
              <Text style={styles.value}>₹{fee.toFixed(2)}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
            </View>
          </View>

          <Text style={styles.disclaimer}>
            Demo payment screen. No real amount will be charged or deducted.
          </Text>
        </ScrollView>

        {/* Sticky Footer matching BookSlotScreen */}
        <View style={styles.footer}>
          <Pressable
            onPress={payNow}
            style={({ pressed }) => [
              styles.proceedBtn,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Pay ${total} rupees`}
          >
            <LinearGradient
              colors={["#0D3B22", "#166534"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.proceedGradient}
            >
              <Text style={styles.proceedText}>
                {method === "UPI App"
                  ? `Pay ₹${total.toFixed(2)} via ${selectedUpiApp}`
                  : `Pay ₹${total.toFixed(2)}`}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}