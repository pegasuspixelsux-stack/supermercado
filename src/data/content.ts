import { store } from "@/data/store";
import { money } from "@/lib/format";

export type Entry = { id: string; title: string; body: string[] };

export const policies: Entry[] = [
  {
    id: "envios",
    title: "Envíos y Zonas de Entrega",
    body: [
      "Repartimos de lunes a sábado de 10:00 a 20:00, y los domingos de 10:00 a 13:00.",
      "Zonas de cobertura: Barrio Demo, Centro, Villa Ejemplo y Parque Modelo.",
      `Pedido mínimo: ${money(store.minimumOrder)}. El envío cuesta ${money(store.deliveryFee)} y es gratis desde ${money(store.freeDeliveryFrom)}.`,
    ],
  },
  {
    id: "pagos",
    title: "Medios de Pago y Promociones Bancarias",
    body: [
      "Aceptamos tarjetas de débito y crédito, Mercado Pago y efectivo contra entrega.",
      "Martes: 15% de reintegro con débito de Banco Demo.",
      "Jueves: 3 cuotas sin recargo con crédito de Banco Ejemplo.",
      "Promociones ilustrativas para esta demostración.",
    ],
  },
  {
    id: "frescura",
    title: "Política de Frescura y Cambios",
    body: [
      "Si un producto fresco no llega en buen estado, te lo cambiamos o te devolvemos el dinero.",
      "Avisanos dentro de las 24 horas de la entrega, con una foto del producto.",
      "Los productos envasados se cambian hasta 10 días después, cerrados y con el comprobante.",
    ],
  },
];

export const faqs: Entry[] = [
  { id: "corte", title: "¿Hasta qué hora puedo pedir para recibir hoy?", body: ["Los pedidos confirmados antes de las 15:00 salen el mismo día. Después de esa hora llegan al día siguiente."] },
  { id: "minimo", title: "¿Hay un pedido mínimo?", body: [`Sí, ${money(store.minimumOrder)}. Desde ${money(store.freeDeliveryFrom)} el envío es gratis.`] },
  { id: "seguimiento", title: "¿Cómo sigo mi pedido?", body: ["En la pestaña Pedidos ves el estado de cada compra, desde Pendiente hasta Entregado."] },
  { id: "reemplazos", title: "¿Qué pasa si falta un producto?", body: ["Te proponemos un reemplazo similar antes de enviarlo. Si no te sirve, lo quitamos y no se cobra."] },
  { id: "factura", title: "¿Emiten factura?", body: ["Sí. Emitimos e-Ticket a consumidor final y e-Factura si nos pasás tu RUT al hacer el pedido."] },
];
