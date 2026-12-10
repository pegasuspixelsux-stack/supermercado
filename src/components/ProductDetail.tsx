"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, Lock, Minus, Plus, Store, UserRound } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { useData } from "@/context/DataContext";
import { useUI } from "@/context/UIContext";
import { useWholesale } from "@/context/WholesaleContext";
import { categoryDescriptions, type Product } from "@/data/products";
import { money } from "@/lib/format";
import { guest } from "@/lib/guest";
import { buyOptions, cartKey, optionPrice } from "@/lib/options";
import { useHydrated } from "@/lib/persisted";
import { Price, ProductCard } from "@/components/ProductCard";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ProductThumb } from "@/components/ProductThumb";

type HistoryEntries = { currentEntry: { index: number }; entries: () => { index: number; url: string | null }[] };

/** Si venimos del inicio, volver por el historial conserva el desplazamiento y los filtros. */
function backToCatalog(event: React.MouseEvent) {
  const nav = (window as unknown as { navigation?: HistoryEntries }).navigation;
  if (!nav) return;
  const here = nav.currentEntry.index;
  const home = nav.entries().slice(0, here).reverse().find((e) => e.url && new URL(e.url).pathname === "/");
  if (!home) return;
  event.preventDefault();
  window.history.go(home.index - here);
}

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { products } = useCatalog();
  const hydrated = useHydrated();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <main className="mx-auto min-h-[60dvh] max-w-xl px-4 py-10 text-center">
        <p className="">{hydrated ? "Este producto ya no está disponible." : "Cargando producto…"}</p>
        <Link href="/#catalogo" className="mt-3 inline-flex min-h-11 items-center text-secondary underline">Volver al catálogo</Link>
      </main>
    );
  }
  // key: al pasar a otro producto, la cantidad y la presentación vuelven a empezar.
  return <Detail key={product.id} product={product} />;
}

