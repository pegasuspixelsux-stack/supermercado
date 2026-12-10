"use client";

import { useCart } from "@/context/CartContext";
import { useBrand } from "@/context/StoreConfigContext";

/** Última línea del pie. Su relleno inferior es el espacio de las barras fijas, así el amarillo del pie sigue hasta abajo sin corte. */
export function FooterBottom() {
  const { count } = useCart();
  const { name } = useBrand();
  return (
    <p className={`border-t border-ink/15 px-4 pt-4 text-center text-sm text-ink ${count > 0 ? "pb-[calc(var(--tabbar)+5rem)] md:pb-28" : "pb-[calc(var(--tabbar)+1rem)] md:pb-4"}`}>
      © 2026 {name}. Sitio de demostración con datos ficticios.
    </p>
  );
}
