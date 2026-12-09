"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useData } from "@/context/DataContext";
import { driversStore, type Driver } from "@/lib/fleet";
import { digits, money } from "@/lib/format";
import { orderTotal } from "@/lib/order";
import { Drawer } from "@/components/Drawer";
import { button, primaryButton, TabHeader, Toggle } from "@/components/admin/ui";

const iconButton = "press grid size-11 place-items-center rounded-xl hover:bg-surface";
const vehicles = ["Camión", "Camioneta", "Furgón", "Moto"];

export function FleetTab() {
  const drivers = driversStore.useValue();
  const { orders, setDriver } = useData();
  const [editing, setEditing] = useState<Driver | "new" | null>(null);
  const [confirming, setConfirming] = useState("");

  return (
    <section>
      <TabHeader title="Camiones y repartidores">
        <button type="button" onClick={() => setEditing("new")} className={`${primaryButton} flex items-center gap-2`}>
          <Plus aria-hidden className="size-4" /> Agregar repartidor
        </button>
      </TabHeader>
      {drivers.length === 0 && <p className="rounded-2xl bg-surface p-4 text-muted">Todavía no cargaste repartidores.</p>}
      <ul className="grid gap-3 lg:grid-cols-2">
        {drivers.map((d) => {
          const route = orders.filter((o) => o.driverId === d.id && o.status === "En Camino");
          const done = orders.filter((o) => o.driverId === d.id && o.status === "Entregado").length;
          return (
            <li key={d.id} data-testid="driver" className="rounded-2xl box bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-lg font-medium">{d.name}</p>
                  <p className="text-sm text-muted">{d.vehicle}, patente {d.plate}</p>
                  <p className="text-sm text-muted">{d.phone}</p>
                </div>
                <Toggle checked={d.active} onChange={() => driversStore.set((all) => all.map((x) => (x.id === d.id ? { ...x, active: !x.active } : x)))} label={`Estado de ${d.name}`} on="Disponible" off="No disponible" />
              </div>
              <p className="mt-3 text-sm">{route.length} {route.length === 1 ? "entrega en camino" : "entregas en camino"}, {done} {done === 1 ? "entregada" : "entregadas"}</p>
              {route.length > 0 && (
                <ul className="mt-1 divide-y divide-line">
                  {route.map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-sm">
                      <span>{o.id}, {o.customer} <span className="text-muted">{o.address}</span></span>
                      <span className="flex items-center gap-2">
                        <span className="price">{money(orderTotal(o))}</span>
                        <button type="button" onClick={() => setDriver(o.id, undefined)} className="press min-h-11 px-2 text-secondary underline underline-offset-4">
                          Quitar <span className="sr-only">el pedido {o.id} de {d.name}</span>
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-2 flex justify-end gap-1">
                {confirming === d.id ? (
                  <>
                    <button type="button" onClick={() => { driversStore.set((all) => all.filter((x) => x.id !== d.id)); setConfirming(""); }} className={`${button} bg-danger text-white`}>Eliminar</button>
                    <button type="button" onClick={() => setConfirming("")} className={button}>Cancelar</button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setEditing(d)} aria-label={`Editar ${d.name}`} className={iconButton}><Pencil aria-hidden className="size-4" /></button>
                    <button type="button" onClick={() => setConfirming(d.id)} aria-label={`Eliminar ${d.name}`} className={`${iconButton} text-danger`}><Trash2 aria-hidden className="size-4" /></button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <Drawer open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Agregar repartidor" : "Editar repartidor"}>
        <DriverForm driver={editing === "new" || editing === null ? undefined : editing} onDone={() => setEditing(null)} />
      </Drawer>
    </section>
  );
}

function DriverForm({ driver, onDone }: { driver?: Driver; onDone: () => void }) {
  const [form, setForm] = useState({ name: driver?.name ?? "", phone: driver?.phone ?? "", vehicle: driver?.vehicle ?? vehicles[1], plate: driver?.plate ?? "" });
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2) return setError("Escribí el nombre.");
    if (digits(form.phone).length < 8) return setError("Ingresá un teléfono de 8 dígitos o más.");
    if (form.plate.trim().length < 3) return setError("Escribí la patente.");
    const data = { name: form.name.trim(), phone: form.phone.trim(), vehicle: form.vehicle, plate: form.plate.trim().toUpperCase() };
    if (driver) driversStore.set((all) => all.map((d) => (d.id === driver.id ? { ...d, ...data } : d)));
    else driversStore.set((all) => [...all, { ...data, id: crypto.randomUUID(), active: true }]);
    onDone();
  }

  const text = (key: "name" | "phone" | "plate", label: string) => (
    <div>
      <label htmlFor={`driver-${key}`} className="mb-1 block">{label}</label>
      <input id={`driver-${key}`} autoComplete="off" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="field" />
    </div>
  );
  return (
    <form noValidate onSubmit={submit} className="space-y-4 overflow-y-auto p-5">
      {text("name", "Nombre")}
      {text("phone", "Teléfono")}
      <div>
        <label htmlFor="driver-vehicle" className="mb-1 block">Vehículo</label>
        <select id="driver-vehicle" value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className="field">
          {vehicles.map((v) => <option key={v}>{v}</option>)}
        </select>
      </div>
      {text("plate", "Patente")}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="submit" className={`${primaryButton} w-full`}>Guardar repartidor</button>
    </form>
  );
}
