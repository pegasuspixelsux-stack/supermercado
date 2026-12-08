"use client";

/**
 * Autenticación de demostración, 100% en el navegador: NO protege nada.
 * Para Firebase Auth, reemplazar el cuerpo de estas funciones (ya son async)
 * y alimentar `session` con onAuthStateChanged. La UI no cambia.
 * La autorización real debe aplicarse además en el servidor o en las reglas.
 */
import { createContext, useContext, useMemo } from "react";
import { usersStore } from "@/context/DataContext";
import { signInWholesale, signOutWholesale } from "@/context/WholesaleContext";
import { digits } from "@/lib/format";
import { persisted, useHydrated } from "@/lib/persisted";
import type { Session, User } from "@/lib/types";

export const demoAdmin = { email: "admin@demo.example", password: "demo1234" };

const sessionStore = persisted<Session | null>("session", null);

function start(user: User): Session {
  const session = { userId: user.id, name: user.name, role: user.role, phone: user.phone };
  sessionStore.set(session);
  return session;
}

const actions = {
  async signInStaff(email: string, password: string): Promise<Session> {
    const user = usersStore.get().find((u) => u.role === "Admin" && u.email === email.trim().toLowerCase());
    if (!user || !user.active || password !== demoAdmin.password) {
      throw new Error("Email o contraseña incorrectos.");
    }
    return start(user);
  },
  async signInCustomer(phone: string, pin: string): Promise<Session> {
    const wholesale = await signInWholesale(phone, pin).catch(() => null);
    if (wholesale) {
      const session: Session = { userId: wholesale.id, name: wholesale.name, role: "Mayorista", phone: wholesale.phone };
      sessionStore.set(session);
      return session;
    }
    const user = usersStore.get().find((u) => u.role !== "Admin" && digits(u.phone) === digits(phone));
    if (!user || user.pin !== pin) throw new Error("Teléfono o PIN incorrectos.");
    if (!user.active) throw new Error("La cuenta está inactiva. Contactá a la tienda.");
    return start(user);
  },
  async signOut() {
    signOutWholesale();
    sessionStore.set(null);
  },
};

type Auth = { session: Session | null; ready: boolean } & typeof actions;

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const session = sessionStore.useValue();
  const ready = useHydrated();
  const value = useMemo(() => ({ session, ready, ...actions }), [session, ready]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
