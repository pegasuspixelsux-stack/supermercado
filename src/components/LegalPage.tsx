import Link from "next/link";
import { store } from "@/data/store";

export type LegalSection = { title: string; body: string[] };

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: LegalSection[] }) {
  return (
    <main className="mx-auto min-h-[60dvh] max-w-3xl px-4 py-8">
      <Link href="/" className="inline-flex min-h-11 items-center text-secondary underline underline-offset-4">← Volver al inicio</Link>
      <h1 className="mt-2 text-3xl">{title}</h1>
      <p className="mt-2 text-muted">{intro}</p>
      {sections.map((s) => (
        <section key={s.title} className="mt-6">
          <h2 className="mb-2 text-xl">{s.title}</h2>
          <div className="space-y-2 leading-relaxed">{s.body.map((p) => <p key={p}>{p}</p>)}</div>
        </section>
      ))}
      <p className="mt-8 rounded-2xl bg-surface p-4 text-sm text-muted">
        Texto de ejemplo para este sitio de demostración. Antes de usarlo en una tienda real, hacelo revisar por un profesional según la Ley 18.331 de Protección de Datos Personales de Uruguay. Consultas: {store.email}.
      </p>
    </main>
  );
}
