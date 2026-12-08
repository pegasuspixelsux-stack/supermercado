"use client";

import { createContext, useContext, useMemo } from "react";
import { persisted, useHydrated } from "@/lib/persisted";

export const backgroundPresets = [
  { url: "/backgrounds/gondola.jpg", label: "Góndola de verduras" },
  { url: "/backgrounds/mercado.jpg", label: "Puesto de mercado" },
  { url: "/backgrounds/cosecha.jpg", label: "Cosecha del día" },
  { url: "/backgrounds/frutas.jpg", label: "Frutas frescas" },
];

export type StoreConfig = { loginBackgroundUrl: string };

const defaults: StoreConfig = { loginBackgroundUrl: backgroundPresets[0].url };

// Para Firestore: reemplazar este almacén por un onSnapshot y un setDoc
// sobre un documento (p. ej. config/store). La interfaz del contexto no cambia.
// Las imágenes subidas deberían ir a Storage y guardar acá solo la URL.
const configStore = persisted<StoreConfig>("config", defaults);

const actions = {
  /** Devuelve false si no se pudo guardar (por ejemplo, imagen demasiado grande). */
  setLoginBackground: (loginBackgroundUrl: string) => configStore.set((c) => ({ ...c, loginBackgroundUrl })),
  restoreDefaults: () => configStore.set(defaults),
};

type Value = StoreConfig & { ready: boolean } & typeof actions;

const StoreConfigContext = createContext<Value | null>(null);

export function StoreConfigProvider({ children }: { children: React.ReactNode }) {
  const config = configStore.useValue();
  const ready = useHydrated();
  const value = useMemo(() => ({ ...defaults, ...config, ready, ...actions }), [config, ready]);
  return <StoreConfigContext value={value}>{children}</StoreConfigContext>;
}

export function useStoreConfig() {
  const context = useContext(StoreConfigContext);
  if (!context) throw new Error("useStoreConfig debe usarse dentro de StoreConfigProvider");
  return context;
}

/** Valor CSS seguro para background-image. */
export const cssUrl = (url: string) => `url(${JSON.stringify(url)})`;
