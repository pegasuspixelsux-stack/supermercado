"use client";

import { useState } from "react";
import { Heart, Minus, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { useData } from "@/context/DataContext";
import { useWholesale } from "@/context/WholesaleContext";
import { favoritesStore } from "@/lib/favorites";
import { money } from "@/lib/format";
import { deliveryFor, taxFor, useCharges } from "@/lib/charges";
import { lastOrder, orderLines, resolveLine, type Lines, type ResolvedLine } from "@/lib/quickOrder";
import type { Order } from "@/lib/types";
import { button, primaryButton } from "@/components/admin/ui";

/** Pedido tomado por teléfono: la tienda no recuerda lo que no está en el sistema, así que se carga acá. */
export function PhoneOrder({ onDone }: { onDone: () => void }) {
  const { clients, tiers } = useWholesale();
  const { products } = useCatalog();
  const { orders, placeOrder } = useData();
  const active = clients.filter((c) => c.active);
  const [clientId, setClientId] = useState("");
  const [lines, setLines] = useState<Lines>({});
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [pick, setPick] = useState("");
  const [message, setMessage] = useState("");
  const [placed, setPlaced] = useState<Order | null>(null);
  const client = active.find((c) => c.id === clientId) ?? null;

  const resolved = Object.entries(lines).flatMap(([key, quantity]) => resolveLine(key, quantity, products, client, tiers) ?? []);
  const subtotal = resolved.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const charges = useCharges();
  const tax = taxFor(subtotal, charges);
  const delivery = deliveryFor(subtotal, charges);
  const total = subtotal + tax + delivery;

  const change = (key: string, quantity: number) =>
    setLines((all) => {
      const next = { ...all };
      if (quantity > 0) next[key] = Math.min(quantity, 99);
      else delete next[key];
      return next;
    });

  function load(source: Lines, what: string) {
    setLines(source);
    setMessage(`${what}: ${Object.keys(source).length} productos. Confirmá las cantidades con el cliente.`);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!client) return setMessage("Elegí el cliente.");
    if (address.trim().length < 4) return setMessage("Escribí la dirección de entrega.");
    if (resolved.length === 0) return setMessage("Agregá al menos un producto.");
    const tier = tiers.find((t) => t.level === client.level);
    setPlaced(
      placeOrder(
        {
          customer: client.name,
          phone: client.phone,
          address: address.trim(),
          notes: `Pedido telefónico.${notes.trim() ? ` ${notes.trim()}` : ""}`,
          delivery,
          tax,
          taxRate: charges.taxRate,
          channel: "phone",
          wholesale: { clientId: client.id, name: client.name, level: client.level, tierName: tier?.name ?? "" },
          items: resolved.map((l: ResolvedLine) => ({ id: l.key, name: l.product.name, unit: l.option.label, price: l.unitPrice, quantity: l.quantity })),
        },
        false,
      ),
    );
  }

  if (placed) {
    return (
      <div className="space-y-3 p-5">
        <p role="status" className="font-display text-xl font-medium">Pedido {placed.id} creado</p>
        <p className="text-muted">{placed.customer}, {resolved.length} productos, total {money(total)}.</p>
        <button type="button" onClick={onDone} className={`${primaryButton} w-full`}>Cerrar</button>
      </div>
    );
  }

  const favorites = client ? favoritesStore.get()[client.id] ?? {} : {};
  const last = client ? lastOrder(orders, client.id) : undefined;
  const sub = `${button} box flex flex-1 items-center justify-center gap-2 bg-white text-sm text-secondary disabled:opacity-50`;
  return (
    <form onSubmit={submit} className="space-y-4 overflow-y-auto p-5">
      <label className="block text-sm">
        Cliente mayorista
        <select value={clientId} onChange={(e) => { setClientId(e.target.value); setLines({}); setMessage(""); }} className="field mt-1">
          <option value="">Elegí un cliente</option>
          {active.map((c) => <option key={c.id} value={c.id}>{c.name}, {c.phone}</option>)}
        </select>
      </label>

      {client && (
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={Object.keys(favorites).length === 0} onClick={() => load(favorites, "Favoritos del cliente")} className={sub}>
              <Heart aria-hidden className="size-4" /> Cargar favoritos ({Object.keys(favorites).length})
            </button>
            <button type="button" disabled={!last} onClick={() => load(orderLines(last), "Último pedido")} className={sub}>
              <RotateCcw aria-hidden className="size-4" /> Cargar último pedido
            </button>
          </div>

          <div className="flex gap-2">
            <select aria-label="Producto a agregar" value={pick} onChange={(e) => setPick(e.target.value)} className="field flex-1">
              <option value="">Agregar un producto</option>
              {products.filter((p) => p.inStock).map((p) => <option key={p.id} value={p.id}>{p.name}, {p.unit}</option>)}
            </select>
            <button type="button" disabled={!pick} onClick={() => { change(pick, (lines[pick] ?? 0) + 1); setPick(""); }} className={`${button} box bg-white`}>Agregar</button>
          </div>

          <ul>
            {resolved.map((l) => (
              <li key={l.key} className="flex items-center gap-2 border-b border-line py-2">
                <p className="min-w-0 flex-1 leading-snug">{l.product.name} <span className="block text-sm text-muted">{l.option.label}</span></p>
                <div className="flex items-center rounded-xl box">
                  <button type="button" aria-label={`Restar uno de ${l.product.name}`} onClick={() => change(l.key, l.quantity - 1)} className="press grid size-10 place-items-center"><Minus aria-hidden className="size-4" /></button>
                  <span className="w-8 text-center tabular-nums">{l.quantity}</span>
                  <button type="button" aria-label={`Sumar uno de ${l.product.name}`} onClick={() => change(l.key, l.quantity + 1)} className="press grid size-10 place-items-center"><Plus aria-hidden className="size-4" /></button>
                </div>
                <p className="price w-20 text-right">{money(l.unitPrice * l.quantity)}</p>
                <button type="button" aria-label={`Quitar ${l.product.name}`} onClick={() => change(l.key, 0)} className="press grid size-10 place-items-center text-danger"><Trash2 aria-hidden className="size-4" /></button>
              </li>
            ))}
          </ul>

          <label className="block text-sm">
            Dirección de entrega
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="field mt-1" />
          </label>
          <label className="block text-sm">
            Notas (opcional)
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="field mt-1" />
          </label>
          <p className="price flex justify-between text-lg"><span>Total {charges.taxRate > 0 ? `con IVA ${charges.taxRate}% ` : ""}{delivery ? `(envío ${money(delivery)})` : "(envío gratis)"}</span><span>{money(total)}</span></p>
        </>
      )}
      {message && <p role="status" className="text-sm text-secondary">{message}</p>}
      <button type="submit" className={`${primaryButton} w-full`}>Crear pedido</button>
    </form>
  );
}
