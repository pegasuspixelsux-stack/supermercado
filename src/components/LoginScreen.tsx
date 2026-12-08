"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { demoAdmin, useAuth } from "@/context/AuthContext";
import { cssUrl, useStoreConfig } from "@/context/StoreConfigContext";
import { digits } from "@/lib/format";
import { persisted } from "@/lib/persisted";
import type { Session } from "@/lib/types";
import { Logo } from "@/components/Logo";

const demoCustomer = { phone: "099 000 001", pin: "1234" };

/** Solo el usuario, nunca la contraseña. */
const remembered = persisted<string>("remember-username", "");

const tap = { whileTap: { scale: 0.97 }, transition: { type: "spring", duration: 0.25, bounce: 0.2 } } as const;
const primary = "flex min-h-12 w-full items-center justify-center rounded-xl bg-primary text-on-primary hover:bg-primary-hover px-4 disabled:opacity-60";
const secondary = "min-h-11 rounded-xl box bg-white px-3 text-sm hover:bg-surface";
const link = "inline-flex min-h-11 items-center gap-2 text-secondary underline-offset-4 hover:underline";
const alert = "rounded-xl border border-danger bg-white px-3 py-2 text-sm text-danger";

export function LoginScreen() {
  const { loginBackgroundUrl, ready } = useStoreConfig();

  return (
    <main
      data-testid="login-screen"
      className="grid min-h-screen w-full grid-cols-1 bg-ink bg-cover bg-center md:grid-cols-2"
      style={ready ? { backgroundImage: cssUrl(loginBackgroundUrl) } : undefined}
    >
      <div data-testid="login-panel" className="flex md:order-last min-h-screen items-center justify-center bg-white/50 p-4 pb-[calc(var(--tabbar)+6rem)] backdrop-blur-md sm:p-10 sm:pb-[calc(var(--tabbar)+6rem)] md:pb-24">
        <div className="w-full max-w-md rounded-3xl box bg-white/95 p-6">
          <Link href="/" className={link}>
            <ArrowLeft aria-hidden className="size-5" /> Volver al sitio
          </Link>
          <div className="mt-4"><Logo /></div>
          {ready ? <LoginForm /> : <p className="mt-6">Cargando…</p>}
        </div>
      </div>
      <div data-testid="login-showcase" aria-hidden className="hidden bg-transparent md:flex" />
    </main>
  );
}

function LoginForm() {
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

  async function run(signIn: () => Promise<Session>) {
    setBusy(true);
    setError("");
    try {
      const session = await signIn();
      setPassword("");
      router.push(session.role === "Admin" ? "/dashboard" : "/pedidos");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo iniciar sesión.");
    } finally {
      setBusy(false);
    }
  }

  // Un email entra como Admin/Staff; un teléfono, como Cliente/Mayorista con PIN.
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const user = username.trim();
    if (user.includes("@")) {
      if (!password) return setError("Ingresá tu contraseña.");
      return run(() => auth.signInStaff(user, password));
    }
    if (digits(user).length < 8) return setError("Ingresá tu email o un teléfono de 8 dígitos o más.");
    if (!/^\d{4}$/.test(password)) return setError("Con teléfono, la contraseña es tu PIN de 4 dígitos.");
    return run(() => auth.signInCustomer(user, password));
  }

  if (auth.session) {
    const admin = auth.session.role === "Admin";
    return (
      <div className="mt-4 space-y-3">
        <h1 className="text-3xl">Mi cuenta</h1>
        <p>{auth.session.name} ({auth.session.role})</p>
        <Link href={admin ? "/dashboard" : "/pedidos"} className={primary}>{admin ? "Ir al Panel Admin" : "Ver mis pedidos"}</Link>
        <motion.button {...tap} type="button" onClick={() => auth.signOut()} className={`${secondary} w-full`}>Cerrar sesión</motion.button>
      </div>
    );
  }

  if (resetting) return <ResetPassword initial={username} onBack={() => setResetting(false)} />;

  return (
    <>
      <h1 className="mt-4 text-3xl">Iniciar sesión</h1>
      <p className="mt-1">Mirá tus pedidos o administrá la tienda.</p>
      <form noValidate onSubmit={submit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="login-user" className="mb-1 block">Usuario o email</label>
          <input id="login-user" autoComplete="username" autoCapitalize="none" placeholder="Email o teléfono" value={username} onChange={(e) => changeUsername(e.target.value)} className="field " />
        </div>
        <div>
          <label htmlFor="login-password" className="mb-1 block">Contraseña</label>
          <input id="login-password" type="password" autoComplete="current-password" placeholder="Contraseña o PIN" value={password} onChange={(e) => setPassword(e.target.value)} className="field " />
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

      <div className="mt-5 border-t border-line pt-4">
        <p className="mb-2 text-sm">Acceso de demostración</p>
        <div className="grid grid-cols-2 gap-2">
          <motion.button {...tap} type="button" className={secondary} onClick={() => { changeUsername(demoAdmin.email); setPassword(demoAdmin.password); setError(""); }}>
            Completar Admin
          </motion.button>
          <motion.button {...tap} type="button" className={secondary} onClick={() => { changeUsername(demoCustomer.phone); setPassword(demoCustomer.pin); setError(""); }}>
            Completar Cliente
          </motion.button>
        </div>
        <motion.button {...tap} type="button" disabled={busy} onClick={() => run(() => auth.signInStaff(demoAdmin.email, demoAdmin.password))} className={`${secondary} mt-2 w-full`}>
          Entrar como Admin
        </motion.button>
      </div>
    </>
  );
}

function ResetPassword({ initial, onBack }: { initial: string; onBack: () => void }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mt-4 space-y-4">
      <h1 className="text-3xl">Recuperar contraseña</h1>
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
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && digits(value).length < 8) return setError("Ingresá un email o un teléfono válido.");
            setDone(true);
          }}
        >
          <div>
            <label htmlFor="reset-user" className="mb-1 block">Email o teléfono de la cuenta</label>
            <input id="reset-user" autoFocus value={value} onChange={(e) => setValue(e.target.value)} className="field " />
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
