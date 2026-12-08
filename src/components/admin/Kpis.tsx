"use client";

import { useState } from "react";
import { useCatalog } from "@/context/CatalogContext";
import { useData } from "@/context/DataContext";
import { money } from "@/lib/format";
import { orderTotal } from "@/lib/order";

const periods = [
  { id: "day", label: "Día", days: 1 },
  { id: "week", label: "Semana", days: 7 },
  { id: "month", label: "Mes", days: 30 },
] as const;

/** Comienzo del período: la medianoche local de hace (días - 1) días. */
function since(days: number) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start.getTime();
}

/** Solo se monta en el navegador, una vez verificado el acceso (usa la fecha actual). */
export function Kpis() {
  const { products } = useCatalog();
  const { orders, users } = useData();
  const [period, setPeriod] = useState<(typeof periods)[number]>(periods[2]);
  const from = since(period.days);
  const inPeriod = orders.filter((o) => new Date(o.createdAt).getTime() >= from);

  // Ventas y pedidos dependen del período; productos y usuarios son el total actual.
  const kpis = [
    { label: "Total Ventas", value: money(inPeriod.filter((o) => o.status !== "Cancelado").reduce((s, o) => s + orderTotal(o), 0)) },
    { label: "Pedidos Pendientes", value: inPeriod.filter((o) => o.status === "Pendiente").length },
    { label: "Productos Activos", value: products.filter((p) => p.inStock).length },
    { label: "Usuarios Registrados", value: users.length },
  ];

  return (
    <div className="mt-4 md:mt-0">
      <div role="group" aria-label="Período de los indicadores" className="box mb-2 ml-auto flex w-fit rounded-2xl bg-surface p-1">
        {periods.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === period.id}
            onClick={() => setPeriod(p)}
            className="press min-h-11 rounded-xl px-4 text-sm aria-pressed:bg-(--brand-deep) aria-pressed:text-white"
          >
            {p.label}
          </button>
        ))}
      </div>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line lg:grid-cols-4">
        {kpis.map((k) => (
          // col-reverse: justify-start deja el número y su título abajo a la izquierda.
          <div key={k.label} className="flex min-h-44 min-w-0 flex-col-reverse justify-start bg-surface p-4">
            <dt className="text-sm text-muted">{k.label}</dt>
            <dd className="price text-3xl leading-tight break-words sm:text-5xl">{k.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
