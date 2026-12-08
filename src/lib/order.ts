import { store } from "@/data/store";
import { money } from "@/lib/format";
import type { Order, OrderItem } from "@/lib/types";

export const itemsTotal = (items: OrderItem[]) => items.reduce((sum, i) => sum + i.price * i.quantity, 0);

export const orderTotal = (order: Order) => itemsTotal(order.items) + order.delivery;

export const deliveryFor = (subtotal: number) =>
  subtotal === 0 || subtotal >= store.freeDeliveryFrom ? 0 : store.deliveryFee;

export function whatsappUrl(order: Order) {
  const text = [
    `Hola ${store.name}, soy ${order.customer}. Pedido ${order.id}:`,
    ...(order.wholesale ? [`Mayorista: ${order.wholesale.name} (${order.wholesale.tierName})`] : []),
    ...order.items.map((i) => `• ${i.quantity} x ${i.name} (${i.unit}): ${money(i.price * i.quantity)}`),
    `Envío: ${order.delivery ? money(order.delivery) : "gratis"}`,
    `Total: ${money(orderTotal(order))}`,
    `Dirección: ${order.address}`,
    ...(order.notes ? [`Notas: ${order.notes}`] : []),
  ].join("\n");
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(text)}`;
}

/**
 * Cuerpo de una preferencia de Mercado Pago Checkout Pro. Enviar desde un
 * Route Handler con el access token del servidor; nunca desde el navegador.
 * El servidor debe recalcular los precios a partir de cada id.
 */
export function checkoutProPreference(order: Order) {
  return {
    external_reference: order.id,
    items: order.items.map((i) => ({
      id: i.id,
      title: `${i.name} (${i.unit})`,
      quantity: i.quantity,
      unit_price: i.price,
      currency_id: store.currency,
    })),
    shipments: { cost: order.delivery, mode: "not_specified" },
  };
}
