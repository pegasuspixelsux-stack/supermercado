export const orderStatuses = ["Pendiente", "Preparando", "En Camino", "Entregado", "Cancelado"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export type OrderItem = { id: string; name: string; unit: string; price: number; quantity: number };

export type Order = {
  id: string;
  customer: string;
  phone: string;
  address: string;
  notes: string;
  items: OrderItem[];
  delivery: number;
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
