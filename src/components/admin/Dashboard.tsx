"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useEffect } from "react";
import { motion } from "framer-motion";
import { ChartColumn, Columns3, Megaphone, Package, Tags, Truck, ShoppingBasket, PanelLeftClose, PanelLeftOpen, ReceiptText, BadgePercent, Settings, Store, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { store } from "@/data/store";
import { adminNavOpen as navOpen } from "@/lib/adminNav";
import { Kpis } from "@/components/admin/Kpis";
import { FleetTab } from "@/components/admin/FleetTab";
import { OffersTab } from "@/components/admin/OffersTab";
import { OrdersTab } from "@/components/admin/OrdersTab";
import { PipelineTab } from "@/components/admin/PipelineTab";
import { ProductsTab } from "@/components/admin/ProductsTab";
import { ReportsTab } from "@/components/admin/ReportsTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import { TiersTab } from "@/components/admin/TiersTab";
import { UsersTab } from "@/components/admin/UsersTab";
import { WholesaleTab } from "@/components/admin/WholesaleTab";

const tabs = [
  { id: "orders", label: "Pedidos", icon: ReceiptText, view: OrdersTab },
  { id: "pipeline", label: "Pipeline", icon: Columns3, view: PipelineTab },
  { id: "fleet", label: "Reparto", icon: Truck, view: FleetTab },
  { id: "products", label: "Productos", icon: Package, view: ProductsTab },
  { id: "users", label: "Usuarios", icon: Users, view: UsersTab },
  { id: "wholesale", label: "Mayoristas", icon: BadgePercent, view: WholesaleTab },
  { id: "tiers", label: "Niveles de precios", icon: Tags, view: TiersTab },
  { id: "reports", label: "Reportes", icon: ChartColumn, view: ReportsTab },
  { id: "offers", label: "Ofertas", icon: Megaphone, view: OffersTab },
  { id: "settings", label: "Configuración", icon: Settings, view: SettingsTab },
] as const;

export function Dashboard() {
  const open = navOpen.useValue();
  const { session, ready } = useAuth();
  const router = useRouter();
  const requested = useSearchParams().get("tab");
  const allowed = session?.role === "Admin";

  // Guardia solo de interfaz; con un backend real, validar en el servidor.
  useEffect(() => {
    if (ready && !allowed) router.replace(session ? "/pedidos" : "/?ingresar=admin");
  }, [ready, allowed, session, router]);

  if (!ready || !allowed) return <main className="min-h-[60dvh] p-6 text-muted">Verificando acceso…</main>;

  const tab = tabs.find((t) => t.id === requested) ?? tabs[0];
  const View = tab.view;
  const label = (text: string) => (open ? text : <span className="md:sr-only">{text}</span>);
  return (
    <div className="px-4 py-5 md:px-6">
      <aside className={`md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:flex-col md:rounded-r-2xl md:bg-linear-to-b ${open ? "md:w-[17.6rem]" : "md:w-[4.5rem]"} md:from-(--brand-deep) md:to-(--deep-dark) md:p-3 md:text-white md:shadow-[0_6px_18px_var(--shade-08)]`}>
        <div className={`flex items-center justify-between gap-2 ${open ? "" : "md:flex-col"}`}>
          <div className="min-w-0">
            <Link href="/" className="flex min-h-11 items-center gap-2">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-white">
                <ShoppingBasket aria-hidden className="size-5" />
              </span>
              <span className={`font-display text-[1.05rem] font-medium whitespace-nowrap ${open ? "" : "md:sr-only"}`}>{store.name}</span>
            </Link>
            
          </div>
          <button
            type="button"
            onClick={() => navOpen.set(!open)}
            aria-label={open ? "Contraer menú del panel" : "Expandir menú del panel"}
            aria-expanded={open}
            className="press hidden size-11 shrink-0 place-items-center rounded-2xl hover:bg-white/15 md:grid"
          >
            {open ? <PanelLeftClose aria-hidden className="size-5" /> : <PanelLeftOpen aria-hidden className="size-5" />}
          </button>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-secondary md:hidden">
            <Store aria-hidden className="size-5" /> Ver Tienda
          </Link>
        </div>
        <nav aria-label="Secciones del panel" className="no-scrollbar mt-2 flex gap-1 overflow-x-auto rounded-2xl box bg-surface p-1 md:flex-1 md:flex-col md:overflow-visible md:bg-transparent md:p-0 md:shadow-none">
          {tabs.map(({ id, label: text, icon: Icon }) => (
            <Fragment key={id}>
              {id === "settings" && (
                <>
                  <div aria-hidden className="mt-auto mb-1 hidden h-px bg-white/30 md:block" />
                  <Link href="/" aria-label="Ver Tienda" className={`hidden min-h-11 items-center gap-2 rounded-2xl px-3 text-sm hover:bg-white/15 md:flex ${open ? "" : "justify-center"}`}>
                    <Store aria-hidden className={open ? "size-4" : "size-5"} /> {label("Ver Tienda")}
                  </Link>
                </>
              )}
              <Link
                href={`/dashboard?tab=${id}`}
                replace
                scroll={false}
                aria-current={tab.id === id ? "page" : undefined}
                aria-label={text}
                className={`relative flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1.5 text-xs aria-[current=page]:text-white md:aria-[current=page]:text-ink md:min-h-11 md:flex-none md:flex-row md:gap-2 md:px-3 md:text-sm ${open ? "md:justify-start" : "md:justify-center"}`}
              >
                {tab.id === id && <motion.span layoutId="admin-tab" transition={{ type: "spring", duration: 0.35, bounce: 0.1 }} className="absolute inset-0 rounded-2xl bg-(--brand-deep) md:bg-(--sun)" />}
                <Icon aria-hidden className={`relative ${open ? "size-4" : "md:size-5"}`} />
                <span className={`relative ${open ? "" : "md:sr-only"}`}>{text}</span>
              </Link>
            </Fragment>
          ))}
        </nav>
      </aside>
      <main className="min-w-0">
        <h1 className="sr-only">Panel de administración: {tab.label}</h1>
        {tab.id === "orders" && <Kpis />}
        <View />
      </main>
    </div>
  );
}
