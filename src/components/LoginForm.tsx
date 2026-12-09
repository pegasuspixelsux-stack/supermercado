"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { demoAdmin, useAuth } from "@/context/AuthContext";
import { persisted } from "@/lib/persisted";

/** Solo el usuario, nunca la contraseña. */
const remembered = persisted<string>("remember-username", "");

const tap = { whileTap: { scale: 0.97 }, transition: { type: "spring", duration: 0.25, bounce: 0.2 } } as const;
const primary = "flex min-h-12 w-full items-center justify-center rounded-xl bg-primary text-on-primary hover:bg-primary-hover px-4 disabled:opacity-60";
const secondary = "min-h-11 rounded-xl box bg-white px-3 text-sm hover:bg-surface";
const link = "inline-flex min-h-11 items-center gap-2 text-secondary underline-offset-4 hover:underline";
const alert = "rounded-xl border border-danger bg-white px-3 py-2 text-sm text-danger";

/**
 * Entrada del personal de la tienda. Los clientes no tienen panel: los mayoristas entran por
 * "Acceso Mayorista" y solo ven sus favoritos y pedidos.
 */
export function LoginForm({ onDone }: { onDone: () => void }) {
  const auth = useAuth();
  const router = useRouter();
  const saved = remembered.useValue();
  const [username, setUsername] = useState(saved);
  const [remember, setRemember] = useState(Boolean(saved));
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);

  function changeUsername(value: string) {
    setUsername(value);
    if (remember) remembered.set(value.trim());
  }

  async function run(email: string, secret: string) {
    setBusy(true);
    setError("");
    try {
      await auth.signInStaff(email, secret);
      setPassword("");
      onDone();
      router.push("/dashboard");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo iniciar sesión.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const user = username.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user)) return setError("Ingresá el email de tu usuario.");
    if (!password) return setError("Ingresá tu contraseña.");
    return run(user, password);
  }

  if (resetting) return <ResetPassword initial={username} onBack={() => setResetting(false)} />;

  return (
    <>
      <form noValidate onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="login-user" className="mb-1 block">Usuario o email</label>
          <input id="login-user" type="email" autoComplete="username" autoCapitalize="none" placeholder="usuario@tienda.com" value={username} onChange={(e) => changeUsername(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="login-password" className="mb-1 block">Contraseña</label>
          <input id="login-password" type="password" autoComplete="current-password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
          <label className="flex min-h-11 items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => {
                setRemember(e.target.checked);
                remembered.set(e.target.checked ? username.trim() : "");
              }}
              className="size-5"
            />
            <span lang="en">Remember my username</span>
          </label>
          <button type="button" lang="en" onClick={() => setResetting(true)} className={link}>Forgot password?</button>
        </div>
        {error && <p role="alert" className={alert}>{error}</p>}
        <motion.button {...tap} type="submit" disabled={busy} className={primary}>Iniciar Sesión</motion.button>
      </form>

      <div className="mt-4 border-t border-line pt-3">
        <p className="mb-2 text-sm">Acceso de demostración</p>
        <div className="grid grid-cols-2 gap-2">
          <motion.button {...tap} type="button" className={secondary} onClick={() => { changeUsername(demoAdmin.email); setPassword(demoAdmin.password); setError(""); }}>
            Completar Admin
          </motion.button>
          <motion.button {...tap} type="button" disabled={busy} onClick={() => run(demoAdmin.email, demoAdmin.password)} className={secondary}>
            Entrar como Admin
          </motion.button>
        </div>
      </div>
    </>
  );
}

function ResetPassword({ initial, onBack }: { initial: string; onBack: () => void }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="space-y-4">
      <h2 className="text-3xl">Recuperar contraseña</h2>
      {done ? (
        <p role="status" className="flex gap-3">
          <CircleCheck aria-hidden className="size-6 shrink-0 text-secondary" />
          Solicitud registrada para {value.trim()}. Como es una demo, no se envía ningún correo ni SMS.
        </p>
      ) : (
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return setError("Ingresá un email válido.");
            setDone(true);
          }}
        >
          <div>
            <label htmlFor="reset-user" className="mb-1 block">Email de la cuenta</label>
            <input id="reset-user" autoFocus value={value} onChange={(e) => setValue(e.target.value)} className="field" />
          </div>
          {error && <p role="alert" className={alert}>{error}</p>}
          <motion.button {...tap} type="submit" className={primary}>Enviar instrucciones</motion.button>
        </form>
      )}
      <button type="button" onClick={onBack} className={link}>
        <ArrowLeft aria-hidden className="size-5" /> Volver a iniciar sesión
      </button>
    </motion.div>
  );
}
