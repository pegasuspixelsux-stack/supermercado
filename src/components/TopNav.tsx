"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { LogOut, Menu, ShoppingCart, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { navLinks } from "@/data/store";
import { AccessMenu } from "@/components/AccessMenu";
import { Logo } from "@/components/Logo";

function subscribeScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

/** Sección de la portada que ocupa la parte alta de la pantalla, para marcarla en el menú. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState("");
  useEffect(() => {
    if (!enabled) return;
    const sections = navLinks.flatMap((l) => document.getElementById(l.href.slice(2)) ?? []);
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id));
        // La primera sección visible, en el orden de la página.
        setActive(sections.find((s) => seen.has(s.id))?.id ?? "");
      },
      { rootMargin: "-120px 0px -55% 0px" },
    );
    for (const s of sections) observer.observe(s);
    return () => observer.disconnect();
  }, [enabled]);
  return enabled ? active : "";
}

export function TopNav({ home = false, dashboard = false }: { home?: boolean; dashboard?: boolean }) {
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 8, () => false);
  const { count } = useCart();
  const { openCart, openMenu } = useUI();
  const { session, signOut } = useAuth();
  const active = useActiveSection(home);

  return (
    <header data-scrolled={scrolled} data-home={home} className="topbar sticky top-0 z-30">
      <div className={`mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 ${dashboard ? "md:grid md:grid-cols-[1fr_auto_1fr]" : ""}`}>
        <div className={dashboard ? "flex items-center md:min-w-0" : ""}>
          <div className={dashboard ? "md:hidden" : ""}><Logo compact /></div>
          {dashboard && session && (
            <p className="hidden max-w-80 truncate text-xl md:block" title={session.name}>
              Hola, <span className="font-semibold">{session.name.split(" ")[0]}</span>
            </p>
          )}
        </div>
        <nav aria-label="Principal" className="hidden md:flex lg:gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active === link.href.slice(2) ? "location" : undefined}
              className="rounded-lg px-2 py-2 text-sm font-medium underline-offset-[10px] hover:bg-current/10 aria-[current=location]:font-bold aria-[current=location]:underline aria-[current=location]:decoration-2"
            >
              {link.short}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 md:justify-self-end">
          {session && !dashboard && (
            <p className="mr-1 hidden max-w-40 truncate text-sm md:block" title={session.name}>
              Hola, <span className="font-medium">{session.name.split(" ")[0]}</span>
            </p>
          )}
          <AccessMenu />
          {session && (
            <Link
              href={session.role === "Admin" ? "/dashboard" : "/pedidos"}
              aria-label={session.role === "Admin" ? "Panel Admin" : "Mis pedidos"}
              className="press hidden size-11 place-items-center rounded-xl hover:bg-current/10 md:grid"
            >
              <UserRound aria-hidden className="size-6" />
            </Link>
          )}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}`}
            className="press relative grid size-11 place-items-center rounded-xl hover:bg-current/10"
          >
            <ShoppingCart aria-hidden className="size-6" />
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.4, bounce: 0.4 }}
                data-testid="cart-count"
                className="absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs tabular-nums"
              >
                {count}
              </motion.span>
            )}
          </button>
          {dashboard && session && (
            <button type="button" onClick={() => signOut()} aria-label="Cerrar sesión" className="press flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-medium whitespace-nowrap hover:bg-current/10 md:px-3">
              <LogOut aria-hidden className="size-5" />
              <span className="hidden md:inline">Cerrar sesión</span>
            </button>
          )}
          <button type="button" onClick={openMenu} aria-label="Abrir menú" className="press grid size-11 place-items-center rounded-xl hover:bg-current/10 md:hidden">
            <Menu aria-hidden className="size-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
