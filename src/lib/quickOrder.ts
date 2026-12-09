import type { Product } from "@/data/products";
import type { PriceTierConfig, WholesaleClient } from "@/data/tiers";
import { buyOptions, optionPrice, type BuyOption } from "@/lib/options";
import { getEffectivePrice } from "@/lib/pricing";
import type { Order } from "@/lib/types";

/** Clave del carrito y cantidad. */
export type Lines = Record<string, number>;

export type ResolvedLine = { key: string; product: Product; option: BuyOption; quantity: number; unitPrice: number };

/** El último pedido (sin cancelar) de un mayorista, listo para volver a cargar. */
export function lastOrder(orders: Order[], clientId: string) {
  return orders
    .filter((o) => o.wholesale?.clientId === clientId && o.status !== "Cancelado")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

export const orderLines = (order?: Order): Lines =>
  order ? Object.fromEntries(order.items.map((i) => [i.id, i.quantity])) : {};

/** Precio actual del nivel del cliente. Devuelve null si el producto ya no existe o no tiene stock. */
export function resolveLine(
  key: string,
  quantity: number,
  products: Product[],
  client: WholesaleClient | null,
  tiers: PriceTierConfig[],
): ResolvedLine | null {
  const [id, optionId = "unit"] = key.split("::");
  const product = products.find((p) => p.id === id && p.inStock);
  const option = product && buyOptions(product).find((o) => o.id === optionId);
  if (!product || !option) return null;
  return { key, product, option, quantity, unitPrice: optionPrice(getEffectivePrice(product, client, tiers).finalPrice, option) };
}
