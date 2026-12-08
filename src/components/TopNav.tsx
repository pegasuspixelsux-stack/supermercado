"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Menu, ShoppingCart, Store, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { navLinks } from "@/data/store";
import { Logo } from "@/components/Logo";

function subscribeScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

export function TopNav({ home = false }: { home?: boolean }) {
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 8, () => false);
  const { count } = useCart();
  const { openCart, openMenu, openWholesale } = useUI();
  const { session } = useAuth();

  return (
    <header data-scrolled={scrolled} data-home={home} className="topbar sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4">
        <Logo compact />
        <nav aria-label="Principal" className="hidden md:flex lg:gap-1">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-lg px-2 py-2 text-sm font-medium hover:bg-current/10">
              {link.short}
            </Link>
          ))}
        </nav>
        <div className="flex gap-1">
          <button type="button" onClick={openWholesale} aria-label="Acceso Mayorista" className="press hidden size-11 place-items-center rounded-xl hover:bg-current/10 md:grid">
            <Store aria-hidden className="size-6" />
          </button>
          <Link
            href={session?.role === "Admin" ? "/dashboard" : "/login"}
            aria-label={session?.role === "Admin" ? "Panel Admin" : session ? "Mi cuenta" : "Iniciar Sesión"}
            className="press hidden size-11 place-items-center rounded-xl hover:bg-current/10 md:grid"
          >
            <UserRound aria-hidden className="size-6" />
          </Link>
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
          <button type="button" onClick={openMenu} aria-label="Abrir menú" className="press grid size-11 place-items-center rounded-xl hover:bg-current/10 md:hidden">
            <Menu aria-hidden className="size-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
