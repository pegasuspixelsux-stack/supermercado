import { Truck } from "lucide-react";
import { store } from "@/data/store";
import { money } from "@/lib/format";

export function PromoBanner({ onShop }: { onShop: () => void }) {
  return (
    // El color de fondo es el extremo más oscuro del degradado (peor caso de contraste).
    <section
      id="ofertas"
      aria-labelledby="promo-titulo"
      className="mt-3 overflow-hidden rounded-3xl box bg-[#c9e2c0] bg-linear-to-br from-white via-surface to-[#c9e2c0] p-5 sm:flex sm:items-end sm:justify-between sm:gap-8 sm:p-8"
    >
      <div className="max-w-xl">
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-2xl box bg-white px-3 py-1 text-xs text-secondary">
          <Truck aria-hidden className="size-3.5 text-primary" /> EN CASA
        </p>
        <h1 id="promo-titulo" className="text-2xl text-secondary sm:text-4xl">
          Frutas y verduras con 20% de descuento
        </h1>
        <p className="mt-2 text-ink">
          Frescas, de productores de la zona y solo por esta semana. Envío gratis desde {money(store.freeDeliveryFrom)}.
        </p>
      </div>
      <button type="button" onClick={onShop} className="press mt-4 min-h-12 shrink-0 rounded-2xl bg-primary px-6 text-on-primary hover:bg-primary-hover sm:mt-0">
        Ver ofertas
      </button>
    </section>
  );
}
