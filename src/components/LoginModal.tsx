"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Store, UserRoundCheck, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useUI, type LoginTab } from "@/context/UIContext";
import { demoWholesale } from "@/data/tiers";
import { digits } from "@/lib/format";
import { guest } from "@/lib/guest";
import { useHydrated } from "@/lib/persisted";
import { LoginForm } from "@/components/LoginForm";
import { Logo } from "@/components/Logo";
import { useModal } from "@/components/useModal";

const option = "press flex min-h-12 w-full items-center gap-3 rounded-2xl box bg-white px-4 text-left";
const tabs: { id: LoginTab; label: string }[] = [
  { id: "cliente", label: "Cliente" },
  { id: "admin", label: "Administración" },
];

/**
 * Una sola ventana para entrar: cada visitante es invitado, mayorista o personal de la tienda.
 * La pestaña "Administración" queda oculta hasta pedirla (o hasta llegar desde el panel).
 */
export function LoginModal() {
  const { panel, close, loginTab } = useUI();
  const open = panel === "login";
  const closeButton = useRef<HTMLButtonElement>(null);
  const hydrated = useHydrated();
  const [tab, setTab] = useState<LoginTab>("cliente");
  const [showAdmin, setShowAdmin] = useState(false);
  useModal(open, close, closeButton);

  useEffect(() => {
    if (!open) return;
    setTab(loginTab);
    setShowAdmin(loginTab === "admin");
  }, [open, loginTab]);

  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 bg-white/60 backdrop-blur-md" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Iniciar sesión"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.15 } }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
            className="relative my-auto w-full max-w-md rounded-3xl box bg-white p-6 shadow-2xl md:p-8"
          >
            <button ref={closeButton} type="button" onClick={close} aria-label="Cerrar" className="press absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-surface">
              <X aria-hidden className="size-5" />
            </button>
            <Logo />
            <h2 className="mt-4 text-3xl">Iniciar sesión</h2>

            {showAdmin && (
              <div role="tablist" aria-label="Tipo de acceso" className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-surface p-1">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`login-tab-${t.id}`}
                    aria-selected={tab === t.id}
                    aria-controls={`login-panel-${t.id}`}
                    onClick={() => setTab(t.id)}
                    className={`press min-h-11 rounded-xl text-sm font-semibold ${tab === t.id ? "bg-white text-secondary shadow-[0_1px_6px_var(--shade-08)]" : "text-muted"}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}

            <div role="tabpanel" id={`login-panel-${tab}`} aria-labelledby={showAdmin ? `login-tab-${tab}` : undefined} className="mt-5">
              {tab === "cliente" ? (
                <ClientPanel onShowAdmin={() => { setShowAdmin(true); setTab("admin"); }} />
              ) : (
                <>
                  <p className="mb-4 text-muted">Para administradores y personal de la tienda.</p>
                  <LoginForm onDone={close} />
                </>
              )}
            </div>
            <p className="mt-5 text-center text-xs text-muted">Merkado v3.0</p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function ClientPanel({ onShowAdmin }: { onShowAdmin: () => void }) {
  const { close, openRequest } = useUI();
  const { signInCustomer } = useAuth();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wholesale, setWholesale] = useState(false);

  async function run(p: string, code: string) {
    setBusy(true);
    setError("");
    try {
      await signInCustomer(p, code);
      close();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo iniciar sesión.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (digits(phone).length < 8) return setError("Ingresá un teléfono de 8 dígitos o más.");
    if (pin.length !== 4) return setError("El PIN tiene 4 dígitos.");
    return run(phone, pin);
  }

  return (
    <>
      <p className="mb-4 text-muted">Comprá como invitado, o ingresá con tu cuenta mayorista para ver tus precios.</p>
      <button type="button" onClick={() => { guest.set(true); close(); }} className={option}>
        <UserRoundCheck aria-hidden className="size-5 shrink-0 text-secondary" /> Seguir como invitado
      </button>

      <button type="button" onClick={() => setWholesale((v) => !v)} aria-expanded={wholesale} aria-controls="login-wholesale" className={`${option} mt-2`}>
        <Store aria-hidden className="size-5 shrink-0 text-secondary" /> Cuenta mayorista
        <ChevronDown aria-hidden className={`ml-auto size-5 text-muted transition-transform duration-200 ${wholesale ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
      {wholesale && (
      <motion.div id="login-wholesale" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }} className="overflow-hidden">
      <form noValidate onSubmit={submit} className="space-y-4 pt-4">
        <div>
          <label htmlFor="login-phone" className="mb-1 block">Teléfono / WhatsApp</label>
          <input id="login-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="099 000 000" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s+]/g, ""))} className="field" />
        </div>
        <div>
          <label htmlFor="login-pin" className="mb-1 block">PIN de 4 dígitos</label>
          <input id="login-pin" type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pin} onChange={(e) => setPin(digits(e.target.value))} className="field text-center text-2xl tracking-[0.6em]" />
        </div>
        {error && <p role="alert" className="rounded-xl border border-danger bg-white px-3 py-2 text-sm text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="press min-h-12 w-full rounded-2xl bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60">Ingresar</button>
        <button type="button" onClick={() => { setPhone(demoWholesale.phone); setPin(demoWholesale.pin); setError(""); }} className="press min-h-11 w-full rounded-2xl box text-secondary">
          Probar cuenta Mayorista Demo
        </button>
      </form>
      </motion.div>
      )}
      </AnimatePresence>

      <p className="mt-3 text-sm">
        ¿Todavía no tenés cuenta? <button type="button" onClick={openRequest} className="min-h-11 text-secondary underline underline-offset-4">Solicitá una cuenta mayorista</button>
      </p>
      <button type="button" onClick={onShowAdmin} className="mt-1 min-h-11 text-sm text-muted underline underline-offset-4">Acceso del personal</button>
    </>
  );
}
