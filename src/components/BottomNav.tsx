"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { House, LayoutGrid, ReceiptText, Search, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { focusSearch, requestSearch } from "@/components/SearchBar";

const tab = "press flex h-16 rounded-xl flex-col items-center justify-center gap-1 text-[0.72rem]";

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { session } = useAuth();
  const admin = session?.role === "Admin";
  const tone = (active: boolean) => `${tab} relative ${active ? "text-secondary" : "text-muted"} ${active ? "after:absolute after:top-0 after:h-1 after:w-8 after:rounded-b-full after:bg-primary [&_svg]:text-primary" : ""}`;
  const current = (active: boolean) => (active ? ("page" as const) : undefined);

  const items = [
    { label: "Inicio", href: "/", icon: House, active: pathname === "/" },
    { label: "Catálogo", href: "/#catalogo", icon: LayoutGrid, active: false },
  ];
  const trailing = [
    { label: "Pedidos", href: admin ? "/dashboard?tab=orders" : "/pedidos", icon: ReceiptText, active: pathname === "/pedidos" },
    { label: "Cuenta", href: admin ? "/dashboard" : "/login", icon: UserRound, active: pathname === "/login" || pathname === "/dashboard" },
  ];

  const link = ({ label, href, icon: Icon, active }: (typeof items)[number]) => (
    <li key={label}>
      <Link href={href} aria-current={current(active)} className={tone(active)}>
        <Icon aria-hidden className="size-6" strokeWidth={active ? 2.4 : 1.8} />
        {label}
      </Link>
    </li>
  );

  return (
    <nav aria-label="Accesos rápidos" className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-xl glass-light rounded-2xl px-1 md:hidden">
      <ul className="grid grid-cols-5">
        {items.map(link)}
        <li>
          <button
            type="button"
            className={`${tone(false)} w-full`}
            onClick={() => {
              // Enfocar dentro del gesto para que iOS abra el teclado.
              if (pathname === "/") focusSearch();
              else {
                requestSearch();
                router.push("/");
              }
            }}
          >
            <Search aria-hidden className="size-6" strokeWidth={1.8} />
            Buscar
          </button>
        </li>
        {trailing.map(link)}
      </ul>
    </nav>
  );
}
