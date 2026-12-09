"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { useData } from "@/context/DataContext";
import { useWholesale } from "@/context/WholesaleContext";
import { money } from "@/lib/format";
import { itemsTotal, orderTotal } from "@/lib/order";

const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

/** Gasto total e informe por producto de un mayorista en un rango de fechas. */
export function WholesaleReport() {
  const { client } = useWholesale();
  const { orders } = useData();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  if (!client) return null;

  const start = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity;
  const end = to ? new Date(`${to}T23:59:59.999`).getTime() : Infinity;
  const mine = orders.filter((o) => {
    const at = new Date(o.createdAt).getTime();
    return o.wholesale?.clientId === client.id && o.status !== "Cancelado" && at >= start && at <= end;
  });

  const rows = new Map<string, { name: string; unit: string; quantity: number; amount: number }>();
  for (const order of mine)
    for (const i of order.items) {
      const key = i.id;
      const row = rows.get(key) ?? { name: i.name, unit: i.unit, quantity: 0, amount: 0 };
      row.quantity += i.quantity;
      row.amount += i.price * i.quantity;
      rows.set(key, row);
    }
  const items = [...rows.values()].sort((a, b) => b.amount - a.amount);
  const spend = mine.reduce((s, o) => s + orderTotal(o), 0);
  const delivery = mine.reduce((s, o) => s + o.delivery, 0);

  function download() {
    const lines = [
      ["Producto", "Presentación", "Cantidad", "Importe"],
      ...items.map((r) => [r.name, r.unit, r.quantity, r.amount]),
      ["Envíos", "", "", delivery],
      ["Total", "", "", spend],
    ];
    const blob = new Blob(["﻿" + lines.map((l) => l.map(csvCell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `informe-${client!.name.toLowerCase().replace(/\W+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <section aria-labelledby="informe-titulo" className="mt-6 rounded-2xl box bg-white p-4">
      <h2 id="informe-titulo" className="text-xl">Informe de compras de {client.name}</h2>
      <div className="no-print mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm">Desde<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="field mt-1 block w-auto!" /></label>
        <label className="text-sm">Hasta<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="field mt-1 block w-auto!" /></label>
        <button type="button" onClick={download} disabled={items.length === 0} className="press flex min-h-11 items-center gap-2 rounded-xl box px-4 text-secondary disabled:opacity-50">
          <Download aria-hidden className="size-4" /> Descargar CSV
        </button>
        <button type="button" onClick={() => window.print()} className="press flex min-h-11 items-center gap-2 rounded-xl box px-4 text-secondary">
          <Printer aria-hidden className="size-4" /> Imprimir o guardar PDF
        </button>
      </div>
      <p className="price mt-4 text-3xl" data-testid="report-total">{money(spend)}</p>
      <p className="text-sm text-muted">{mine.length} {mine.length === 1 ? "pedido" : "pedidos"}, productos {money(mine.reduce((s, o) => s + itemsTotal(o.items), 0))} y envíos {money(delivery)}</p>
      {items.length > 0 ? (
        <table className="mt-3 w-full text-left text-sm tabular-nums">
          <thead className="text-muted"><tr><th className="py-1 font-normal">Producto</th><th className="font-normal">Presentación</th><th className="text-right font-normal">Cantidad</th><th className="text-right font-normal">Importe</th></tr></thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.name + r.unit} className="border-t border-line"><td className="py-1.5">{r.name}</td><td>{r.unit}</td><td className="text-right">{r.quantity}</td><td className="text-right">{money(r.amount)}</td></tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mt-3 text-muted">No hay pedidos en este período.</p>
      )}
    </section>
  );
}
