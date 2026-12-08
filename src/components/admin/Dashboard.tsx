"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Package, ReceiptText, BadgePercent, Settings, Store, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCatalog } from "@/context/CatalogContext";
import { useData } from "@/context/DataContext";
import { money } from "@/lib/format";
import { orderTotal } from "@/lib/order";
import { OrdersTab } from "@/components/admin/OrdersTab";
import { ProductsTab } from "@/components/admin/ProductsTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import { UsersTab } from "@/components/admin/UsersTab";
import { WholesaleTab } from "@/components/admin/WholesaleTab";

const tabs = [
  { id: "products", label: "Productos", icon: Package, view: ProductsTab },
  { id: "users", label: "Usuarios", icon: Users, view: UsersTab },
  { id: "orders", label: "Pedidos", icon: ReceiptText, view: OrdersTab },
  { id: "wholesale", label: "Mayoristas", icon: BadgePercent, view: WholesaleTab },
  { id: "settings", label: "Configuración", icon: Settings, view: SettingsTab },
] as const;

export function Dashboard() {
  const { session, ready } = useAuth();
  const router = useRouter();
  const requested = useSearchParams().get("tab");
  const { products } = useCatalog();
  const { orders, users } = useData();
  const allowed = session?.role === "Admin";

  // Guardia solo de interfaz; con un backend real, validar en el servidor.
  useEffect(() => {
    if (ready && !allowed) router.replace(session ? "/pedidos" : "/login");
  }, [ready, allowed, session, router]);

  if (!ready || !allowed) return <main className="min-h-[60dvh] p-6 text-muted">Verificando acceso…</main>;

  const tab = tabs.find((t) => t.id === requested) ?? tabs[0];
  const View = tab.view;
  const kpis = [
    { label: "Total Ventas", value: money(orders.filter((o) => o.status !== "Cancelado").reduce((s, o) => s + orderTotal(o), 0)) },
    { label: "Pedidos Pendientes", value: orders.filter((o) => o.status === "Pendiente").length },
    { label: "Productos Activos", value: products.filter((p) => p.inStock).length },
    { label: "Usuarios Registrados", value: users.length },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 md:grid md:grid-cols-[12rem_minmax(0,1fr)] md:gap-6">
      <aside className="md:sticky md:top-20 md:self-start">
        <div className="flex items-center justify-between gap-2 md:block">
          <p className="font-display text-xl font-medium">Panel Admin</p>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-secondary">
            <Store aria-hidden className="size-5" /> Ver Tienda
          </Link>
        </div>
        <nav aria-label="Secciones del panel" className="no-scrollbar mt-2 flex gap-1 overflow-x-auto rounded-xl box bg-surface p-1 md:flex-col">
          {tabs.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              href={`/dashboard?tab=${id}`}
              replace
              scroll={false}
              aria-current={tab.id === id ? "page" : undefined}
              className="relative flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1.5 text-xs aria-[current=page]:text-white md:min-h-11 md:flex-none md:flex-row md:justify-start md:gap-2 md:px-3 md:text-sm"
            >
              {tab.id === id && <motion.span layoutId="admin-tab" transition={{ type: "spring", duration: 0.35, bounce: 0.1 }} className="absolute inset-0 rounded-lg bg-secondary" />}
              <Icon aria-hidden className="relative size-4" />
              <span className="relative">{label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0">
        <h1 className="sr-only">Panel de administración: {tab.label}</h1>
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line md:mt-0 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="flex flex-col-reverse justify-end bg-surface p-4">
              <dt className="text-sm text-muted">{k.label}</dt>
              <dd className="price text-2xl">{k.value}</dd>
            </div>
          ))}
        </dl>
        <View />
      </main>
    </div>
  );
}
