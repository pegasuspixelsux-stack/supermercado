"use client";

import { useState } from "react";
import { useCatalog } from "@/context/CatalogContext";
import { categories, type Category, type IconKey, type Product } from "@/data/products";
import { tierLevels } from "@/data/tiers";
import { primaryButton } from "@/components/admin/ui";

const defaultIcon: Record<Category, IconKey> = {
  "Frutas y Verduras": "apple", "Lácteos": "milk", "Panadería": "wheat",
  "Bebidas": "glass", "Carnicería": "beef", "Almacén": "box",
};

export function ProductForm({ product, onDone }: { product?: Product; onDone: () => void }) {
  const { create, update } = useCatalog();
  const [form, setForm] = useState({
    name: product?.name ?? "",
    category: product?.category ?? categories[0],
    unit: product?.unit ?? "",
    price: product ? String(product.price) : "",
  });
  const [fixed, setFixed] = useState<string[]>(() => tierLevels.map((l) => String(product?.tierPrices?.[l] ?? "")));
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const price = Number(form.price);
    if (!form.name.trim() || !form.unit.trim()) return setError("Completá el nombre y la unidad.");
    if (!Number.isInteger(price) || price <= 0) return setError("El precio debe ser un número entero mayor que 0.");
    if (fixed.some((v) => v !== "" && !(Number.isInteger(Number(v)) && Number(v) > 0))) return setError("Los precios por nivel deben ser enteros mayores que 0, o quedar vacíos.");
    const entries = tierLevels.flatMap((level, i) => (fixed[i] === "" ? [] : [[level, Number(fixed[i])]]));
    const tierPrices = entries.length ? Object.fromEntries(entries) : undefined;
    const data = { name: form.name.trim(), category: form.category, unit: form.unit.trim(), price, tierPrices };
    if (product) {
      // Un precio anterior menor o igual al nuevo ya no es una oferta.
      update(product.id, {
        ...data,
        was: product.was && product.was > price ? product.was : undefined,
        icon: form.category === product.category ? product.icon : defaultIcon[form.category],
      });
    } else create({ ...data, icon: defaultIcon[form.category], inStock: true });
    onDone();
  }

  const text = (key: "name" | "unit" | "price", label: string, numeric = false) => (
    <div>
      <label htmlFor={`product-${key}`} className="mb-1 block">{label}</label>
      <input id={`product-${key}`} inputMode={numeric ? "numeric" : undefined} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="field" />
    </div>
  );

  return (
    <form noValidate onSubmit={submit} className="space-y-4 overflow-y-auto p-5">
      {text("name", "Nombre")}
      <div>
        <label htmlFor="product-category" className="mb-1 block">Categoría</label>
        <select id="product-category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })} className="field">
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {text("unit", "Unidad (ej. 1 kg)")}
      {text("price", "Precio ($U)", true)}
      <fieldset>
        <legend className="mb-1">Precio fijo por nivel (opcional)</legend>
        <div className="grid grid-cols-5 gap-2">
          {tierLevels.map((level, i) => (
            <label key={level} className="text-xs">
              Nivel {level}
              <input aria-label={`Precio fijo nivel ${level}`} inputMode="numeric" value={fixed[i]} onChange={(e) => setFixed(fixed.map((v, j) => (j === i ? e.target.value : v)))} className="field px-1!" />
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      <button type="submit" className={`${primaryButton} w-full`}>{product ? "Guardar cambios" : "Crear producto"}</button>
    </form>
  );
}
