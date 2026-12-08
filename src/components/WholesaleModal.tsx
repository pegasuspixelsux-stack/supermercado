"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Store, X } from "lucide-react";
import { useUI } from "@/context/UIContext";
import { useWholesale } from "@/context/WholesaleContext";
import { demoWholesale } from "@/data/tiers";
import { digits } from "@/lib/format";
import { useHydrated } from "@/lib/persisted";
import { useModal } from "@/components/useModal";

export function WholesaleModal() {
  const { panel, close } = useUI();
  const open = panel === "wholesale";
  const phoneRef = useRef<HTMLInputElement>(null);
  const hydrated = useHydrated();
  useModal(open, close, phoneRef);
  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 bg-ink/40 backdrop-blur-sm" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wholesale-title"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.15 } }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
            className="relative w-full max-w-sm rounded-3xl box bg-white p-6 shadow-2xl"
          >
            <button type="button" onClick={close} aria-label="Cerrar" className="press absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-surface">
              <X aria-hidden className="size-5" />
            </button>
            <span className="grid size-11 place-items-center rounded-2xl bg-surface text-secondary">
              <Store aria-hidden className="size-6" />
            </span>
            <h2 id="wholesale-title" className="mt-3 text-2xl">Acceso Mayorista</h2>
            <p className="text-muted">Ingresá con tu WhatsApp y tu PIN para ver tus precios.</p>
            <WholesaleForm phoneRef={phoneRef} onDone={close} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function WholesaleForm({ phoneRef, onDone }: { phoneRef: React.RefObject<HTMLInputElement | null>; onDone: () => void }) {
  const { signIn } = useWholesale();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (digits(phone).length < 8) return setError("Ingresá un teléfono de 8 dígitos o más.");
    if (pin.length !== 4) return setError("El PIN tiene 4 dígitos.");
    try {
      await signIn(phone, pin);
      onDone();
    } catch (reason) {
      setError((reason as Error).message);
    }
  }

  return (
    <form noValidate onSubmit={submit} className="mt-4 space-y-4">
      <div>
        <label htmlFor="wholesale-phone" className="mb-1 block">Teléfono / WhatsApp</label>
        <input ref={phoneRef} id="wholesale-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="099 000 000" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s+]/g, ""))} className="field" />
      </div>
      <div>
        <label htmlFor="wholesale-pin" className="mb-1 block">PIN de 4 dígitos</label>
        <input id="wholesale-pin" type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pin} onChange={(e) => setPin(digits(e.target.value))} className="field text-center text-2xl tracking-[0.6em]" />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="submit" className="press min-h-12 w-full rounded-2xl bg-primary text-on-primary hover:bg-primary-hover">Ingresar</button>
      <button
        type="button"
        onClick={() => {
          setPhone(demoWholesale.phone);
          setPin(demoWholesale.pin);
          setError("");
        }}
        className="press min-h-11 w-full rounded-2xl box text-secondary"
      >
        Probar cuenta Mayorista Demo
      </button>
    </form>
  );
}
