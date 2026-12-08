"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { backgroundPresets, cssUrl, useStoreConfig } from "@/context/StoreConfigContext";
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
