"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Store, X } from "lucide-react";
import { useUI } from "@/context/UIContext";
import { useWholesale } from "@/context/WholesaleContext";
import { digits } from "@/lib/format";
import { useHydrated } from "@/lib/persisted";
import { requestsStore } from "@/lib/wholesaleRequests";
import { useModal } from "@/components/useModal";

/** Pedido de cuenta mayorista: queda en el panel para que la tienda lo apruebe y entregue el PIN. */
export function WholesaleRequestModal() {
  const { panel, close } = useUI();
  const open = panel === "request";
  const nameRef = useRef<HTMLInputElement>(null);
  const hydrated = useHydrated();
  useModal(open, close, nameRef);
  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 bg-ink/40 backdrop-blur-sm" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-title"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.15 } }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
            className="relative my-auto w-full max-w-md rounded-3xl box bg-white p-6 shadow-2xl"
          >
            <button type="button" onClick={close} aria-label="Cerrar" className="press absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-surface">
              <X aria-hidden className="size-5" />
            </button>
            <span className="grid size-11 place-items-center rounded-2xl bg-surface text-secondary"><Store aria-hidden className="size-6" /></span>
            <h2 id="request-title" className="mt-3 text-2xl">Solicitar cuenta mayorista</h2>
            <p className="text-muted">Contanos de tu negocio. Revisamos el pedido y te escribimos por WhatsApp con tu PIN.</p>
            <RequestForm nameRef={nameRef} onDone={close} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function RequestForm({ nameRef, onDone }: { nameRef: React.RefObject<HTMLInputElement | null>; onDone: () => void }) {
  const { clients } = useWholesale();
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const phone = digits(form.phone);
    if (form.name.trim().length < 2) return setError("Escribí el nombre del negocio.");
    if (phone.length < 8) return setError("Ingresá un teléfono de 8 dígitos o más.");
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError("Revisá el email.");
    if (clients.some((c) => digits(c.phone) === phone)) return setError("Ya hay una cuenta con ese teléfono. Ingresá con tu PIN.");
    if (requestsStore.get().some((r) => r.status === "Pendiente" && digits(r.phone) === phone)) return setError("Ya recibimos tu solicitud. Te vamos a escribir.");
    requestsStore.set((all) => [
      { id: crypto.randomUUID(), name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), notes: form.notes.trim(), createdAt: new Date().toISOString(), status: "Pendiente" },
      ...all,
    ]);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="mt-4 space-y-3">
        <p role="status" className="flex gap-3"><CircleCheck aria-hidden className="size-6 shrink-0 text-secondary" /> Recibimos tu solicitud. Te escribimos por WhatsApp al {form.phone.trim()}.</p>
        <button type="button" onClick={onDone} className="press min-h-12 w-full rounded-2xl bg-primary text-on-primary hover:bg-primary-hover">Listo</button>
      </div>
    );
  }

  const field = (key: "name" | "phone" | "email", label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`request-${key}`} className="mb-1 block">{label}</label>
      <input
        ref={key === "name" ? nameRef : undefined}
        id={`request-${key}`}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="field"
        {...props}
      />
    </div>
  );
  return (
    <form noValidate onSubmit={submit} className="mt-4 space-y-3">
      {field("name", "Nombre del negocio", { autoComplete: "organization" })}
      {field("phone", "Teléfono / WhatsApp", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
      {field("email", "Email (opcional)", { type: "email", autoComplete: "email" })}
      <div>
        <label htmlFor="request-notes" className="mb-1 block">¿Qué tipo de negocio es? (opcional)</label>
        <textarea id="request-notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="field" />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="submit" className="press min-h-12 w-full rounded-2xl bg-primary text-on-primary hover:bg-primary-hover">Enviar solicitud</button>
    </form>
  );
}
