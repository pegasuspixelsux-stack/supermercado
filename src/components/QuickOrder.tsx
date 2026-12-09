"use client";

import { Heart, RotateCcw } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { useData } from "@/context/DataContext";
import { useWholesale } from "@/context/WholesaleContext";
import { useFavorites } from "@/lib/favorites";
import { when } from "@/lib/format";
import { lastOrder, orderLines, resolveLine, type Lines } from "@/lib/quickOrder";

/** Carga favoritos o el último pedido en el carrito, que sigue editable antes de confirmar. */
export function QuickOrder({ message, onMessage }: { message: string; onMessage: (text: string) => void }) {
  const { client, tiers } = useWholesale();
  const { setQuantity } = useCart();
  const { products } = useCatalog();
  const { orders } = useData();
  const favorites = useFavorites(client?.id);
  if (!client) return null;

  const last = lastOrder(orders, client.id);
  const favoriteCount = Object.keys(favorites).length;

  function load(lines: Lines, what: string) {
    let loaded = 0;
    let skipped = 0;
    for (const [key, quantity] of Object.entries(lines)) {
      if (resolveLine(key, quantity, products, client, tiers)) {
        setQuantity(key, quantity);
        loaded++;
      } else skipped++;
    }
    onMessage(`${what}: ${loaded} ${loaded === 1 ? "producto cargado" : "productos cargados"}${skipped ? `, ${skipped} sin stock` : ""}. Revisá las cantidades antes de confirmar.`);
  }

  const action = "press flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl box bg-white px-3 text-sm text-secondary disabled:opacity-50";
  return (
    <section aria-label="Pedido rápido" className="mx-4 mt-4 rounded-2xl bg-surface p-3">
      <h3 className="mb-2 font-display text-base font-medium">Pedido rápido</h3>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={favoriteCount === 0} onClick={() => load(favorites, "Favoritos")} className={action}>
          <Heart aria-hidden className="size-4" /> Cargar favoritos ({favoriteCount})
        </button>
        <button type="button" disabled={!last} onClick={() => load(orderLines(last), "Último pedido")} className={action}>
          <RotateCcw aria-hidden className="size-4" /> Repetir último pedido
        </button>
      </div>
      {last && <p className="mt-1 text-xs text-muted">Último pedido: {last.id}, {when(last.createdAt)}</p>}
      {favoriteCount === 0 && <p className="mt-1 text-xs text-muted">Tocá el corazón en un producto para guardarlo con su cantidad.</p>}
      {message && <p role="status" className="mt-2 text-sm text-secondary">{message}</p>}
    </section>
  );
}
