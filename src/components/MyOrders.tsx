"use client";

import Link from "next/link";
import { LoginLink } from "@/components/LoginLink";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { digits, money, when } from "@/lib/format";
import { orderTotal } from "@/lib/order";
import { StatusBadge } from "@/components/StatusBadge";
import { WholesaleReport } from "@/components/WholesaleReport";

export function MyOrders() {
  const { session, ready } = useAuth();
  const { orders, ownOrderIds } = useData();
  const mine = orders.filter(
    (o) => ownOrderIds.includes(o.id) || (session && session.role !== "Admin" && digits(o.phone) === digits(session.phone)),
  );

  return (
    <main className="mx-auto min-h-[60dvh] max-w-[1440px] px-4 py-8">
      <h1 className="text-3xl">Mis pedidos</h1>
      <WholesaleReport />
      {!ready ? (
        <p className="mt-4 text-muted">Cargando…</p>
      ) : mine.length === 0 ? (
        <div className="mt-4 rounded-2xl box bg-white p-6 text-center">
          <p className="">Todavía no tenés pedidos en este dispositivo.</p>
          <Link href="/#catalogo" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-primary text-on-primary hover:bg-primary-hover px-5">Ver productos</Link>
          {!session && <p className="mt-3"><LoginLink className="min-h-11 text-secondary underline underline-offset-4">Ingresá para ver tu historial</LoginLink></p>}
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {mine.map((o) => (
            <li key={o.id} className="rounded-2xl box bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg">{o.id}</h2>
                <StatusBadge status={o.status} />
              </div>
              <p className="text-sm text-muted">{when(o.createdAt)}</p>
              {o.wholesale && <p className="text-sm text-secondary">Precios {o.wholesale.tierName}</p>}
              <p className="mt-2">{o.items.map((i) => `${i.quantity} x ${i.name}`).join(", ")}</p>
              <p className="price mt-2 text-xl">{money(orderTotal(o))}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
