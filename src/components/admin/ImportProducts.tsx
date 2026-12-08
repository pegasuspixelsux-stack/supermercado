"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { readSheet } from "read-excel-file/browser";
import { useCatalog } from "@/context/CatalogContext";
import { money } from "@/lib/format";
import { planImport, type ImportPlan } from "@/lib/importProducts";
import { primaryButton } from "@/components/admin/ui";

export function ImportProducts({ onDone }: { onDone: () => void }) {
  const { products, importMany } = useCatalog();
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [error, setError] = useState("");

  async function read(file: File | undefined) {
    setPlan(null);
    setError("");
    if (!file) return;
    if (file.size > 2_000_000) return setError("El archivo supera los 2 MB.");
    try {
      setPlan(planImport(await readSheet(file), products));
    } catch {
      setError("No se pudo leer el archivo. Tiene que ser un Excel .xlsx.");
    }
  }

  const total = plan ? plan.create.length + plan.update.length : 0;
  const preview = plan ? [
    ...plan.create.map((p) => ({ name: p.name, price: p.price, tag: "Nuevo" })),
    ...plan.update.map((u) => ({ name: u.patch.name!, price: u.patch.price!, tag: "Se actualiza" })),
  ] : [];

  return (
    <div className="space-y-4 overflow-y-auto p-5">
      <p>1. Descargá la plantilla y completá una fila por producto.</p>
      <a href="/plantillas/productos.xlsx" download="plantilla-productos.xlsx" className="box press flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white text-secondary">
        <Download aria-hidden className="size-5" /> Descargar plantilla
      </a>
      <div>
        <label htmlFor="import-file" className="mb-1 block">2. Subí tu archivo Excel (.xlsx)</label>
        <input
          id="import-file"
          type="file"
          accept=".xlsx"
          onChange={(e) => {
            read(e.target.files?.[0]);
            e.target.value = ""; // permite volver a elegir el mismo archivo corregido
          }}
          className="field"
        />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {plan && (
        <>
          <p role="status">3. Revisá: {plan.create.length} nuevos, {plan.update.length} a actualizar, {plan.errors.length} con errores.</p>
          {plan.errors.length > 0 && (
            <ul className="space-y-1 text-sm text-danger">
              {plan.errors.map((message) => <li key={message}>{message}</li>)}
            </ul>
          )}
          <ul className="divide-y divide-line text-sm">
            {preview.map((row) => (
              <li key={row.name} className="flex justify-between gap-3 py-2">
                <span>{row.name} <span className="text-muted">({row.tag})</span></span>
                <span className="price">{money(row.price)}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={total === 0}
            onClick={() => {
              if (importMany(plan)) onDone();
              else setError("No hay espacio en el navegador para guardar los productos.");
            }}
            className={`${primaryButton} w-full disabled:opacity-60`}
          >
            Importar {total} {total === 1 ? "producto" : "productos"}
          </button>
        </>
      )}
    </div>
  );
}
