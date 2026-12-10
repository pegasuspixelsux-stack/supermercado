"use client";

import { useState } from "react";
import Image from "next/image";
import { ShoppingBasket, Upload } from "lucide-react";
import { backgroundPresets, cssUrl, useBrand, useStoreConfig } from "@/context/StoreConfigContext";
import { store } from "@/data/store";
import { chargeDefaults, restoreCharges, saveCharges, useCharges, type Charges } from "@/lib/charges";
import { money } from "@/lib/format";
import { button, primaryButton, TabHeader } from "@/components/admin/ui";

/** Reduce la foto subida para que la data URL entre en localStorage. */
export function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fail = () => reject(new Error("No se pudo leer esa imagen. Probá con un JPG, PNG o WebP."));
    const reader = new FileReader();
    reader.onerror = fail;
    reader.onload = () => {
      const image = new window.Image();
      image.onerror = fail;
      image.onload = () => {
        const scale = Math.min(1, 1920 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      image.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const loads = (url: string) =>
  new Promise<boolean>((resolve) => {
    const image = new window.Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
  });

/** Reduce el logo a 256 px como PNG, para conservar la transparencia y que entre en localStorage. */
function shrinkLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fail = () => reject(new Error("No se pudo leer ese logo. Probá con un PNG, JPG, WebP o SVG."));
    const reader = new FileReader();
    reader.onerror = fail;
    reader.onload = () => {
      const image = new window.Image();
      image.onerror = fail;
      image.onload = () => {
        const scale = Math.min(1, 256 / Math.max(image.width || 256, image.height || 256));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round((image.width || 256) * scale));
        canvas.height = Math.max(1, Math.round((image.height || 256) * scale));
        canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      };
      image.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/** Nombre y logo que se ven en la barra, el pie, las ofertas, el panel y la pestaña del navegador. */
function BrandSettings() {
  const { setBrand, restoreBrand } = useStoreConfig();
  const saved = useBrand();
  const [name, setName] = useState(saved.name);
  const [logo, setLogo] = useState(saved.logoUrl);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function save(event: React.FormEvent) {
    event.preventDefault();
    const clean = name.trim();
    if (clean.length < 2 || clean.length > 40) {
      setMessage({ ok: false, text: "El nombre tiene que tener entre 2 y 40 caracteres." });
      return document.getElementById("brand-name")?.focus();
    }
    if (!setBrand(clean, logo)) setMessage({ ok: false, text: "Se aplicó, pero el logo no entra en el almacenamiento y se perderá al recargar. Usá una imagen más simple." });
    else setMessage({ ok: true, text: "Guardado. El nombre y el logo ya se ven en toda la tienda." });
  }

  return (
    <form noValidate onSubmit={save} className="mb-4 space-y-4 rounded-2xl box bg-white p-4 sm:p-5">
      <h3 className="text-lg">Logo y nombre de la tienda</h3>
      <p className="text-sm text-muted">Reemplazan el ícono y el nombre en la barra, el pie, las ofertas, el inicio de sesión, este panel y la pestaña del navegador.</p>

      <div className="flex items-center gap-3 rounded-xl bg-surface p-3" aria-label="Vista previa" role="img">
        {logo ? (
          <span className="relative block size-12 shrink-0 overflow-hidden rounded-xl bg-white">
            <Image src={logo} alt="" fill unoptimized sizes="48px" className="object-contain p-0.5" />
          </span>
        ) : (
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-white">
            <ShoppingBasket aria-hidden className="size-6" />
          </span>
        )}
        <span className="font-display text-xl font-medium">{name.trim() || store.name}</span>
      </div>

      <div>
        <label htmlFor="brand-name" className="mb-1 block">Nombre de la tienda</label>
        <input id="brand-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className="field max-w-md" />
      </div>

      <div className="flex flex-wrap gap-2">
        <label className={`${button} inline-flex cursor-pointer items-center gap-2 border border-field focus-within:outline-3 focus-within:outline-secondary`}>
          <Upload aria-hidden className="size-4" /> {logo ? "Cambiar logo" : "Subir logo"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const input = e.currentTarget;
              const file = input.files?.[0];
              if (!file) return;
              try {
                setLogo(await shrinkLogo(file));
                setMessage(null);
              } catch (reason) {
                setMessage({ ok: false, text: (reason as Error).message });
              }
              input.value = "";
            }}
          />
        </label>
        {logo && (
          <button type="button" onClick={() => setLogo("")} className={`${button} border border-field`}>
            Quitar logo
          </button>
        )}
      </div>
      <p className="text-sm text-muted">Mejor un logo cuadrado con fondo transparente. Se reduce a 256 px.</p>

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <button type="submit" className={primaryButton}>Guardar logo y nombre</button>
        <button
          type="button"
          onClick={() => {
            restoreBrand();
            setName(store.name);
            setLogo("");
            setMessage({ ok: true, text: "Se restauraron el nombre y el ícono por defecto." });
          }}
          className={`${button} border-2 border-ink`}
        >
          Restaurar por defecto
        </button>
      </div>
      <p role="status" className={`font-medium empty:hidden ${message?.ok ? "text-secondary" : "text-danger"}`}>{message?.text}</p>
    </form>
  );
}

const chargeFields: { key: keyof Charges; label: string; hint: string; max: number; suffix: string }[] = [
  { key: "taxRate", label: "IVA", hint: "Se suma al subtotal de productos. 0 = sin IVA.", max: 100, suffix: "%" },
  { key: "deliveryFee", label: "Costo de envío", hint: "Para envíos a domicilio. 0 = envío siempre gratis.", max: 100000, suffix: "$U" },
  { key: "freeDeliveryFrom", label: "Envío gratis desde", hint: "Subtotal desde el que no se cobra el envío. 0 = nunca gratis.", max: 1000000, suffix: "$U" },
];

/** IVA y envío que ve el cliente en el carrito. */
function ChargesSettings() {
  const saved = useCharges();
  const [draft, setDraft] = useState<Record<keyof Charges, string>>({
    taxRate: String(saved.taxRate),
    deliveryFee: String(saved.deliveryFee),
    freeDeliveryFrom: String(saved.freeDeliveryFrom),
  });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function save(event: React.FormEvent) {
    event.preventDefault();
    const values = Object.fromEntries(chargeFields.map((f) => [f.key, Number(draft[f.key])])) as Charges;
    const bad = chargeFields.find((f) => draft[f.key].trim() === "" || !Number.isFinite(values[f.key]) || values[f.key] < 0 || values[f.key] > f.max);
    if (bad) {
      setMessage({ ok: false, text: `Revisá "${bad.label}": tiene que ser un número entre 0 y ${bad.max}.` });
      return document.getElementById(`charge-${bad.key}`)?.focus();
    }
    saveCharges(values);
    setMessage({
      ok: true,
      text: `Guardado. IVA ${values.taxRate}%, envío ${values.deliveryFee ? money(values.deliveryFee) : "gratis"}${values.deliveryFee && values.freeDeliveryFrom ? `, gratis desde ${money(values.freeDeliveryFrom)}` : ""}.`,
    });
  }

  return (
    <form noValidate onSubmit={save} className="mb-4 space-y-4 rounded-2xl box bg-white p-4 sm:p-5">
      <h3 className="text-lg">IVA y envío</h3>
      <p className="text-sm text-muted">Se aplican a los pedidos nuevos del carrito y de pedidos telefónicos. Los pedidos ya hechos no cambian.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        {chargeFields.map((f) => (
          <div key={f.key}>
            <label htmlFor={`charge-${f.key}`} className="mb-1 block">{f.label} ({f.suffix})</label>
            <input
              id={`charge-${f.key}`}
              type="number"
              inputMode="decimal"
              min={0}
              max={f.max}
              step="any"
              value={draft[f.key]}
              onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
              aria-describedby={`charge-${f.key}-hint`}
              className="field"
            />
            <p id={`charge-${f.key}-hint`} className="mt-1 text-sm text-muted">{f.hint}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <button type="submit" className={primaryButton}>Guardar IVA y envío</button>
        <button
          type="button"
          onClick={() => {
            restoreCharges();
            setDraft({ taxRate: String(chargeDefaults.taxRate), deliveryFee: String(chargeDefaults.deliveryFee), freeDeliveryFrom: String(chargeDefaults.freeDeliveryFrom) });
            setMessage({ ok: true, text: "Se restauraron los valores por defecto." });
          }}
          className={`${button} border-2 border-ink`}
        >
          Restaurar por defecto
        </button>
      </div>
      <p role="status" className={`font-medium empty:hidden ${message?.ok ? "text-secondary" : "text-danger"}`}>{message?.text}</p>
    </form>
  );
}

export function SettingsTab() {
  const { loginBackgroundUrl, setLoginBackground, restoreDefaults } = useStoreConfig();
  const [draft, setDraft] = useState(loginBackgroundUrl);
  const [custom, setCustom] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  function pick(url: string) {
    setDraft(url);
    setMessage(null);
  }

  async function save() {
    setBusy(true);
    if (!(await loads(draft))) setMessage({ ok: false, text: "Esa dirección no devuelve una imagen. Revisá la URL." });
    else if (!setLoginBackground(draft)) setMessage({ ok: false, text: "Se aplicó, pero no entra en el almacenamiento y se perderá al recargar. Usá una imagen más chica." });
    else setMessage({ ok: true, text: "Cambios guardados. El login ya usa esta imagen." });
    setBusy(false);
  }

  return (
    <section>
      <TabHeader title="Configuración" />
      <BrandSettings />
      <ChargesSettings />
      <div className="space-y-5 rounded-2xl box bg-white p-4 sm:p-5">
        <h3 className="text-lg">Imagen de Fondo del Login</h3>

        <div
          role="img"
          aria-label="Vista previa del login"
          data-testid="background-preview"
          className="grid aspect-video max-w-lg grid-cols-2 overflow-hidden rounded-xl bg-ink bg-cover bg-center"
          style={{ backgroundImage: cssUrl(draft) }}
        >
          <div className="order-last flex flex-col justify-center gap-[6%] bg-white/50 px-[12%] backdrop-blur-sm">
            <span className="h-2 w-3/4 rounded bg-(--brand-deep)" />
            <span className="h-4 rounded border border-field bg-white" />
            <span className="h-4 rounded border border-field bg-white" />
            <span className="h-4 rounded bg-(--brand-deep)" />
          </div>
          <div />
        </div>

        <div>
          <p className="mb-2">Fondos sugeridos</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {backgroundPresets.map((preset) => (
              <button
                key={preset.url}
                type="button"
                aria-pressed={draft === preset.url}
                onClick={() => pick(preset.url)}
                className={`press overflow-hidden rounded-xl border-4 text-left ${draft === preset.url ? "border-secondary" : "border-transparent"}`}
              >
                <span className="block aspect-[3/2] bg-cover bg-center" style={{ backgroundImage: cssUrl(preset.url) }} />
                <span className="block py-1 text-sm font-medium">{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="background-url" className="mb-1 block">URL de imagen propia</label>
          <input
            id="background-url"
            type="url"
            placeholder="https://…"
            value={custom}
            onChange={(e) => {
              setCustom(e.target.value);
              const url = e.target.value.trim();
              if (/^(https?:\/\/|\/)\S+$/.test(url)) pick(url);
            }}
            className="field"
          />
        </div>

        <label className={`${button} inline-flex cursor-pointer items-center gap-2 border border-field focus-within:outline-3 focus-within:outline-secondary`}>
          <Upload aria-hidden className="size-4" /> Subir imagen
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const input = e.currentTarget;
              const file = input.files?.[0];
              if (!file) return;
              try {
                pick(await shrink(file));
                setCustom("");
              } catch (reason) {
                setMessage({ ok: false, text: (reason as Error).message });
              }
              input.value = "";
            }}
          />
        </label>

        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <button type="button" onClick={save} disabled={busy} className={primaryButton}>Guardar Cambios</button>
          <button
            type="button"
            onClick={() => {
              restoreDefaults();
              pick(backgroundPresets[0].url);
              setCustom("");
              setMessage({ ok: true, text: "Se restauró la imagen por defecto." });
            }}
            className={`${button} border-2 border-ink`}
          >
            Restaurar por defecto
          </button>
        </div>
        <p role="status" className={`font-medium empty:hidden ${message?.ok ? "text-secondary" : "text-danger"}`}>{message?.text}</p>
      </div>
    </section>
  );
}
