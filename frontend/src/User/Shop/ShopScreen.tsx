import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";

import { styles } from "./ShopScreen.styles";
import CategoryTabs from "./CategoryTabs";
import ProductCard from "../Shop/ProductCard";
import { useProducts } from "./data/useProducts";
import { ShoppingCart } from "lucide-react-native";
import { useCart } from "./context/CartContext";

export default function ShopScreen() {
  const router = useRouter();
const { cartCount } = useCart();
  
  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [profileMenuVisible, setProfileMenuVisible] =
    useState(false);

  const products = useProducts();

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "All") {
      return products;
    }

    return products.filter(
      (product) => product.category === selectedCategory
    );
  }, [selectedCategory, products]);

  const handleProductPress = (productId: string) => {
    router.push({
      pathname: "Users/Shop/product_details",
      params: {
        id: productId,
      },
    });
  };

  const handleProfileOption = (option: string) => {
  setProfileMenuVisible(false);

  switch (option) {
    case "My Profile":
      router.push("Users/Shop/profile" as any);
      break;

    case "My Orders":
      router.push("Users/Shop/order-history" as any);
      break;

    case "My Chargers":
      router.push("Users/Shop/chargers");
      break;
  }
};

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>
                Explore EV Store
              </Text>

              <Text style={styles.headerSubtitle}>
                Discover smart EV charging solutions
              </Text>
            </View>
<Pressable onPress={() => router.push("Users/Shop/cart" as any)}
  style={{
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#092D20",
    borderWidth: 1,
    borderColor: "#39EF75",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  }}
>
  <ShoppingCart size={21} color="#39EF75" />

  {cartCount > 0 && (
    <View
      style={{
        position: "absolute",
        top: -5,
        right: -5,
        backgroundColor: "#39EF75",
        borderRadius: 10,
        minWidth: 19,
        height: 19,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 4,
      }}
    >
      <Text style={{ color: "#031D15", fontSize: 10, fontWeight: "900" }}>
        {cartCount}
      </Text>
    </View>
  )}
</Pressable>
            {/* Profile Button */}
            <Pressable
              style={styles.profileButton}
              onPress={() => setProfileMenuVisible(true)}
              hitSlop={8}
            >
              <View style={styles.profileHead} />
              <View style={styles.profileBody} />
            </Pressable>
          </View>
        </View>

        {/* Profile Dropdown */}
        <Modal
          visible={profileMenuVisible}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => setProfileMenuVisible(false)}
        >
          <View style={styles.modalOverlay}>
            {/* Outside Tap */}
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setProfileMenuVisible(false)}
            />

            {/* Dropdown Menu */}
            <View style={styles.profileMenu}>
              <Pressable
                style={styles.menuItem}
                onPress={() => handleProfileOption("My Profile")}
              >
                <Text style={styles.menuIcon}>◉</Text>
                <Text style={styles.menuText}>
                  My Profile
                </Text>
              </Pressable>

              <View style={styles.menuDivider} />

              <Pressable
                style={styles.menuItem}
                onPress={() => handleProfileOption("My Orders")}
              >
                <Text style={styles.menuIcon}>▤</Text>
                <Text style={styles.menuText}>
                  My Orders
                </Text>
              </Pressable>

              <View style={styles.menuDivider} />

              <Pressable
                style={styles.menuItem}
                onPress={() => handleProfileOption("My Chargers")}
              >
                <Text style={styles.menuIcon}>⚡</Text>
                <Text style={styles.menuText}>
                  My Chargers
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Category Tabs */}
        <View style={styles.tabsWrapper}>
          <CategoryTabs
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </View>

        {/* Product Listing */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {selectedCategory === "All"
                ? "All Chargers"
                : selectedCategory}
            </Text>

            <Text style={styles.productCount}>
              {filteredProducts.length} Products
            </Text>
          </View>

          {filteredProducts.length > 0 ? (
            <View style={styles.productGrid}>
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  name={product.name}
                  price={product.price}
                  originalPrice={product.originalPrice}
                  power={product.power}
                  availability={product.availability}
                  colorName={product.colorName}
                  image={product.images[0]}
                  onPress={() =>
                    handleProductPress(product.id)
                  }
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No products available in this category.
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}