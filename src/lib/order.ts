import { store } from "@/data/store";
import { money } from "@/lib/format";
import type { Order, OrderItem } from "@/lib/types";

export const itemsTotal = (items: OrderItem[]) => items.reduce((sum, i) => sum + i.price * i.quantity, 0);

export const orderTotal = (order: Order) => itemsTotal(order.items) + (order.tax ?? 0) + order.delivery;

/** Texto de la línea de envío: retiro, gratis o el costo. */
export const deliveryLabel = (order: Pick<Order, "pickup" | "delivery">) =>
  order.pickup ? "Retiro en el local" : order.delivery ? money(order.delivery) : "Gratis";

/** `storeName`: el nombre configurado en el panel, si lo hay. */
export function whatsappUrl(order: Order, storeName: string = store.name) {
  const text = [
    `Hola ${storeName}, soy ${order.customer}. Pedido ${order.id}:`,
    ...(order.wholesale ? [`Mayorista: ${order.wholesale.name} (${order.wholesale.tierName})`] : []),
    ...order.items.map((i) => `• ${i.quantity} x ${i.name} (${i.unit}): ${money(i.price * i.quantity)}`),
    `Subtotal: ${money(itemsTotal(order.items))}`,
    ...(order.tax ? [`IVA (${order.taxRate ?? ""}%): ${money(order.tax)}`] : []),
    `Envío: ${deliveryLabel(order)}`,
    `Total: ${money(orderTotal(order))}`,
    ...(order.payment ? [`Pago: ${order.payment}`] : []),
    order.pickup ? `Retira en: ${store.address}` : `Dirección: ${order.address}`,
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
    items: [
      ...order.items.map((i) => ({
        id: i.id,
        title: `${i.name} (${i.unit})`,
        quantity: i.quantity,
        unit_price: i.price,
        currency_id: store.currency,
      })),
      // El IVA va como un ítem más para que el total cobrado coincida con el del pedido.
      ...(order.tax ? [{ id: "iva", title: `IVA ${order.taxRate ?? ""}%`, quantity: 1, unit_price: order.tax, currency_id: store.currency }] : []),
    ],
    shipments: { cost: order.delivery, mode: "not_specified" },
  };
}
