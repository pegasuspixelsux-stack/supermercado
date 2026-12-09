"use client";

import { useWholesale } from "@/context/WholesaleContext";
import { categories } from "@/data/products";
import { TabHeader } from "@/components/admin/ui";

const percent = (value: string) => Math.min(90, Math.max(0, Math.round(Number(value) || 0)));

export function TiersTab() {
  const { tiers, updateTier } = useWholesale();
  return (
    <section>
      <TabHeader title="Niveles de precios" />
      <p className="mb-4 text-sm text-muted">
        Los cambios se aplican al instante. Una categoría vacía usa el descuento base. Los precios fijos por producto se cargan al editar cada producto.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {tiers.map((t) => (
          <fieldset key={t.level} className="rounded-2xl box bg-surface p-4">
            <legend className="sr-only">Nivel {t.level}</legend>
            <div className="grid grid-cols-[1fr_6rem] gap-2">
              <label className="text-sm">
                Nombre
                <input aria-label={`Nombre del nivel ${t.level}`} value={t.name} onChange={(e) => updateTier(t.level, { name: e.target.value })} className="field" />
              </label>
              <label className="text-sm">
                Base %
                <input aria-label={`Descuento base del nivel ${t.level}`} inputMode="numeric" value={t.discount} onChange={(e) => updateTier(t.level, { discount: percent(e.target.value) })} className="field" />
              </label>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {categories.map((category) => (
                <label key={category} className="text-xs">
                  {category} %
                  <input
                    aria-label={`Descuento de ${category} en nivel ${t.level}`}
                    inputMode="numeric"
                    placeholder={String(t.discount)}
                    value={t.categoryDiscounts[category] ?? ""}
                    onChange={(e) => {
                      const next = { ...t.categoryDiscounts };
                      if (e.target.value === "") delete next[category];
                      else next[category] = percent(e.target.value);
                      updateTier(t.level, { categoryDiscounts: next });
                    }}
                    className="field"
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </section>
  );
}
