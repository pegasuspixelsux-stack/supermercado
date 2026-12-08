import type { Product } from "@/data/products";
import type { PriceTierConfig, WholesaleClient } from "@/data/tiers";

export type EffectivePrice = { retailPrice: number; finalPrice: number; hasDiscount: boolean };

/** Prioridad: precio fijo del producto, regla de categoría, descuento base del nivel. */
export function getEffectivePrice(
  product: Product,
  activeWholesaleClient: WholesaleClient | null,
  tierConfig: PriceTierConfig[],
): EffectivePrice {
  const retailPrice = product.price;
  let finalPrice = retailPrice;
  if (activeWholesaleClient) {
    const { level } = activeWholesaleClient;
    const tier = tierConfig.find((t) => t.level === level);
    const fixed = product.tierPrices?.[level];
    if (fixed !== undefined) finalPrice = fixed;
    else if (tier) {
      const discount = tier.categoryDiscounts[product.category] ?? tier.discount;
      finalPrice = Math.max(1, Math.round(retailPrice * (1 - discount / 100)));
    }
  }
  return { retailPrice, finalPrice, hasDiscount: finalPrice < retailPrice };
}
