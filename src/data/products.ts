export const categories = ["Frutas y Verduras", "Lácteos", "Panadería", "Bebidas", "Carnicería", "Almacén"] as const;

export type Category = (typeof categories)[number];

export type IconKey =
  | "apple" | "banana" | "citrus" | "greens" | "carrot" | "grape" | "milk" | "glass" | "cheese" | "egg"
  | "wheat" | "croissant" | "cookie" | "soda" | "beer" | "wine" | "beef" | "drumstick" | "ham"
  | "soup" | "coffee" | "oil" | "nut" | "box";

/** Solo datos serializables: se guarda en localStorage y luego puede venir de una base. */
export type Product = {
  id: string;
  name: string;
  category: Category;
  unit: string;
  price: number;
  /** Precio anterior, solo si está en oferta. */
  was?: number;
  icon: IconKey;
  /** Ruta en /public. Si existe, reemplaza al ícono. */
  image?: string;
  inStock: boolean;
  description?: string;
  /** Precio exacto por nivel mayorista; pisa la regla de la categoría. */
  tierPrices?: { [tierLevel: number]: number };
};

const p = (
  id: string, name: string, category: Category, unit: string,
  price: number, icon: IconKey, was?: number,
): Product => ({ id, name, category, unit, price, icon, was, inStock: true });

export const seedProducts: Product[] = [
  p("banana", "Banana", "Frutas y Verduras", "1 kg", 79, "banana", 99),
  p("manzana", "Manzana roja", "Frutas y Verduras", "1 kg", 119, "apple", 149),
  p("naranja", "Naranja de jugo", "Frutas y Verduras", "2 kg", 127, "citrus", 159),
  p("lechuga", "Lechuga criolla", "Frutas y Verduras", "1 planta", 55, "greens", 69),
  p("zanahoria", "Zanahoria", "Frutas y Verduras", "1 kg", 47, "carrot", 59),
  p("uva", "Uva negra", "Frutas y Verduras", "500 g", 151, "grape", 189),
  p("leche", "Leche entera", "Lácteos", "1 L", 52, "milk"),
  p("yogur", "Yogur natural", "Lácteos", "900 g", 119, "glass"),
  p("queso", "Queso Colonia", "Lácteos", "500 g", 289, "cheese"),
  p("huevos", "Huevos de campo", "Lácteos", "12 unidades", 169, "egg"),
  p("pan", "Pan de campo", "Panadería", "700 g", 139, "wheat"),
  p("medialunas", "Medialunas de manteca", "Panadería", "6 unidades", 180, "croissant"),
  p("galletas", "Galletas de avena", "Panadería", "250 g", 115, "cookie"),
  p("agua", "Agua mineral sin gas", "Bebidas", "2 L", 65, "glass"),
  p("gaseosa", "Gaseosa cola", "Bebidas", "2,25 L", 155, "soda"),
  p("cerveza", "Cerveza rubia", "Bebidas", "1 L", 145, "beer"),
  p("vino", "Vino Tannat", "Bebidas", "750 ml", 320, "wine"),
  p("asado", "Asado de tira", "Carnicería", "1 kg", 430, "beef"),
  p("pollo", "Pata muslo de pollo", "Carnicería", "1 kg", 210, "drumstick"),
  p("jamon", "Jamón cocido", "Carnicería", "200 g", 165, "ham"),
  p("fideos", "Fideos tirabuzón", "Almacén", "500 g", 72, "soup"),
  p("cafe", "Café molido", "Almacén", "250 g", 260, "coffee"),
  p("aceite", "Aceite de oliva", "Almacén", "500 ml", 390, "oil"),
  p("frutos", "Mix de frutos secos", "Almacén", "200 g", 215, "nut"),
];

/** Textos de demostración por categoría, para productos sin descripción propia. */
export const categoryDescriptions: Record<Category, string> = {
  "Frutas y Verduras": "Se elige cada mañana. Conviene guardarlo en un lugar fresco y lavarlo antes de consumir.",
  "Lácteos": "Se mantiene refrigerado hasta la entrega. Guardalo en la heladera y revisá la fecha del envase.",
  "Panadería": "Del día. Se conserva mejor en bolsa de papel, a temperatura ambiente.",
  "Bebidas": "Guardala en un lugar fresco y sin sol directo. Servila bien fría.",
  "Carnicería": "Se prepara al armar tu pedido. Refrigerá al recibirlo y consumí pronto.",
  "Almacén": "Producto de despensa. Conservalo cerrado, en un lugar seco.",
};
