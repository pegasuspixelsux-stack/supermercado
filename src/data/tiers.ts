import type { Category } from "@/data/products";

export const tierLevels = [1, 2, 3, 4, 5] as const;
export type TierLevel = (typeof tierLevels)[number];

export type PriceTierConfig = {
  level: TierLevel;
  name: string;
  /** Descuento base (%) cuando la categoría no tiene regla propia. */
  discount: number;
  /** Descuento (%) específico por categoría. */
  categoryDiscounts: Partial<Record<Category, number>>;
};

export type WholesaleClient = {
  id: string;
  name: string;
  phone: string;
  /** Solo para la demo: con un backend real el PIN se guarda cifrado en el servidor. */
  pin: string;
  level: TierLevel;
  active: boolean;
};

export const seedTiers: PriceTierConfig[] = [
  { level: 1, name: "Nivel 1 - Bronce", discount: 5, categoryDiscounts: {} },
  { level: 2, name: "Nivel 2 - Plata", discount: 8, categoryDiscounts: {} },
  { level: 3, name: "Nivel 3 - Oro", discount: 12, categoryDiscounts: { Bebidas: 15 } },
  { level: 4, name: "Nivel 4 - Distribuidor", discount: 16, categoryDiscounts: { Bebidas: 20, "Almacén": 18 } },
  { level: 5, name: "Nivel 5 - VIP", discount: 20, categoryDiscounts: { Bebidas: 25, "Almacén": 22 } },
];

export const seedWholesaleClients: WholesaleClient[] = [
  { id: "w-kiosco", name: "Kiosco La Prueba", phone: "099 000 002", pin: "1234", level: 3, active: true },
  { id: "w-rotiseria", name: "Rotisería Ejemplo", phone: "099 000 004", pin: "5678", level: 1, active: true },
];

export const demoWholesale = { phone: seedWholesaleClients[0].phone, pin: seedWholesaleClients[0].pin };
