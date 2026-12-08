"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { cssUrl } from "@/context/StoreConfigContext";
import { defaultOffers, offersStore, type Offer } from "@/lib/offers";
import { useHydrated } from "@/lib/persisted";
import { button, primaryButton, TabHeader } from "@/components/admin/ui";
import { loads, shrink } from "@/components/admin/SettingsTab";

export function OffersTab() {
  const offers = offersStore.useValue();
  const hydrated = useHydrated();
  // Cambiar la versión vuelve a montar los formularios con los textos de fábrica.
  const [version, setVersion] = useState(0);

  return (
    <section>
      <TabHeader title="Ofertas">
        <button
          type="button"
          onClick={() => {
            offersStore.set(defaultOffers);
            setVersion((v) => v + 1);
          }}
          className={`${button} box bg-surface`}
        >
          Restaurar por defecto
        </button>
      </TabHeader>
      <p className="mb-3 text-sm text-muted">
        Cada oferta es una diapositiva de la portada. Cambiar el texto no cambia los precios.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {hydrated && offers.map((offer, i) => <OfferForm key={`${offer.category}-${version}`} offer={offer} index={i} />)}
      </div>
    </section>
  );
}

function OfferForm({ offer, index }: { offer: Offer; index: number }) {
  const [draft, setDraft] = useState(offer);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const change = (patch: Partial<Offer>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setMessage(null);
  };

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.title.trim()) return setMessage({ ok: false, text: "Escribí un título." });
    if (!(await loads(draft.image))) return setMessage({ ok: false, text: "Esa dirección no devuelve una imagen. Revisá la URL." });
    const saved = offersStore.set((all) => all.map((o, i) => (i === index ? draft : o)));
    setMessage(saved ? { ok: true, text: "Oferta guardada." } : { ok: false, text: "No entra en el almacenamiento y se perderá al recargar. Usá una imagen más chica." });
  }

  return (
    <form onSubmit={save} aria-label={`Oferta ${offer.category}`} className="space-y-3 rounded-2xl box bg-white p-4">
      <h3 className="text-lg">{offer.category}</h3>
      <div role="img" aria-label={`Fondo de ${offer.category}`} className="aspect-video rounded-xl bg-ink bg-cover bg-center" style={{ backgroundImage: cssUrl(draft.image) }} />
      <label className="block text-sm">
        Título
        <input value={draft.title} onChange={(e) => change({ title: e.target.value })} maxLength={60} className="field mt-1" />
      </label>
      <label className="block text-sm">
        Texto
        <textarea value={draft.text} onChange={(e) => change({ text: e.target.value })} maxLength={140} rows={2} className="field mt-1" />
      </label>
      <label className="block text-sm">
        Dirección de la imagen
        <input
          value={draft.image.startsWith("data:") ? "" : draft.image}
          placeholder={draft.image.startsWith("data:") ? "Imagen subida desde tu equipo" : "https://..."}
          onChange={(e) => change({ image: e.target.value })}
          className="field mt-1"
        />
      </label>
      <label className={`${button} box flex cursor-pointer items-center justify-center gap-2 bg-surface focus-within:outline-3`}>
        <Upload aria-hidden className="size-4" /> Subir imagen
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              change({ image: await shrink(file) });
            } catch (error) {
              setMessage({ ok: false, text: (error as Error).message });
            }
          }}
        />
      </label>
      <button type="submit" className={`${primaryButton} w-full`}>Guardar oferta</button>
      {message && <p role="status" className={`text-sm ${message.ok ? "text-secondary" : "text-danger"}`}>{message.text}</p>}
    </form>
  );
}
