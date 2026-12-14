import React from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  ImageSourcePropType,
} from "react-native";

import { styles } from "./ProductCard.styles";

interface ProductCardProps {
  name: string;
  price: string;
  originalPrice: string;
  power: string;
  availability: boolean;
  colorName: string;
  image: ImageSourcePropType;
  onPress: () => void;
}

export default function ProductCard({
  name,
  price,
  originalPrice,
  power,
  availability,
  colorName,
  image,
  onPress,
}: ProductCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      {/* Product Image */}
      <View style={styles.imageContainer}>
        <Image
          source={image}
          style={styles.productImage}
          resizeMode="contain"
        />

        {!availability && (
          <View style={styles.overlay}>
            <Text style={styles.stockText}>
              out of stock
            </Text>
          </View>
        )}
      </View>

      {/* Product Details */}
      <View style={styles.details}>
        <View style={styles.headerRow}>
          <View style={styles.leftInfo}>
            <Text style={styles.productName}>
              {name}
            </Text>

            <Text style={styles.power}>
              {power}
            </Text>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              {price}
            </Text>

            <Text style={styles.originalPrice}>
              {originalPrice}
            </Text>
          </View>
        </View>

        {/* Stock Status */}
        <View style={styles.stockContainer}>
          <View
            style={[
              styles.stockDot,
              {
                backgroundColor: availability
                  ? "#36E982"
                  : "#FF625C",
              },
            ]}
          />

          <Text style={styles.stockTextSmall}>
            {availability ? "In Stock" : "Out of Stock"}
          </Text>
        </View>

        {/* Product Color */}
        <View style={styles.colorRow}>
          <View style={styles.blackCircle} />

          <Text style={styles.colorText}>
            {colorName}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}