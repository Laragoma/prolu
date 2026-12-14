
import React, { useState } from "react";

import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Dimensions,
  ImageSourcePropType,
  Alert,
  Share,
  Platform,
} from "react-native";

import { BlurView } from "expo-blur";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons';

import { styles } from "./ProductDetailScreen.styles";
import { useProducts } from "./data/useProducts";
import { useCart } from "./context/CartContext";

const SCREEN_WIDTH = Dimensions.get("window").width;
const GALLERY_WIDTH = SCREEN_WIDTH;
const OFFER_CARD_WIDTH = 280;
const OFFER_CARD_GAP = 12;

const colors = [
  { name: "Night Black", value: "#111111" },
  { name: "Coral RED", value: "#E88C87" },
  { name: "Ocean BLUE", value: "#789DBA" },
  { name: "Sunshine YELLOW", value: "#F4D27D" },
  { name: "Mint GREEN", value: "#91C9C2" },
];
const handleBuyNow = () => {
  if (!product || !product.availability) {
    Alert.alert("Unavailable", "This product is currently out of stock.");
    return;
  }

  const selectedColorName = String(colors[selectedColor]);

router.push({
  pathname: "/users/Shop/checkout",
  params: {
    productId: product.id,
    mode: "buyNow",
    color: selectedColorName,
  },
});

};
export default function ProductDetailScreen() {
  const [specificationsExpanded, setSpecificationsExpanded] = useState(false);
  const router = useRouter();
  const { addToCart } = useCart();

  const { id } = useLocalSearchParams<{ id?: string }>();

  // Get the selected product from our centralized data file.
  const products = useProducts();
  const product = products.find((item) => item.id === id);

  const [selectedColor, setSelectedColor] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [showAllFaq, setShowAllFaq] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [activeOffer, setActiveOffer] = useState(0);

// Back button
const handleBack = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("Users/shop");
  }
};

