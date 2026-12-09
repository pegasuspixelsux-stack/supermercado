"use client";

import { ArrowRight, X } from "lucide-react";
import { useData } from "@/context/DataContext";
import { money, when } from "@/lib/format";
import { orderTotal } from "@/lib/order";
import { driversStore } from "@/lib/fleet";
import type { Order, OrderStatus } from "@/lib/types";
import { TabHeader } from "@/components/admin/ui";

/** Etapas del recorrido de un pedido, de que entra a que se entrega. */
const stages: { status: OrderStatus; title: string; next?: { status: OrderStatus; action: string } }[] = [
  { status: "Pendiente", title: "Recibidos", next: { status: "Preparando", action: "Confirmar" } },
  { status: "Preparando", title: "Confirmados", next: { status: "En Camino", action: "Enviar" } },
  { status: "En Camino", title: "En camino", next: { status: "Entregado", action: "Marcar entregado" } },
  { status: "Entregado", title: "Completados" },
];

const COMPLETED_SHOWN = 8;

function Card({ order, stage }: { order: Order; stage: (typeof stages)[number] }) {
  const { setStatus, setDriver } = useData();
  const drivers = driversStore.useValue();
  const units = order.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <li data-testid={`pipeline-${order.id}`} className="rounded-2xl box bg-white p-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-display font-medium">{order.id}</p>
        <p className="price">{money(orderTotal(order))}</p>
      </div>
      <p className="truncate">{order.customer}</p>
      {order.wholesale && <p className="truncate text-sm text-secondary">Mayorista{order.channel === "phone" ? ", por teléfono" : ""}</p>}
      <p className="text-sm text-muted">{units} {units === 1 ? "producto" : "productos"}, {when(order.createdAt)}</p>
      {(order.status === "Preparando" || order.status === "En Camino") && (
        <select
          aria-label={`Repartidor del pedido ${order.id}`}
          value={order.driverId ?? ""}
          onChange={(e) => setDriver(order.id, e.target.value || undefined)}
          className="field mt-2 min-h-11 text-sm"
        >
          <option value="">Sin repartidor</option>
          {drivers.filter((d) => d.active || d.id === order.driverId).map((d) => <option key={d.id} value={d.id}>{d.name}, {d.vehicle}</option>)}
        </select>
      )}
      {order.status !== "Entregado" && (
        <div className="mt-2 flex items-center gap-2">
          {stage.next && (
            <button
              type="button"
              onClick={() => setStatus(order.id, stage.next!.status)}
              className="press flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-(--brand-deep) px-3 text-sm text-white hover:brightness-110"
            >
              {stage.next.action} <ArrowRight aria-hidden className="size-4" />
              <span className="sr-only">el pedido {order.id}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setStatus(order.id, "Cancelado")}
            aria-label={`Cancelar pedido ${order.id}`}
            className="press grid size-11 shrink-0 place-items-center rounded-xl box text-danger"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </li>
  );
}

export function PipelineTab() {
  const { orders, setStatus } = useData();
  const cancelled = orders.filter((o) => o.status === "Cancelado");
  const byDate = (a: Order, b: Order) => b.createdAt.localeCompare(a.createdAt);

  return (
    <section>
      <TabHeader title="Pipeline de pedidos" />
      <div className="grid items-start gap-4 md:grid-cols-2 min-[85rem]:grid-cols-4">
        {stages.map((stage) => {
          const list = orders.filter((o) => o.status === stage.status).sort(byDate);
          const shown = stage.status === "Entregado" ? list.slice(0, COMPLETED_SHOWN) : list;
          return (
            <section key={stage.status} aria-label={stage.title} className="min-w-0 rounded-2xl bg-surface p-3">
              <h3 className="mb-2 flex items-center justify-between font-display text-lg font-medium">
                {stage.title}
                <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-normal tabular-nums" aria-label={`${list.length} pedidos`}>{list.length}</span>
              </h3>
              {shown.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted">Sin pedidos</p>
              ) : (
                <ul className="space-y-2">{shown.map((o) => <Card key={o.id} order={o} stage={stage} />)}</ul>
              )}
              {list.length > shown.length && <p className="mt-2 text-center text-sm text-muted">Mostrando los {shown.length} más recientes de {list.length}.</p>}
            </section>
          );
        })}
      </div>
      {cancelled.length > 0 && (
        <details className="mt-4 rounded-2xl bg-surface p-3">
          <summary className="min-h-11 cursor-pointer py-2">Cancelados ({cancelled.length})</summary>
          <ul className="space-y-1">
            {cancelled.sort(byDate).map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-1.5">
                <span>{o.id}, {o.customer} <span className="text-muted">{money(orderTotal(o))}</span></span>
                <button type="button" onClick={() => setStatus(o.id, "Pendiente")} className="press min-h-11 px-2 text-secondary underline underline-offset-4">
                  Reabrir <span className="sr-only">el pedido {o.id}</span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
