
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Alert, Platform } from "react-native";
import { usePathname } from "expo-router";

import { getProductById, Product } from "../data/products";
import { getCart, setCartItem, type Cart } from "../../../services/api/evFeatures";

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  addToCart: (
    product: Product,
    quantity?: number,
    selectedColor?: string
  ) => Promise<boolean>;
  removeFromCart: (productId: string, selectedColor?: string) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    selectedColor?: string
  ) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const pathname = usePathname();

  const show = (cart: Cart) =>
    setCartItems(
      cart.items.map((row) => {
        const known = getProductById(row.productId);
        return {
          product: {
            ...(known ?? ({ id: row.productId, images: [], colorName: "" } as unknown as Product)),
            name: row.name,
            price: `₹${row.price.toLocaleString("en-IN")}`,
          },
          quantity: row.quantity,
          selectedColor: row.color || undefined,
        };
      })
    );

  // Load again whenever a shop page opens (the user may have just logged in)
  useEffect(() => {
    if (/shop/i.test(pathname)) getCart().then(show).catch(() => {});
  }, [pathname]);

  const save = (productId: string, quantity: number, color?: string) =>
    setCartItem(productId, quantity, color ?? "")
      .then((cart) => {
        show(cart);
        return true;
      })
      .catch((error) => {
        const text = error?.message ?? "Unable to update the cart.";
        // Alert does nothing on web
        if (Platform.OS === "web") (globalThis as any).alert(text);
        else Alert.alert("Cart", text);
        return false;
      });

  const quantityOf = (productId: string, color?: string) =>
    cartItems.find((item) => item.product.id === productId && item.selectedColor === color)
      ?.quantity ?? 0;

  const addToCart = (product: Product, quantity: number = 1, selectedColor?: string) => {
    if (!product.availability || quantity < 1) return Promise.resolve(false);
    return save(product.id, quantityOf(product.id, selectedColor) + quantity, selectedColor);
  };

  const removeFromCart = (productId: string, selectedColor?: string) => {
    save(productId, 0, selectedColor);
  };

  const updateQuantity = (productId: string, quantity: number, selectedColor?: string) => {
    save(productId, Math.max(0, quantity), selectedColor);
  };

  // The server empties the cart when an order is placed
  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
