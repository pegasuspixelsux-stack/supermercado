"use client";

import { useState } from "react";
import { useCatalog } from "@/context/CatalogContext";
import { useData } from "@/context/DataContext";
import { money } from "@/lib/format";
import { orderTotal } from "@/lib/order";

const periods = [
  { id: "day", label: "Día", full: "Día", days: 1 },
  { id: "week", label: "Sem", full: "Semana", days: 7 },
  { id: "month", label: "Mes", full: "Mes", days: 30 },
] as const;

/** El símbolo va más chico para que el número pueda ser más grande. */
function Amount({ value }: { value: number }) {
  const [symbol, ...digits] = money(value).split(" ");
  return (
    <>
      <span className="mr-1 text-[0.45em]">{symbol}</span>
      {digits.join(" ")}
    </>
  );
}

type Period = (typeof periods)[number];

/** Comienzo del período: la medianoche local de hace (días - 1) días. */
function since(days: number) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start.getTime();
}

function PeriodPicker({ label, value, onChange }: { label: string; value: Period; onChange: (p: Period) => void }) {
  return (
    <div role="group" aria-label={`Período de ${label}`} className="flex w-fit gap-0.5">
      {periods.map((p) => (
        <button
          key={p.id}
          type="button"
          aria-label={p.full}
          aria-pressed={p.id === value.id}
          onClick={() => onChange(p)}
          className="press min-h-8 rounded-lg px-1 text-xs text-muted aria-pressed:font-semibold aria-pressed:text-secondary aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-4"
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

/** Solo se monta en el navegador, una vez verificado el acceso (usa la fecha actual). */
export function Kpis() {
  const { products } = useCatalog();
  const { orders, users } = useData();
  // Cada indicador de ventas y pedidos elige su propio período.
  const [salesPeriod, setSalesPeriod] = useState<Period>(periods[2]);
  const [pendingPeriod, setPendingPeriod] = useState<Period>(periods[2]);
  const within = (period: Period) => orders.filter((o) => new Date(o.createdAt).getTime() >= since(period.days));

  // Productos y usuarios son el total actual, sin período.
  const kpis: { label: string; value: React.ReactNode; period?: Period; setPeriod?: (p: Period) => void }[] = [
    { label: "Total Ventas", value: <Amount value={within(salesPeriod).filter((o) => o.status !== "Cancelado").reduce((s, o) => s + orderTotal(o), 0)} />, period: salesPeriod, setPeriod: setSalesPeriod },
    { label: "Pedidos Pendientes", value: within(pendingPeriod).filter((o) => o.status === "Pendiente").length, period: pendingPeriod, setPeriod: setPendingPeriod },
    { label: "Productos Activos", value: products.filter((p) => p.inStock).length },
    { label: "Usuarios Registrados", value: users.length },
  ];

  return (
    <dl className="mt-4 grid grid-cols-2 gap-3 md:mt-0 lg:grid-cols-4">
      {kpis.map((k) => (
        <div key={k.label} className="box relative flex min-h-44 min-w-0 flex-col items-start rounded-2xl bg-surface px-3 py-4 sm:px-3">
          <dd className="price my-auto text-4xl leading-tight whitespace-nowrap sm:text-6xl">{k.value}</dd>
          <div className="flex w-full flex-wrap items-center justify-between gap-x-2">
            <dt className="text-sm text-muted">{k.label}</dt>
            {k.period && k.setPeriod && <PeriodPicker label={k.label} value={k.period} onChange={k.setPeriod} />}
          </div>
        </div>
      ))}
    </dl>
  );
}
