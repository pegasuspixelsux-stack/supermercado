"use client";

import Link from "next/link";
import { LoginLink } from "@/components/LoginLink";
import { useCart } from "@/context/CartContext";
import { useBrand } from "@/context/StoreConfigContext";

/** Última línea del pie. Su relleno inferior es el espacio de las barras fijas, así el amarillo del pie sigue hasta abajo sin corte. */
export function FooterBottom() {
  const { count } = useCart();
  const { name } = useBrand();
  const link = "inline-flex min-h-11 items-center hover:underline";
  return (
    <div className={`border-t border-ink/15 px-4 pt-5 text-sm text-ink ${count > 0 ? "pb-[calc(var(--tabbar)+6rem)] md:pb-32" : "pb-[calc(var(--tabbar)+2rem)] md:pb-8"}`}>
      {/* Copyright a la izquierda y enlaces legales a la derecha; en móvil se apilan centrados. */}
      <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-x-8 gap-y-3 text-center md:flex-row md:justify-between md:text-left">
        <p className="py-2">© 2026 {name}. Sitio de demostración con datos ficticios.</p>
        <ul aria-label="Legales" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
          <li><Link href="/privacidad" className={link}>Política de privacidad</Link></li>
          <li><Link href="/datos" className={link}>Recolección de datos</Link></li>
          <li><a href="/productos/creditos.txt" className={link}>Créditos de las fotos</a></li>
          <li><LoginLink tab="admin" className={`${link} underline underline-offset-4`}>Iniciar sesión (Admin)</LoginLink></li>
        </ul>
      </div>
    </div>
  );
}
