import type { Category } from "@/data/products";
import { persisted } from "@/lib/persisted";

export type Offer = { category: Category; image: string; title: string; text: string };

// Cada oferta de fábrica repite un descuento que la tienda aplica de verdad (precio rebajado o pack/caja).
export const defaultOffers: Offer[] = [
  { category: "Frutas y Verduras", image: "/backgrounds/cosecha.jpg", title: "Frutas y verduras con 20% de descuento", text: "Frescas, de productores de la zona y solo por esta semana." },
  { category: "Lácteos", image: "/backgrounds/oferta-lacteos.jpg", title: "Leche por caja con 8% menos", text: "Llevá 12 litros y pagá menos cada uno." },
  { category: "Panadería", image: "/backgrounds/oferta-panaderia.jpg", title: "Medialunas en pack con 5% menos", text: "Seis paquetes para la merienda de toda la semana." },
  { category: "Bebidas", image: "/backgrounds/oferta-bebidas.jpg", title: "Bebidas por caja con 8% menos", text: "En pack de 6 ahorrás 5% y en caja de 12, 8%." },
  { category: "Carnicería", image: "/backgrounds/oferta-carniceria.jpg", title: "Cajón de asado con 8% menos", text: "Diez kilos para la parrillada del fin de semana." },
];

export const offersStore = persisted<Offer[]>("offers", defaultOffers);
