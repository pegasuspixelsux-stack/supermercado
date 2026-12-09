"use client";

import { useState } from "react";
import { FileUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { categories, type Product } from "@/data/products";
import { money, normalize } from "@/lib/format";
import { Drawer } from "@/components/Drawer";
import { ProductThumb } from "@/components/ProductThumb";
import { ImportProducts } from "@/components/admin/ImportProducts";
import { ProductForm } from "@/components/admin/ProductForm";
import { button, primaryButton, TabHeader, Toggle } from "@/components/admin/ui";

export function ProductsTab() {
  const { products, update, remove } = useCatalog();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [confirming, setConfirming] = useState("");
  const [importing, setImporting] = useState(false);
  const q = normalize(query);
  const rows = products.filter((p) => (category === "Todas" || p.category === category) && normalize(p.name).includes(q));

  return (
    <section>
      <TabHeader title="Productos">
        <div className="flex w-full gap-2 *:flex-1 *:justify-center sm:w-auto sm:*:flex-none">
        <button type="button" onClick={() => setImporting(true)} className={`${button} box flex items-center gap-2 bg-white text-secondary`}>
          <FileUp aria-hidden className="size-4" /> Agregar lista
        </button>
        <button type="button" onClick={() => setEditing("new")} className={`${primaryButton} flex items-center gap-2`}>
          <Plus aria-hidden className="size-4" /> Nuevo Producto
        </button>
        </div>
      </TabHeader>
      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_14rem]">
        <input type="search" aria-label="Buscar en productos" placeholder="Buscar producto" value={query} onChange={(e) => setQuery(e.target.value)} className="field" />
        <select aria-label="Filtrar por categoría" value={category} onChange={(e) => setCategory(e.target.value)} className="field">
          <option>Todas</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Una sola lista: tarjetas en móvil, filas tipo tabla desde lg. */}
      <ul className="space-y-2 lg:space-y-0 lg:divide-y lg:divide-line lg:rounded-2xl lg:bg-white">
        {rows.map((p, index) => (
          <li key={p.id} data-testid="admin-product" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl box bg-white p-3 lg:flex-nowrap lg:rounded-none lg:bg-transparent">
            <ProductThumb product={p} className="size-12" eager={index < 4} />
            <div className="min-w-0 flex-1">
              <p className="">{p.name}</p>
              <p className="text-sm text-muted">{p.category}, {p.unit}</p>
            </div>
            <p className="w-20 text-right price">{money(p.price)}</p>
            <div className="flex w-full items-center justify-between lg:w-auto lg:gap-3">
              <Toggle checked={p.inStock} onChange={() => update(p.id, { inStock: !p.inStock })} label={`Stock de ${p.name}`} on="En stock" off="Sin stock" />
              {confirming === p.id ? (
                <div className="flex gap-1">
                  <button type="button" onClick={() => remove(p.id)} className={`${button} bg-danger text-white`}>Eliminar</button>
                  <button type="button" onClick={() => setConfirming("")} className={button}>Cancelar</button>
                </div>
              ) : (
                <div className="flex gap-1">
                  <button type="button" onClick={() => setEditing(p)} aria-label={`Editar ${p.name}`} className="press grid size-11 place-items-center rounded-xl hover:bg-surface">
                    <Pencil aria-hidden className="size-4" />
                  </button>
                  <button type="button" onClick={() => setConfirming(p.id)} aria-label={`Eliminar ${p.name}`} className="press grid size-11 place-items-center rounded-xl text-danger hover:bg-surface">
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="rounded-2xl box bg-white p-6 text-center text-muted">Ningún producto coincide con la búsqueda.</p>}

      <Drawer open={importing} onClose={() => setImporting(false)} title="Agregar lista de productos">
        {/* Se vuelve a montar en cada apertura: sin vista previa vieja. */}
        {importing && <ImportProducts onDone={() => setImporting(false)} />}
      </Drawer>
      <Drawer open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Nuevo producto" : "Editar producto"}>
        <ProductForm product={editing === "new" || editing === null ? undefined : editing} onDone={() => setEditing(null)} />
      </Drawer>
    </section>
  );
}
