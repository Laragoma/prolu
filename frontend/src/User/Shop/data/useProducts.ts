import { useEffect, useState } from "react";
import { listProducts } from "../../../services/api/evFeatures";
import { products as local, type Product } from "./products";

// Pictures and descriptions are in the app. Price and stock come from the server.
export function useProducts(): Product[] {
  const [items, setItems] = useState(local);

  useEffect(() => {
    listProducts()
      .then((rows) =>
        setItems(
          local.map((product) => {
            const row = rows.find((r) => r.id === product.id);
            return row
              ? {
                  ...product,
                  price: `₹${row.price.toLocaleString("en-IN")}`,
                  originalPrice: row.originalPrice
                    ? `₹${row.originalPrice.toLocaleString("en-IN")}`
                    : product.originalPrice,
                  availability: row.availability,
                }
              : product;
          })
        )
      )
      .catch(() => {});
  }, []);

  return items;
}
