import type { Product } from "@/data/products";

/** Presentación de compra: cuántas unidades base incluye y su rebaja por volumen. */
export type BuyOption = { id: string; label: string; factor: number; off: number };

/** Valores de demostración, derivados de la unidad del producto. */
export function buyOptions(product: Product): BuyOption[] {
  const base: BuyOption = { id: "unit", label: product.unit, factor: 1, off: 0 };
  const weight = product.unit.match(/^(\d+)\s*(kg|g)$/);
  if (weight) {
    const kilos = Number(weight[1]) / (weight[2] === "g" ? 1000 : 1);
    return [
      base,
      ...(kilos === 1 ? [] : [{ id: "kilo", label: "Por kilo", factor: 1 / kilos, off: 0 }]),
      { id: "case", label: "Cajón 10 kg", factor: 10 / kilos, off: 0.08 },
    ];
  }
  return [base, { id: "pack", label: "Pack x6", factor: 6, off: 0.05 }, { id: "case", label: "Caja x12", factor: 12, off: 0.08 }];
}

export const optionPrice = (unitPrice: number, option: BuyOption) =>
  Math.max(1, Math.round(unitPrice * option.factor * (1 - option.off)));

/** La presentación base usa el id del producto, para no romper carritos guardados. */
export const cartKey = (productId: string, optionId: string) =>
  optionId === "unit" ? productId : `${productId}::${optionId}`;
