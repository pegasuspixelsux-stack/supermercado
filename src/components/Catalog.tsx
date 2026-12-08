"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutGrid, List, SearchX, Square } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { useWholesale } from "@/context/WholesaleContext";
import { normalize } from "@/lib/format";
import { ProductCard, type View } from "@/components/ProductCard";
import type { Filter } from "@/components/Storefront";

const views = [
  { id: "list", label: "Vista de lista", icon: List },
  { id: "grid", label: "Vista en cuadrícula", icon: LayoutGrid },
  { id: "large", label: "Vista grande", icon: Square },
] as const;

const layouts: Record<View, string> = {
  list: "grid-cols-1 md:grid-cols-2 min-[85rem]:grid-cols-3",
  grid: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 min-[85rem]:grid-cols-6",
  large: "grid-cols-1 mx-auto max-w-xl",
};

export function Catalog({ query, category, onReset }: { query: string; category: Filter; onReset: () => void }) {
  const [view, setView] = useState<View>("grid");
  const { products } = useCatalog();
  const { client, tierName, signOut } = useWholesale();
  const q = normalize(query);
  const visible = products.filter(
    (p) => (category === "Todos" || p.category === category) && (!q || normalize(`${p.name} ${p.category}`).includes(q)),
  );

  return (
    <section id="catalogo" aria-labelledby="catalogo-titulo" className="mt-4">
      {client && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 rounded-2xl box bg-surface px-4 py-2">
          <p role="status" className="text-sm text-secondary">
            Modo Mayorista Activo: {client.name} ({tierName}) — Precios preferenciales aplicados
          </p>
          <button type="button" onClick={signOut} className="min-h-11 text-sm underline underline-offset-4">Salir</button>
        </div>
      )}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 id="catalogo-titulo" className="text-2xl leading-tight">
            {category === "Todos" ? "Catálogo" : category}
          </h2>
          <p role="status" className="text-sm text-muted">{visible.length} {visible.length === 1 ? "producto" : "productos"}</p>
        </div>
        <div role="group" aria-label="Cambiar vista" className="flex shrink-0 rounded-xl box bg-surface p-1">
          {views.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" aria-label={label} aria-pressed={view === id} onClick={() => setView(id)} className="press relative grid size-10 place-items-center rounded-lg">
              {view === id && (
                <motion.span layoutId="view-indicator" transition={{ type: "spring", duration: 0.35, bounce: 0.1 }} className="absolute inset-0 rounded-lg bg-white shadow-sm" />
              )}
              <Icon aria-hidden className="relative size-5" />
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl box bg-white px-6 py-12 text-center">
          <SearchX aria-hidden className="size-10 text-secondary" />
          <p className="">
            {query ? `No encontramos productos con “${query}”` : "No hay productos"}
            {category !== "Todos" && ` en ${category}`}.
          </p>
          <button type="button" onClick={onReset} className="press min-h-11 rounded-xl bg-primary text-on-primary hover:bg-primary-hover px-5">
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <ul data-view={view} className={`relative grid gap-3 ${layouts[view]}`}>
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} view={view} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
