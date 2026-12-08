"use client";

import { createContext, useContext, useMemo } from "react";
import { seedProducts, type Product } from "@/data/products";
import type { ImportPlan } from "@/lib/importProducts";
import { persisted } from "@/lib/persisted";

const products = persisted<Product[]>("products", seedProducts);

export type ProductInput = Omit<Product, "id">;

const actions = {
  create: (input: ProductInput) => products.set((all) => [{ ...input, id: crypto.randomUUID() }, ...all]),
  update: (id: string, patch: Partial<ProductInput>) =>
    products.set((all) => all.map((p) => (p.id === id ? { ...p, ...patch } : p))),
  /** Altas y cambios de una planilla, en una sola escritura. */
  importMany: ({ create, update }: Pick<ImportPlan, "create" | "update">) =>
    products.set((all) => [
      ...create.map((input) => ({ ...input, id: crypto.randomUUID() })),
      ...all.map((p) => ({ ...p, ...update.find((u) => u.id === p.id)?.patch })),
    ]),
  remove: (id: string) => products.set((all) => all.filter((p) => p.id !== id)),
};

const CatalogContext = createContext<({ products: Product[] } & typeof actions) | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const list = products.useValue();
  const value = useMemo(() => ({ products: list, ...actions }), [list]);
  return <CatalogContext value={value}>{children}</CatalogContext>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error("useCatalog debe usarse dentro de CatalogProvider");
  return context;
}
