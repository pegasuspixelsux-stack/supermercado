"use client";

import { createContext, useContext, useMemo } from "react";
import { store } from "@/data/store";
import { persisted, useHydrated } from "@/lib/persisted";

export const backgroundPresets = [
  { url: "/backgrounds/gondola.jpg", label: "Góndola de verduras" },
  { url: "/backgrounds/mercado.jpg", label: "Puesto de mercado" },
  { url: "/backgrounds/cosecha.jpg", label: "Cosecha del día" },
  { url: "/backgrounds/frutas.jpg", label: "Frutas frescas" },
];

export type StoreConfig = {
  loginBackgroundUrl: string;
  /** Nombre que se muestra en la barra, el pie, las ofertas y el título de la pestaña. */
  brandName: string;
  /** Logo subido (data URL o URL). Vacío: se usa el ícono de canasta. */
  logoUrl: string;
};

const defaults: StoreConfig = { loginBackgroundUrl: backgroundPresets[0].url, brandName: store.name, logoUrl: "" };

// Para Firestore: reemplazar este almacén por un onSnapshot y un setDoc
// sobre un documento (p. ej. config/store). La interfaz del contexto no cambia.
// Las imágenes subidas deberían ir a Storage y guardar acá solo la URL.
const configStore = persisted<StoreConfig>("config", defaults);

const actions = {
  /** Devuelve false si no se pudo guardar (por ejemplo, imagen demasiado grande). */
  setLoginBackground: (loginBackgroundUrl: string) => configStore.set((c) => ({ ...c, loginBackgroundUrl })),
  /** Devuelve false si no se pudo guardar (por ejemplo, logo demasiado grande). */
  setBrand: (brandName: string, logoUrl: string) => configStore.set((c) => ({ ...c, brandName, logoUrl })),
  /** Vuelve al fondo por defecto sin tocar la marca. */
  restoreDefaults: () => configStore.set((c) => ({ ...c, loginBackgroundUrl: defaults.loginBackgroundUrl })),
  restoreBrand: () => configStore.set((c) => ({ ...c, brandName: defaults.brandName, logoUrl: defaults.logoUrl })),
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

/**
 * Nombre y logo de la tienda. Lee el almacén directamente, así funciona en cualquier
 * componente, aunque esté fuera de StoreConfigProvider.
 */
export function useBrand() {
  const config = configStore.useValue();
  return { name: config.brandName?.trim() || store.name, logoUrl: config.logoUrl ?? "" };
}

/** Valor CSS seguro para background-image. */
export const cssUrl = (url: string) => `url(${JSON.stringify(url)})`;
