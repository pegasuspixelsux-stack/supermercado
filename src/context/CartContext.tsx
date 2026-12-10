"use client";

import { createContext, useContext, useMemo } from "react";
import { useCatalog } from "@/context/CatalogContext";
import { useWholesale } from "@/context/WholesaleContext";
import type { Product } from "@/data/products";
import { buyOptions, cartKey, optionPrice, type BuyOption } from "@/lib/options";
import { deliveryFor, taxFor, useCharges } from "@/lib/charges";
import { persisted } from "@/lib/persisted";

type Quantities = Record<string, number>;

const quantities = persisted<Quantities>("cart", {});

function setQuantity(key: string, quantity: number) {
  quantities.set((current) => {
    const next = { ...current };
    if (quantity > 0) next[key] = Math.min(quantity, 99);
    else delete next[key];
    return next;
  });
}

function add(productId: string, quantity = 1, optionId = "unit") {
  const key = cartKey(productId, optionId);
  setQuantity(key, (quantities.get()[key] ?? 0) + quantity);
}

const clear = () => quantities.set({});

/** true: el cliente retira en el local. Se recuerda entre visitas. */
const pickupStore = persisted<boolean>("pickup", false);
const setPickup = (pickup: boolean) => pickupStore.set(pickup);

export type CartLine = {
  key: string;
  product: Product;
  option: BuyOption;
  quantity: number;
  /** Ya incluye el precio mayorista si hay uno activo. */
  unitPrice: number;
  retailUnitPrice: number;
};

type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  /** IVA sobre los productos. */
  tax: number;
  taxRate: number;
  delivery: number;
  total: number;
  pickup: boolean;
  setPickup: typeof setPickup;
  add: typeof add;
  setQuantity: typeof setQuantity;
  clear: typeof clear;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const stored = quantities.useValue();
  const { products } = useCatalog();
  const { priceOf } = useWholesale();
  const pickup = pickupStore.useValue();
  const { taxRate, deliveryFee, freeDeliveryFrom } = useCharges();
  const value = useMemo<Cart>(() => {
    // Los productos eliminados o sin stock dejan de contar; precios siempre actuales.
    const lines = Object.entries(stored).flatMap(([key, quantity]) => {
      const [id, optionId = "unit"] = key.split("::");
      const product = products.find((p) => p.id === id && p.inStock);
      const option = product && buyOptions(product).find((o) => o.id === optionId);
      if (!product || !option) return [];
      return [{
        key,
        product,
        option,
        quantity,
        unitPrice: optionPrice(priceOf(product).finalPrice, option),
        retailUnitPrice: optionPrice(product.price, option),
      }];
    });
    const count = lines.reduce((sum, l) => sum + l.quantity, 0);
    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
    const charges = { taxRate, deliveryFee, freeDeliveryFrom };
    const tax = taxFor(subtotal, charges);
    const delivery = deliveryFor(subtotal, charges, pickup);
    return { lines, count, subtotal, tax, taxRate, delivery, total: subtotal + tax + delivery, pickup, setPickup, add, setQuantity, clear };
  }, [stored, products, priceOf, pickup, taxRate, deliveryFee, freeDeliveryFrom]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart debe usarse dentro de CartProvider");
  return cart;
}