// Share button
const handleShare = async () => {
  try {
    await Share.share({
      message: "Check out this EV charger!",
    });
  } catch (error) {
    console.log("Error sharing product:", error);
  }
};
  // Handle invalid or missing product IDs.
  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View
          style={[
            styles.container,
            {
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 24,
            },
          ]}
        >
          <Text style={styles.productName}>Product not found</Text>

          <Text style={styles.productSubtitle}>
            This product may no longer be available.
          </Text>

          <Pressable
            onPress={() => router.replace("Users/Shop")}
            style={[styles.glowingSquareButton, { marginTop: 20 }]}
          >
            <Ionicons name="arrow-back" size={20} color="#ffffff" />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Use real images when available. Otherwise use the existing placeholder.
  const galleryImages: ImageSourcePropType[] =
  product.images.length > 0
    ? product.images
    : [require("../../../assets/shop/images.jpg")];

  const visibleFaqs = showAllFaq
    ? product.faqs
    : product.faqs.slice(0, 4);

  const specificationIcons = ["✦", "⚡", "⌁", "◇", "✓"];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* 1. Product Image Gallery */}
          <View style={styles.heroContainer}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x / GALLERY_WIDTH
                );
                setActiveImage(index);
              }}
            >
              {galleryImages.map((image, index) => (
                <View
                  key={index}
                  style={{
                    width: GALLERY_WIDTH,
                    height: 260,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Image
                    source={image}
                    style={styles.heroImage}
                    resizeMode="contain"
                  />
                </View>
              ))}
            </ScrollView>
            </View>

            {/* Back and Share Controls */}
              <Pressable
                style={[styles.imageActionButton, styles.backButton]}
                onPress={handleBack}
              >
                <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
              </Pressable>

              <Pressable
                style={[styles.imageActionButton, styles.shareButton]}
                onPress={handleShare}
              >
                <Ionicons name="share-outline" size={22} color="#FFFFFF" />
              </Pressable>
  
          {/* Gallery Pagination Dots */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginTop: 12,
              gap: 7,
            }}
          >
            {galleryImages.map((_, index) => (
              <View
                key={index}
                style={{
                  width: activeImage === index ? 20 : 7,
                  height: 7,
                  borderRadius: 10,
                  backgroundColor:
                    activeImage === index ? "#39EF75" : "#52645A",
                }}
              />
            ))}
          </View>

          {/* 2. Product Information */}
          <View style={styles.productInfo}>
            <View style={styles.productTitleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{product.name}</Text>

                <Text style={styles.productSubtitle}>
                  {colors[selectedColor].name} | {product.power} |{" "}
                  {product.model}
                </Text>
              </View>

              <View style={styles.priceSection}>
                <Text style={styles.price}>{product.price}</Text>

                <Text style={styles.originalPrice}>
                  M.R.P. {product.originalPrice}
                </Text>
              </View>
            </View>

            <View style={styles.deliveryRow}>
              <View
                style={[
                  styles.availabilityBadge,
                  {
                    backgroundColor: product.availability
                      ? "rgba(54,233,130,0.14)"
                      : "rgba(255,98,92,0.14)",
                  },
                ]}
              >
                <View
                  style={[
                    styles.stockDot,
                    {
                      backgroundColor: product.availability
                        ? "#39EF86"
                        : "#FF625C",
                    },
                  ]}
                />

                <Text style={styles.availabilityText}>
                  {product.availability ? "In stock" : "Out of stock"}
                </Text>
              </View>

              <Text style={styles.deliveryText}>{product.delivery}</Text>
            </View>
          </View>

          {/* DELIVERY AND BENEFITS */}
          <View style={styles.section}>
            <BlurView intensity={30} tint="dark" style={styles.benefitsCard}>
              {[
                {
                  icon: "🚚",
                  title: product.benefits.delivery,
                  subtitle: "Delivery",
                },
                {
                  icon: "🛡",
                  title: product.benefits.replacement,
                  subtitle: "Replacement",
                },
                {
                  icon: "🎧",
                  title: product.benefits.support,
                  subtitle: "Support",
                },
                {
                  icon: "◇",
                  title: product.benefits.warranty,
                  subtitle: "Warranty",
                },
              ].map((item, index) => (
                <View
                  style={[
                    styles.benefitItem,
                    index === 3 && { borderRightWidth: 0 },
                  ]}
                  key={index}
                >
                  <Text style={styles.benefitIcon}>{item.icon}</Text>
                  <Text style={styles.benefitTitle}>{item.title}</Text>
                  <Text style={styles.benefitSubtitle}>{item.subtitle}</Text>
                </View>
              ))}
            </BlurView>
          </View>

          {/* 3. Offers and Savings Carousel */}
          <View style={styles.section}>
            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionTitle}>Offers and Savings</Text>

              <Text style={styles.viewAll}>View all</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={OFFER_CARD_WIDTH + OFFER_CARD_GAP}
              decelerationRate="fast"
              onMomentumScrollEnd={(event) => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x /
                    (OFFER_CARD_WIDTH + OFFER_CARD_GAP)
                );
                setActiveOffer(index);
              }}
            >
              {product.offers.map((offer) => (
                <BlurView
                  key={offer.id}
                  intensity={30}
                  tint="dark"
                  style={[
                    styles.offerCard,
                    {
                      width: OFFER_CARD_WIDTH,
                      marginRight: OFFER_CARD_GAP,
                    },
                  ]}
                >
                  <Text style={styles.offerIcon}>🎁</Text>

                  <View style={styles.offerContent}>
                    <Text style={styles.offerTitle}>
                      {offer.discount} - {offer.title}
                    </Text>

                    <Text style={styles.offerDescription}>
                      {offer.description}
                    </Text>

                    <Text
                      style={{
                        color: "#39EF75",
                        fontSize: 11,
                        marginTop: 5,
                      }}
                    >
                      {offer.paymentMethod}
                    </Text>
                  </View>
                </BlurView>
              ))}
            </ScrollView>

            {/* Offers Pagination Dots */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                gap: 7,
                marginTop: 14,
              }}
            >
              {product.offers.map((offer, index) => (
                <View
                  key={offer.id}
                  style={{
                    width: activeOffer === index ? 20 : 7,
                    height: 7,
                    borderRadius: 10,
                    backgroundColor:
                      activeOffer === index ? "#39EF75" : "#52645A",
                  }}
                />
              ))}
            </View>
          </View>

          {/* 4. Colour Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Colour</Text>

            <View style={styles.colorOptions}>
              {colors.map((color, index) => (
                <Pressable
                  key={color.name}
                  onPress={() => setSelectedColor(index)}
                  style={[
                    styles.colorOuter,
                    selectedColor === index && styles.selectedColor,
                  ]}
                >
                  <View
                    style={[
                      styles.colorCircle,
                      { backgroundColor: color.value },
                    ]}
                  />
                </Pressable>
              ))}
            </View>

            <Text style={styles.selectedColorText}>
              {colors[selectedColor].name}
            </Text>
          </View>

          {/* 5. Dynamic Specifications */}
          {/* SPECIFICATIONS DROPDOWN */}
          <View style={styles.section}>
            <View style={styles.specificationCard}>

              {/* Clickable Heading */}
              <Pressable
                style={styles.specHeader}
                onPress={() =>
                  setSpecificationsExpanded(!specificationsExpanded)
                }
              >
                <Text style={styles.specificationTitle}>
                  ⚙  Specifications
                </Text>

                <Text style={styles.specArrow}>
                  {specificationsExpanded ? "⌃" : "⌄"}
                </Text>
              </Pressable>

              {/* Expandable Content */}
              {specificationsExpanded && (
                <>
                  <View style={styles.specDivider} />

                  <View style={styles.specGrid}>
                    {product.specifications.map((specification, index) => {
                      const icons = ["⚡", "🔌", "◉", "✦", "✓"];

                      return (
                        <View style={styles.specItem} key={index}>
                          <Text style={styles.specIcon}>
                            {icons[index % icons.length]}
                          </Text>

                          <Text style={styles.specText}>
                            {specification}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </>
              )}

            </View>
          </View>
          {/* 8. What's in the Box */}
          <View style={styles.section}>
            <BlurView intensity={35} tint="dark" style={styles.boxCard}>
              <Text style={styles.sectionTitle}>What's in the box</Text>

              {product.boxItems.map((item, index) => (
                <Text style={styles.boxItem} key={index}>
                  {"• "}{item}
                </Text>
              ))}
            </BlurView>
          </View>

          {/* 9. FAQs */}
          <View style={styles.section}>
            <BlurView intensity={35} tint="dark" style={styles.faqCard}>
              <Text style={styles.sectionTitle}>FAQs</Text>

              {visibleFaqs.map((faq, index) => (
                <Pressable
                  key={index}
                  onPress={() =>
                    setExpandedFaq(expandedFaq === index ? null : index)
                  }
                  style={styles.faqItem}
                >
                  <View style={styles.faqQuestionRow}>
                    <Text style={styles.faqQuestion}>{faq.question}</Text>

                    <Text style={styles.faqArrow}>
                      {expandedFaq === index ? "⌃" : "⌄"}
                    </Text>
                  </View>

                  {expandedFaq === index && (
                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                  )}
                </Pressable>
              ))}

              {product.faqs.length > 4 && (
                <Pressable onPress={() => setShowAllFaq(!showAllFaq)}>
                  <Text style={styles.viewMore}>
                    {showAllFaq ? "View less" : "View more"}
                  </Text>
                </Pressable>
              )}
            </BlurView>
          </View>

          <View style={{ height: 90 }} />
        </ScrollView>
        
        {/* 10. Floating Rewards Button */}
        <Pressable style={styles.rewardsButton}>
          <BlurView intensity={50} tint="dark" style={styles.rewardsBlur}>
            <Text style={styles.rewardsText}>✦ Earn Rewards</Text>
          </BlurView>
        </Pressable>
      </View>

      {/* FIXED BOTTOM PURCHASE BAR */}
<View style={styles.purchaseBar}>
  {/* ADD TO CART */}
  <Pressable
    style={[
      styles.addToCartButton,
      !product.availability && { opacity: 0.5 },
    ]}
    disabled={!product.availability}
    onPress={async () => {
      const added = await addToCart(
        product,
        1,
        colors[selectedColor].name
      );
      if (!added) return;

      Alert.alert(
        "Added to Cart",
        `${product.name} has been added to your cart.`,
        [
          {
            text: "Continue Shopping",
            style: "cancel",
          },
          {
            text: "View Cart",
            onPress: () =>
              router.push("/Users/Shop/cart" as any),
          },
        ]
      );
    }}
  >
    <Text style={styles.cartButtonText}>
      🛒 Add to Cart
    </Text>
  </Pressable>

  {/* BUY NOW */}
  <Pressable
    style={[
      styles.buyNowButton,
      !product.availability && { opacity: 0.5 },
    ]}
    disabled={!product.availability}
    onPress={() => {
      if (!product.availability) {
        Alert.alert(
          "Unavailable",
          "This product is currently out of stock."
        );
        return;
      }

      router.push({
        pathname: "/Users/Shop/checkout" as any,
        params: {
          productId: product.id,
          mode: "buyNow",
          color: colors[selectedColor].name,
        },
      });
    }}
  >
    <Text style={styles.buyNowText}>
      Buy Now
    </Text>
  </Pressable>
</View>
</SafeAreaView>
  );
}
