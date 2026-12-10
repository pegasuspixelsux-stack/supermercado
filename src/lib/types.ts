export const orderStatuses = ["Pendiente", "Preparando", "En Camino", "Entregado", "Cancelado"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

/** "Cuenta corriente" se ofrece solo a clientes con sesión iniciada. */
export const paymentMethods = ["Efectivo", "Tarjeta", "Cuenta corriente"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export type OrderItem = { id: string; name: string; unit: string; price: number; quantity: number };

export type Order = {
  id: string;
  customer: string;
  phone: string;
  address: string;
  notes: string;
  items: OrderItem[];
  delivery: number;
  /** IVA cobrado sobre los productos. Ausente en pedidos anteriores al IVA. */
  tax?: number;
  /** Porcentaje de IVA vigente al hacer el pedido. */
  taxRate?: number;
  /** true si el cliente retira en el local (sin envío). */
  pickup?: boolean;
  /** Cómo paga el cliente. */
  payment?: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  /** "phone" si lo cargó una persona de la tienda a pedido del cliente. */
  channel?: "web" | "phone";
  /** Repartidor asignado (id en drivers). */
  driverId?: string;
  /** Presente si el pedido lo hizo un mayorista, con el nivel aplicado. */
  wholesale?: { clientId: string; name: string; level: number; tierName: string };
};

export const roles = ["Admin", "Cliente", "Mayorista"] as const;
export type Role = (typeof roles)[number];

export type User = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: Role;
  /** Solo para la demo. Con autenticación real nunca se guarda el PIN en el cliente. */
  pin?: string;
  active: boolean;
};

export type Session = { userId: string; name: string; role: Role; phone: string };