function Detail({ product }: { product: Product }) {
  const { products } = useCatalog();
  const { orders } = useData();
  const { add } = useCart();
  const { client, tierName, priceOf } = useWholesale();
  const { openWholesale, openCart } = useUI();
  const asGuest = guest.useValue();
  const options = buyOptions(product);
  const [optionId, setOptionId] = useState("unit");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const option = options.find((o) => o.id === optionId) ?? options[0];
  const price = priceOf(product);
  const final = optionPrice(price.finalPrice, option);
  const retail = optionPrice(product.price, option);
  const unlocked = Boolean(client) || asGuest;

  // Frecuencia con la que otros productos aparecen en los mismos pedidos.
  const together = new Map<string, number>();
  for (const order of orders) {
    const ids = order.items.map((i) => i.id.split("::")[0]);
    if (ids.includes(product.id)) for (const other of ids) if (other !== product.id) together.set(other, (together.get(other) ?? 0) + 1);
  }
  const bought = [...together].sort((a, b) => b[1] - a[1]).flatMap(([id]) => products.find((p) => p.id === id) ?? []);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-4">
      <Link href="/" onClick={backToCatalog} className="inline-flex min-h-11 items-center gap-2 text-secondary">
        <ArrowLeft aria-hidden className="size-5" /> Volver al catálogo
      </Link>
      <div className="grid gap-5 md:grid-cols-2">
        <ProductThumb product={product} className="box w-full self-start" iconClass="size-2/5" eager />
        <div>
          <p className="w-fit rounded-2xl bg-surface px-3 py-1 text-sm text-secondary">{product.category}</p>
          <h1 className="mt-2 text-3xl font-semibold">{product.name}</h1>
          <p className="text-muted">{product.unit}</p>
          <p className="mt-3 leading-relaxed">{product.description ?? categoryDescriptions[product.category]}</p>
          <div className="mt-4">
            <Price struck={client ? (price.hasDiscount ? retail : undefined) : option.id === "unit" ? product.was : undefined} value={final} wholesale={Boolean(client)} strong={Boolean(client)} large />
            {option.id !== "unit" && <p className="mt-1 text-sm text-muted">{option.label}</p>}
            {client && <p className="text-sm text-secondary">Precio {tierName}</p>}
            {client && final < retail && (
              <p className="mt-1 w-fit rounded-2xl bg-surface px-3 py-1 text-sm text-secondary">
                Ahorrás {money(retail - final)} (−{Math.round((1 - final / retail) * 100)}%)
              </p>
            )}
          </div>

          <fieldset className="mt-5">
            <legend className="mb-2">¿Cómo querés comprar?</legend>
            <div className="grid grid-cols-3 gap-2">
              {options.map((o) => (
                <label key={o.id} className={`flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-2xl p-2 text-center has-focus-visible:outline-3 has-focus-visible:outline-secondary ${o.id === option.id ? "bg-surface ring-2 ring-secondary" : "box"}`}>
                  <input type="radio" name="option" value={o.id} checked={o.id === option.id} onChange={() => { setOptionId(o.id); setAdded(false); }} className="sr-only" />
                  <span className="text-sm">{o.label}</span>
                  <span className="price text-xs text-muted">{money(optionPrice(price.finalPrice, o))}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {!product.inStock ? (
            <p className="mt-5 rounded-2xl bg-surface p-4 text-muted">Sin stock por ahora.</p>
          ) : !unlocked ? (
            <section aria-labelledby="gate-title" className="mt-5 rounded-2xl box bg-surface p-4">
              <h2 id="gate-title" className="flex items-center gap-2 text-lg">
                <Lock aria-hidden className="size-5 text-secondary" /> Elegí cómo comprar
              </h2>
              <p className="text-sm text-muted">Con cuenta mayorista ves tus precios preferenciales.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={openWholesale} className="press flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-3 text-on-primary hover:bg-primary-hover">
                  <Store aria-hidden className="size-5" /> Soy mayorista
                </button>
                <button type="button" onClick={() => guest.set(true)} className="press flex min-h-12 items-center justify-center gap-2 rounded-2xl box bg-white px-3">
                  <UserRound aria-hidden className="size-5" /> Comprar como invitado
                </button>
              </div>
            </section>
          ) : (
            <div className="mt-5">
              <div className="space-y-3">
                {/* Contador y botón de agregar en una sola fila. */}
                <div className="flex items-stretch gap-2">
                  <div className="flex shrink-0 items-center rounded-2xl box bg-white">
                    <button type="button" aria-label="Restar cantidad" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="press grid size-12 place-items-center"><Minus aria-hidden className="size-4" /></button>
                    <span data-testid="detail-quantity" className="w-8 text-center tabular-nums">{quantity}</span>
                    <button type="button" aria-label="Sumar cantidad" onClick={() => setQuantity(Math.min(99, quantity + 1))} className="press grid size-12 place-items-center"><Plus aria-hidden className="size-4" /></button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      add(product.id, quantity, option.id);
                      setAdded(true);
                    }}
                    className="press flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-3 text-on-primary hover:bg-primary-hover"
                  >
                    Agregar al Carrito
                  </button>
                </div>
                <FavoriteButton productKey={cartKey(product.id, option.id)} name={product.name} quantity={quantity} className="w-full! rounded-2xl! gap-2 text-sm" />
              </div>
              {added && (
                <p role="status" className="mt-2 flex items-center gap-2 text-secondary">
                  <Check aria-hidden className="size-5" /> Agregado.
                  <button type="button" onClick={openCart} className="min-h-11 underline underline-offset-4">Ver carrito</button>
                </p>
              )}
              {!client && (
                <button type="button" onClick={openWholesale} className="mt-1 min-h-11 text-sm text-secondary underline underline-offset-4">
                  ¿Sos mayorista? Ingresá para ver tus precios
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <Rail title="Comprados junto con este" products={bought} />
      {related.length > 0 && (
        <section aria-label="Productos relacionados" className="mt-8">
          <h2 className="mb-3 text-xl">Productos relacionados</h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} view="grid" />)}
          </ul>
        </section>
      )}
    </main>
  );
}

/** Fila deslizable de productos. */
function Rail({ title, products }: { title: string; products: Product[] }) {
  const { client, priceOf } = useWholesale();
  if (products.length === 0) return null;
  return (
    <section aria-label={title} className="mt-8">
      <h2 className="mb-3 text-xl">{title}</h2>
      <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-1">
        {products.map((p) => (
          <li key={p.id} className="w-36 shrink-0 snap-start md:w-52">
            <Link href={`/producto/${p.id}`} className="press block overflow-hidden rounded-2xl box bg-white">
              <ProductThumb product={p} className="w-full" iconClass="size-12" />
              <div className="p-3">
                <p className="truncate text-sm">{p.name}</p>
                <p className="mb-1 text-xs text-muted">{p.unit}</p>
                <Price value={priceOf(p).finalPrice} wholesale={Boolean(client)} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
