import Image from "next/image";
import { Truck } from "lucide-react";
import { store } from "@/data/store";
import { money } from "@/lib/format";

export function PromoBanner({ onShop }: { onShop: () => void }) {
  return (
    <section
      id="ofertas"
      aria-labelledby="promo-titulo"
      // Cuadrado en móvil con el texto abajo a la izquierda. El fondo oscuro cubre la carga de la foto.
      className="on-dark box relative isolate mt-3 flex aspect-square flex-col items-start justify-end overflow-hidden rounded-3xl bg-ink p-5 text-white sm:aspect-auto sm:min-h-80 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:p-8"
    >
      <Image src="/backgrounds/cosecha.jpg" alt="" fill preload sizes="(min-width: 1440px) 1408px, 100vw" className="-z-10 object-cover" />
      {/* Velo oscuro: asegura el contraste del texto blanco sobre la foto. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/65 to-black/10 sm:bg-linear-to-tr sm:via-black/60" />
      <div className="max-w-xl">
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-2xl bg-white px-3 py-1 text-xs text-secondary">
          <Truck aria-hidden className="size-3.5 text-primary" /> EN CASA
        </p>
        <h1 id="promo-titulo" className="text-3xl text-white sm:text-4xl">
          Frutas y verduras con 20% de descuento
        </h1>
        <p className="mt-2">
          Frescas, de productores de la zona y solo por esta semana. Envío gratis desde {money(store.freeDeliveryFrom)}.
        </p>
      </div>
      <button type="button" onClick={onShop} className="press mt-4 min-h-12 shrink-0 rounded-2xl bg-primary px-6 text-on-primary hover:bg-primary-hover sm:mt-0">
        Ver ofertas
      </button>
    </section>
  );
}
