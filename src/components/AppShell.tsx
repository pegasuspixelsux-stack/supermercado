"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { BottomNav } from "@/components/BottomNav";
import { CartBar } from "@/components/CartBar";
import { CartDrawer } from "@/components/CartDrawer";
import { NavDrawer } from "@/components/NavDrawer";
import { TopNav } from "@/components/TopNav";
import { WholesaleModal } from "@/components/WholesaleModal";

/** El login ocupa toda la pantalla y tiene su propio enlace "Volver al sitio". */
function Header() {
  const pathname = usePathname();
  return pathname === "/login" ? null : <TopNav home={pathname === "/"} />;
}

/** Reserva el alto de las barras flotantes para que no tapen contenido. */
function BarSpacer() {
  const { count } = useCart();
  if (usePathname() === "/login") return null;
  return <div aria-hidden className={count > 0 ? "h-[calc(var(--tabbar)+5rem)] md:h-24" : "h-[var(--tabbar)] md:h-0"} />;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* #page queda inerte mientras hay un panel abierto; los paneles se montan en body. */}
      {/* usePathname necesita Suspense en las rutas dinámicas. */}
      <div id="page">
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
