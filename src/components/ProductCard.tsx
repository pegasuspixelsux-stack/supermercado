"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWholesale } from "@/context/WholesaleContext";
import type { Product } from "@/data/products";
import { money } from "@/lib/format";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ProductThumb } from "@/components/ProductThumb";

export type View = "list" | "grid" | "large";

/** Etiqueta de frescura: derivada de los datos actuales, sin campo nuevo guardado. */
export const freshness = (p: Product) =>
  p.category === "Frutas y Verduras" ? "Fresco" : ["huevos", "yogur"].includes(p.id) ? "Natural" : null;

const spring = { type: "spring", duration: 0.4, bounce: 0 } as const;

// forwardRef: AnimatePresence "popLayout" mide el nodo que sale.
export const ProductCard = forwardRef<HTMLLIElement, { product: Product; view: View; eager?: boolean }>(
  function ProductCard({ product, view, eager }, ref) {
    const { add, setQuantity, lines } = useCart();
    const { client, priceOf } = useWholesale();
    const price = priceOf(product);
    // Público: tachado solo si hay oferta. Mayorista: tachado el precio retail.
    const struck = client ? (price.hasDiscount ? price.retailPrice : undefined) : product.was;
    // El número es lo que ya hay en el carrito de la presentación base.
    const quantity = lines.find((l) => l.key === product.id)?.quantity ?? 0;
    const list = view === "list";
    const label = freshness(product);
    const href = `/producto/${product.id}`;

    // Señal visual: toda la tarjeta es el enlace.
    const arrow = (
      <span aria-hidden className="box grid size-11 shrink-0 place-items-center rounded-full bg-white text-secondary">
        <ArrowRight className="size-5" />
      </span>
    );

    return (
      <motion.li
        ref={ref}
        layout
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
        transition={spring}
        style={{ borderRadius: 16 }}
        className={`relative flex overflow-hidden box bg-white ${list ? "items-center gap-3 p-2" : "flex-col"}`}
      >
        <Link href={href} aria-label={`Ver detalle de ${product.name}`} className="absolute inset-0 z-[1] rounded-2xl focus-visible:-outline-offset-3" />
        {label && !list && (
          <span className="absolute top-2 left-2 z-10 rounded-2xl box bg-white px-2.5 py-0.5 text-xs text-secondary">{label}</span>
        )}
        {!list && (
          <div className="absolute top-2 right-2 z-10 flex gap-1">
            <FavoriteButton productKey={product.id} name={product.name} quantity={quantity || 1} />
            {arrow}
          </div>
        )}
        <motion.div layout transition={spring} className={list ? "size-20 shrink-0" : "w-full"}>
          <ProductThumb
              product={product}
              eager={eager}
              className={list ? "size-20" : "w-full"}
              iconClass={list ? "size-9" : view === "grid" ? "size-14" : "size-24"}
            />
        </motion.div>
        <div className={`flex min-w-0 flex-1 ${list ? "items-center gap-2" : "flex-col justify-between gap-2 p-3 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:content-between md:gap-x-3"}`}>
          <motion.div layout="position" transition={spring} className="min-w-0 flex-1">
            <h3 className={`mb-1 font-sans leading-snug ${view === "large" ? "text-xl" : "text-[0.95rem]"}`}>
              {product.name}
            </h3>
            <p className="mt-0.5 text-sm text-muted">{product.unit}</p>
            {list && <Price struck={struck} value={price.finalPrice} wholesale={Boolean(client)} />}
          </motion.div>
          {!list && (
            <motion.div layout="position" transition={spring} className="pt-2 md:pt-0 md:text-right md:[&_s]:mr-0 md:[&_s]:mb-1 md:[&_s]:block">
              <Price struck={struck} value={price.finalPrice} wholesale={Boolean(client)} large={view === "large"} />
              {client && price.hasDiscount && (
                <span className="mt-1 block w-fit rounded-2xl box bg-surface px-2 py-0.5 text-xs text-secondary md:ml-auto">
                  −{Math.round((1 - price.finalPrice / price.retailPrice) * 100)}% Nivel {client.level}
                </span>
              )}
            </motion.div>
          )}
          <motion.div layout="position" transition={spring} className={list ? "flex flex-col items-end gap-1" : "md:col-span-2"}>
            {list && (
              <div className="flex gap-1">
                <FavoriteButton productKey={product.id} name={product.name} quantity={quantity || 1} />
                {arrow}
              </div>
            )}
            {product.inStock ? (
              <div className={`relative z-10 flex items-center justify-between gap-1 rounded-2xl bg-surface p-1 ${list ? "w-36" : ""}`}>
                <button type="button" onClick={() => setQuantity(product.id, quantity - 1)} disabled={quantity === 0} aria-label={`Quitar uno de ${product.name} del pedido`} className="press grid size-10 shrink-0 place-items-center rounded-xl bg-white text-secondary disabled:opacity-40">
                  <Minus aria-hidden className="size-5" />
                </button>
                <output aria-label={`Cantidad de ${product.name}`} className="price min-w-0 flex-1 text-center text-lg">{quantity}</output>
                <button type="button" onClick={() => add(product.id)} aria-label={`Agregar ${product.name}`} className="press grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-on-primary hover:bg-primary-hover">
                  <Plus aria-hidden className="size-5" />
                </button>
              </div>
            ) : (
              <span className="grid h-11 place-items-center rounded-2xl bg-surface px-2 text-xs text-muted">Sin stock</span>
            )}
          </motion.div>
        </div>
      </motion.li>
    );
  },
);

export function Price({ struck, value, wholesale, large = false, strong = false }: { struck?: number; value: number; wholesale: boolean; large?: boolean; strong?: boolean }) {
  return (
    <p className="price leading-none">
      {struck !== undefined && (
        <s className="mr-1.5 text-xs text-muted">
          <span className="sr-only">Antes </span>
          {money(struck)}
        </s>
      )}
      <span className={`inline-block whitespace-nowrap ${large ? "text-3xl" : "text-lg"} ${wholesale ? "text-secondary" : ""} ${strong ? "font-bold!" : ""}`}>
        {money(value)}
      </span>
    </p>
  );
}
