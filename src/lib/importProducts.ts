import { categories, type Category, type IconKey, type Product } from "@/data/products";
import { tierLevels } from "@/data/tiers";
import { normalize } from "@/lib/format";

const defaultIcon: Record<Category, IconKey> = {
  "Frutas y Verduras": "apple", "Lácteos": "milk", "Panadería": "wheat",
  "Bebidas": "soda", "Carnicería": "beef", "Almacén": "box",
};

export type ImportPlan = {
  create: Omit<Product, "id">[];
  update: { id: string; patch: Partial<Product> }[];
  errors: string[];
};

const text = (cell: unknown) => (cell === null || cell === undefined ? "" : String(cell).trim());

/** Vacío = undefined; algo que no sea un entero positivo = NaN. Acepta "$U 1.200". */
function price(cell: unknown) {
  if (typeof cell === "number") return Number.isInteger(cell) && cell > 0 ? cell : NaN;
  const value = text(cell).replace(/^\$U?\s*/i, "");
  if (!value) return undefined;
  return /^(\d+|\d{1,3}(\.\d{3})+)$/.test(value) && /[1-9]/.test(value) ? Number(value.replace(/\./g, "")) : NaN;
}

/** Convierte las filas de la planilla (la primera es de títulos) en altas, cambios y errores. */
export function planImport(rows: unknown[][], products: Product[]): ImportPlan {
  const plan: ImportPlan = { create: [], update: [], errors: [] };
  const heads = (rows[0] ?? []).map((h) => normalize(text(h)));
  const missing = ["Nombre", "Categoría", "Presentación", "Precio"].filter((h) => !heads.includes(normalize(h)));
  if (missing.length) {
    plan.errors.push(`Faltan columnas: ${missing.join(", ")}. Usá la plantilla.`);
    return plan;
  }
  const seen = new Set<string>();

  rows.slice(1).forEach((row, index) => {
    if (row.every((cell) => !text(cell))) return;
    const cell = (title: string) => row[heads.indexOf(normalize(title))];
    const name = text(cell("Nombre"));
    const category = categories.find((c) => normalize(c) === normalize(text(cell("Categoría"))));
    const unit = text(cell("Presentación"));
    const value = price(cell("Precio"));
    const was = price(cell("Precio anterior"));
    const stock = normalize(text(cell("En stock")));
    const tiers = tierLevels.map((level) => [level, price(cell(`Precio nivel ${level}`))] as const);

    const problems = [
      name.length < 2 && "falta el nombre",
      seen.has(normalize(name)) && "nombre repetido en el archivo",
      !category && "categoría no válida",
      !unit && "falta la presentación",
      !value && "precio no válido",
      was !== undefined && !(was > (value ?? 0)) && "el precio anterior debe ser mayor que el precio",
      !["", "si", "no"].includes(stock) && "En stock debe ser Sí o No",
      tiers.some(([, p]) => Number.isNaN(p)) && "precio por nivel no válido",
    ].filter(Boolean);
    if (problems.length || !category || !value) {
      plan.errors.push(`Fila ${index + 2}: ${problems.join(", ")}.`);
      return;
    }
    seen.add(normalize(name));

    // Las celdas opcionales vacías no pisan lo que el producto ya tiene.
    const fixed = tiers.filter(([, p]) => p !== undefined);
    const description = text(cell("Descripción"));
    const data = {
      name, category, unit, price: value, was,
      ...(stock && { inStock: stock === "si" }),
      ...(description && { description }),
      ...(fixed.length > 0 && { tierPrices: Object.fromEntries(fixed) as Record<number, number> }),
    };
    const existing = products.find((p) => normalize(p.name) === normalize(name));
    if (existing) plan.update.push({ id: existing.id, patch: data });
    else plan.create.push({ inStock: true, ...data, icon: defaultIcon[category] });
  });

  return plan;
}
