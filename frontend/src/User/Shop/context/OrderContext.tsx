
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { usePathname } from "expo-router";

import { getProductById } from "../data/products";
import { listOrders, placeOrderFromCart, type OrderRow } from "../../../services/api/evFeatures";

export interface Order {
  id: string;
  productId: string;
  productName: string;
  image: any;
  price: number;
  quantity: number;
  color: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  paymentMethod: string;
  status: "Placed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  createdAt: string;
}

interface OrderContextType {
  orders: Order[];
  loading: boolean;
  placeOrder: (details: Parameters<typeof placeOrderFromCart>[0]) => Promise<OrderRow>;
}

const OrderContext = createContext<OrderContextType | undefined>(
  undefined
);

// The screens show one card for each product in an order
const toOrders = (row: OrderRow): Order[] =>
  row.items.map((item, index) => ({
    id: `${row.orderId}-${index + 1}`,
    productId: item.productId,
    productName: item.productName,
    image: getProductById(item.productId)?.images[0],
    price: item.price,
    quantity: item.quantity,
    color: item.color || "Default",
    customerName: row.customerName,
    phone: row.phone,
    address: row.address,
    city: row.city,
    pincode: row.pincode,
    paymentMethod: "Payment pending",
    status: row.status as Order["status"],
    createdAt: new Date(row.createdAt * 1000).toISOString(),
  }));

export function OrderProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const pathname = usePathname();

  const load = () =>
    listOrders()
      .then((rows) => setOrders(rows.flatMap(toOrders)))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    if (/shop|order/i.test(pathname)) load();
  }, [pathname]);

  const placeOrder = async (details: Parameters<typeof placeOrderFromCart>[0]) => {
    const row = await placeOrderFromCart(details);
    await load();
    return row;
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        loading,
        placeOrder,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

// Access Order Context
export function useOrders() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error(
      "useOrders must be used inside OrderProvider"
    );
  }

  return context;
}
