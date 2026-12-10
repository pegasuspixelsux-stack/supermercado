"use client";

import { store } from "@/data/store";
import { persisted } from "@/lib/persisted";

/** Cargos del pedido que se editan desde el panel: IVA y envío. */
export type Charges = {
  /** Porcentaje de IVA que se suma a los productos (22 = 22 %). */
  taxRate: number;
  /** Costo del envío a domicilio. 0 = envío siempre gratis. */
  deliveryFee: number;
  /** Desde este subtotal el envío es gratis. 0 = sin envío gratis por monto. */
  freeDeliveryFrom: number;
};

export const chargeDefaults: Charges = {
  taxRate: 22,
  deliveryFee: store.deliveryFee,
  freeDeliveryFrom: store.freeDeliveryFrom,
};

// Para Firestore: reemplazar por un documento (p. ej. config/charges), igual que la configuración de la tienda.
const chargesStore = persisted<Charges>("charges", chargeDefaults);

export const useCharges = (): Charges => ({ ...chargeDefaults, ...chargesStore.useValue() });

export const saveCharges = (charges: Charges) => chargesStore.set(charges);
export const restoreCharges = () => chargesStore.set(chargeDefaults);

/** IVA sobre el subtotal de productos, redondeado al peso. */
export const taxFor = (subtotal: number, c: Charges) => Math.round((subtotal * c.taxRate) / 100);

/** Costo de envío: nada si retira en el local, si el carrito está vacío o si alcanza el envío gratis. */
export function deliveryFor(subtotal: number, c: Charges, pickup = false) {
  if (pickup || subtotal === 0 || c.deliveryFee <= 0) return 0;
  if (c.freeDeliveryFrom > 0 && subtotal >= c.freeDeliveryFrom) return 0;
  return c.deliveryFee;
}
