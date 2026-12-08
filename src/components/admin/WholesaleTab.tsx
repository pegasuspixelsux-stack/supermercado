"use client";

import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useWholesale } from "@/context/WholesaleContext";
import { categories } from "@/data/products";
import { tierLevels, type TierLevel, type WholesaleClient } from "@/data/tiers";
import { digits } from "@/lib/format";
import { Drawer } from "@/components/Drawer";
import { button, primaryButton, TabHeader, Toggle } from "@/components/admin/ui";

const iconButton = "press grid size-11 place-items-center rounded-xl hover:bg-surface";
const percent = (value: string) => Math.min(90, Math.max(0, Math.round(Number(value) || 0)));

export function WholesaleTab() {
  const { clients, tiers, updateClient, removeClient, updateTier } = useWholesale();
  const [editing, setEditing] = useState<WholesaleClient | "new" | null>(null);
  const [shown, setShown] = useState("");
  const [confirming, setConfirming] = useState("");

  return (
    <section>
      <TabHeader title="Mayoristas">
        <button type="button" onClick={() => setEditing("new")} className={`${primaryButton} flex items-center gap-2`}>
          <Plus aria-hidden className="size-4" /> Crear Mayorista
        </button>
      </TabHeader>
      <ul className="space-y-2">
        {clients.map((c) => (
          <li key={c.id} data-testid="wholesale-client" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl box bg-white p-4">
            <div className="min-w-0 flex-1 basis-40">
              <p className="">{c.name}</p>
              <p className="text-sm text-muted">{c.phone}</p>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm tabular-nums">PIN {shown === c.id ? c.pin : "••••"}</span>
              <button type="button" onClick={() => setShown(shown === c.id ? "" : c.id)} aria-label={`${shown === c.id ? "Ocultar" : "Mostrar"} PIN de ${c.name}`} className={iconButton}>
                {shown === c.id ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
              </button>
            </div>
            <select aria-label={`Nivel de ${c.name}`} value={c.level} onChange={(e) => updateClient(c.id, { level: Number(e.target.value) as TierLevel })} className="field w-auto!">
              {tiers.map((t) => <option key={t.level} value={t.level}>{t.name}</option>)}
            </select>
            <Toggle checked={c.active} onChange={() => updateClient(c.id, { active: !c.active })} label={`Estado de ${c.name}`} on="Activo" off="Suspendido" />
            {confirming === c.id ? (
              <div className="flex gap-1">
                <button type="button" onClick={() => removeClient(c.id)} className={`${button} bg-danger text-white`}>Eliminar</button>
                <button type="button" onClick={() => setConfirming("")} className={button}>Cancelar</button>
              </div>
            ) : (
              <div className="flex gap-1">
                <button type="button" onClick={() => setEditing(c)} aria-label={`Editar ${c.name}`} className={iconButton}><Pencil aria-hidden className="size-4" /></button>
                <button type="button" onClick={() => setConfirming(c.id)} aria-label={`Eliminar ${c.name}`} className={`${iconButton} text-danger`}><Trash2 aria-hidden className="size-4" /></button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <h3 className="mt-8 text-xl">Niveles de precios</h3>
      <p className="mb-3 text-sm text-muted">
        Los cambios se aplican al instante. Una categoría vacía usa el descuento base. Los precios fijos por producto se cargan al editar cada producto.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {tiers.map((t) => (
          <fieldset key={t.level} className="rounded-2xl box bg-surface p-4">
            <legend className="sr-only">Nivel {t.level}</legend>
            <div className="grid grid-cols-[1fr_6rem] gap-2">
              <label className="text-sm">
                Nombre
                <input aria-label={`Nombre del nivel ${t.level}`} value={t.name} onChange={(e) => updateTier(t.level, { name: e.target.value })} className="field" />
              </label>
              <label className="text-sm">
                Base %
                <input aria-label={`Descuento base del nivel ${t.level}`} inputMode="numeric" value={t.discount} onChange={(e) => updateTier(t.level, { discount: percent(e.target.value) })} className="field" />
              </label>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {categories.map((category) => (
                <label key={category} className="text-xs">
                  {category} %
                  <input
                    aria-label={`Descuento de ${category} en nivel ${t.level}`}
                    inputMode="numeric"
                    placeholder={String(t.discount)}
                    value={t.categoryDiscounts[category] ?? ""}
                    onChange={(e) => {
                      const next = { ...t.categoryDiscounts };
                      if (e.target.value === "") delete next[category];
                      else next[category] = percent(e.target.value);
                      updateTier(t.level, { categoryDiscounts: next });
                    }}
                    className="field"
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <Drawer open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Crear mayorista" : "Editar mayorista"}>
        <ClientForm client={editing === "new" || editing === null ? undefined : editing} onDone={() => setEditing(null)} />
      </Drawer>
    </section>
  );
}

function ClientForm({ client, onDone }: { client?: WholesaleClient; onDone: () => void }) {
  const { clients, tiers, createClient, updateClient } = useWholesale();
  const [form, setForm] = useState({
    name: client?.name ?? "",
    phone: client?.phone ?? "",
    pin: client?.pin ?? "",
    level: client?.level ?? tierLevels[0],
  });
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const phone = digits(form.phone);
    if (form.name.trim().length < 2) return setError("Escribí el nombre o razón social.");
    if (phone.length < 8) return setError("Ingresá un teléfono de 8 dígitos o más.");
    if (clients.some((c) => c.id !== client?.id && digits(c.phone) === phone)) return setError("Ya hay un mayorista con ese teléfono.");
    if (!/^\d{4}$/.test(form.pin)) return setError("El PIN tiene 4 dígitos.");
    const data = { name: form.name.trim(), phone: form.phone.trim(), pin: form.pin, level: form.level };
    if (client) updateClient(client.id, data);
    else createClient({ ...data, active: true });
    onDone();
  }

  const text = (key: "name" | "phone" | "pin", label: string) => (
    <div>
      <label htmlFor={`client-${key}`} className="mb-1 block">{label}</label>
      <input id={`client-${key}`} autoComplete="off" maxLength={key === "pin" ? 4 : undefined} inputMode={key === "name" ? undefined : "numeric"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="field" />
    </div>
  );

  return (
    <form noValidate onSubmit={submit} className="space-y-4 overflow-y-auto p-5">
      {text("name", "Nombre / Razón Social")}
      {text("phone", "Teléfono / WhatsApp")}
      {text("pin", "PIN de 4 dígitos")}
      <div>
        <label htmlFor="client-level" className="mb-1 block">Nivel de precios</label>
        <select id="client-level" value={form.level} onChange={(e) => setForm({ ...form, level: Number(e.target.value) as TierLevel })} className="field">
          {tiers.map((t) => <option key={t.level} value={t.level}>{t.name}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="submit" className={`${primaryButton} w-full`}>Guardar mayorista</button>
    </form>
  );
}
