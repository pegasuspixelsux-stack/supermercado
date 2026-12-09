"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { useData } from "@/context/DataContext";
import { money } from "@/lib/format";
import { orderTotal } from "@/lib/order";
import { TabHeader } from "@/components/admin/ui";

const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
const day = (iso: string) => iso.slice(0, 10);

/** Ventas de un rango de fechas: por día, por producto, por categoría y por cliente. Los cancelados no cuentan. */
export function ReportsTab() {
  const { orders } = useData();
  const { products } = useCatalog();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const start = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity;
  const end = to ? new Date(`${to}T23:59:59.999`).getTime() : Infinity;
  const list = orders.filter((o) => {
    const at = new Date(o.createdAt).getTime();
    return o.status !== "Cancelado" && at >= start && at <= end;
  });
  const sales = list.reduce((s, o) => s + orderTotal(o), 0);

  const group = <T,>(key: (o: (typeof list)[number], i: (typeof list)[number]["items"][number]) => string, byItem: boolean) => {
    const map = new Map<string, { quantity: number; amount: number }>();
    for (const o of list)
      for (const i of byItem ? o.items : [o.items[0]]) {
        const k = key(o, i);
        const row = map.get(k) ?? { quantity: 0, amount: 0 };
        row.quantity += byItem ? i.quantity : 1;
        row.amount += byItem ? i.price * i.quantity : orderTotal(o);
        map.set(k, row);
      }
    return [...map].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.amount - a.amount) as (T & { name: string; quantity: number; amount: number })[];
  };
  const categoryOf = (id: string) => products.find((p) => p.id === id.split("::")[0])?.category ?? "Otros";
  const byProduct = group((_, i) => `${i.name}, ${i.unit}`, true);
  const byCategory = group((_, i) => categoryOf(i.id), true);
  const byClient = group((o) => (o.wholesale ? `${o.customer} (mayorista)` : o.customer), false);
  const perDay = [...new Map(list.map((o) => [day(o.createdAt), 0])).keys()].sort().map((d) => ({
    name: d,
    amount: list.filter((o) => day(o.createdAt) === d).reduce((s, o) => s + orderTotal(o), 0),
  }));
  const top = Math.max(1, ...perDay.map((d) => d.amount));

  function download() {
    const rows = [["Producto", "Cantidad", "Importe"], ...byProduct.map((r) => [r.name, r.quantity, r.amount]), ["Total con envíos", "", sales]];
    const blob = new Blob(["﻿" + rows.map((r) => r.map(csvCell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "reporte-ventas.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const table = (title: string, rows: { name: string; quantity: number; amount: number }[], unit: string) => (
    <section aria-label={title} className="min-w-0 rounded-2xl box bg-white p-4">
      <h3 className="mb-2 text-lg">{title}</h3>
      {rows.length === 0 ? <p className="text-muted">Sin datos en este período.</p> : (
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="text-muted"><tr><th className="py-1 font-normal">Nombre</th><th className="text-right font-normal">{unit}</th><th className="text-right font-normal">Importe</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.name} className="border-t border-line"><td className="py-1.5 pr-2">{r.name}</td><td className="text-right">{r.quantity}</td><td className="text-right">{money(r.amount)}</td></tr>)}</tbody>
        </table>
      )}
    </section>
  );

  return (
    <section>
      <TabHeader title="Reportes" />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">Desde<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="field mt-1 block w-auto!" /></label>
        <label className="text-sm">Hasta<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="field mt-1 block w-auto!" /></label>
        <button type="button" onClick={download} disabled={list.length === 0} className="press flex min-h-11 items-center gap-2 rounded-xl box bg-white px-4 text-secondary disabled:opacity-50">
          <Download aria-hidden className="size-4" /> Descargar CSV
        </button>
      </div>
      <dl className="grid gap-3 sm:grid-cols-3">
        {[["Ventas", money(sales)], ["Pedidos", String(list.length)], ["Ticket promedio", money(list.length ? Math.round(sales / list.length) : 0)]].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-surface px-4 py-3">
            <dt className="text-sm text-muted">{label}</dt>
            <dd data-testid={`report-${label}`} className="price text-3xl whitespace-nowrap">{value}</dd>
          </div>
        ))}
      </dl>
      <section aria-label="Ventas por día" className="mt-4 rounded-2xl box bg-white p-4">
        <h3 className="mb-3 text-lg">Ventas por día</h3>
        {perDay.length === 0 ? <p className="text-muted">Sin datos en este período.</p> : (
          <ul className="space-y-1.5">
            {perDay.map((d) => (
              <li key={d.name} className="grid grid-cols-[6rem_1fr_6rem] items-center gap-2 text-sm tabular-nums">
                <span>{d.name}</span>
                <span className="h-3 overflow-hidden rounded-full bg-surface"><span className="block h-full origin-left rounded-full bg-(--brand-deep)" style={{ transform: `scaleX(${d.amount / top})` }} /></span>
                <span className="text-right">{money(d.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {table("Productos más vendidos", byProduct, "Cantidad")}
        <div className="grid content-start gap-4">
          {table("Ventas por categoría", byCategory, "Unidades")}
          {table("Ventas por cliente", byClient, "Pedidos")}
        </div>
      </div>
    </section>
  );
}
