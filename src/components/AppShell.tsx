"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { BottomNav } from "@/components/BottomNav";
import { CartBar } from "@/components/CartBar";
import { CartDrawer } from "@/components/CartDrawer";
import { NavDrawer } from "@/components/NavDrawer";
import { adminNavOpen } from "@/lib/adminNav";
import { TopNav } from "@/components/TopNav";
import { WholesaleModal } from "@/components/WholesaleModal";

/** El login ocupa toda la pantalla y tiene su propio enlace "Volver al sitio". */
function Header() {
  const pathname = usePathname();
  return pathname === "/login" ? null : <TopNav home={pathname === "/"} dashboard={pathname === "/dashboard"} />;
}

/** En el panel el menú lateral ocupa toda la altura y la barra superior queda a su derecha. */
function AdminOffset() {
  const open = adminNavOpen.useValue();
  if (usePathname() !== "/dashboard") return null;
  return <style>{`@media (min-width: 48rem) { #page { padding-left: ${open ? "17.6rem" : "4.5rem"}; transition: padding-left 200ms ease; } }`}</style>;
}

/** Reserva el alto de las barras flotantes para que no tapen contenido. */
function BarSpacer() {
  const { count } = useCart();
  const pathname = usePathname();
  if (pathname === "/login") return null;
  // En la portada ese espacio lo pone el relleno del pie de página, para que el verde siga sin corte.
  if (pathname === "/") return null;
  return <div aria-hidden className={count > 0 ? "h-[calc(var(--tabbar)+5rem)] md:h-24" : "h-[var(--tabbar)] md:h-0"} />;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* #page queda inerte mientras hay un panel abierto; los paneles se montan en body. */}
      {/* usePathname necesita Suspense en las rutas dinámicas. */}
      <div id="page">
        <Suspense>
          <AdminOffset />
        </Suspense>
        <Suspense fallback={<div className="h-16" />}>
          <Header />
        </Suspense>
        {children}
        <Suspense>
          <BarSpacer />
        </Suspense>
        <CartBar />
        <Suspense>
          <BottomNav />
        </Suspense>
      </div>
      <CartDrawer />
      <NavDrawer />
      <WholesaleModal />
    </>
  );
}
