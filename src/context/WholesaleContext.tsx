"use client";

import { createContext, useContext, useMemo } from "react";
import type { Product } from "@/data/products";
import { seedTiers, seedWholesaleClients, type PriceTierConfig, type TierLevel, type WholesaleClient } from "@/data/tiers";
import { digits } from "@/lib/format";
import { persisted } from "@/lib/persisted";
import { getEffectivePrice } from "@/lib/pricing";

// Para Firestore: colecciones wholesaleClients y priceTiers; el PIN se valida en el servidor.
const clientsStore = persisted<WholesaleClient[]>("wholesale-clients", seedWholesaleClients);
const tiersStore = persisted<PriceTierConfig[]>("price-tiers", seedTiers);
const sessionStore = persisted<string | null>("wholesale-session", null);

export async function signInWholesale(phone: string, pin: string): Promise<WholesaleClient> {
  const client = clientsStore.get().find((c) => digits(c.phone) === digits(phone) && c.pin === pin);
  if (!client) throw new Error("Teléfono o PIN incorrectos.");
  if (!client.active) throw new Error("La cuenta está suspendida. Contactá a la tienda.");
  sessionStore.set(client.id);
  return client;
}

export const signOutWholesale = () => sessionStore.set(null);

const actions = {
  signIn: signInWholesale,
  signOut: signOutWholesale,
  createClient: (client: Omit<WholesaleClient, "id">) =>
    clientsStore.set((all) => [...all, { ...client, id: crypto.randomUUID() }]),
  updateClient: (id: string, patch: Partial<WholesaleClient>) =>
    clientsStore.set((all) => all.map((c) => (c.id === id ? { ...c, ...patch } : c))),
  removeClient: (id: string) => clientsStore.set((all) => all.filter((c) => c.id !== id)),
  updateTier: (level: TierLevel, patch: Partial<PriceTierConfig>) =>
    tiersStore.set((all) => all.map((t) => (t.level === level ? { ...t, ...patch } : t))),
};

type Wholesale = {
  clients: WholesaleClient[];
  tiers: PriceTierConfig[];
  /** null para el público general, o si la cuenta fue suspendida o eliminada. */
  client: WholesaleClient | null;
  tierName: string;
  priceOf: (product: Product) => ReturnType<typeof getEffectivePrice>;
} & typeof actions;

const WholesaleContext = createContext<Wholesale | null>(null);

export function WholesaleProvider({ children }: { children: React.ReactNode }) {
  const clients = clientsStore.useValue();
  const tiers = tiersStore.useValue();
  const sessionId = sessionStore.useValue();
  const value = useMemo<Wholesale>(() => {
    const client = clients.find((c) => c.id === sessionId && c.active) ?? null;
    return {
      clients,
      tiers,
      client,
      tierName: tiers.find((t) => t.level === client?.level)?.name ?? "",
      priceOf: (product) => getEffectivePrice(product, client, tiers),
      ...actions,
    };
  }, [clients, tiers, sessionId]);
  return <WholesaleContext value={value}>{children}</WholesaleContext>;
}

export function useWholesale() {
  const context = useContext(WholesaleContext);
  if (!context) throw new Error("useWholesale debe usarse dentro de WholesaleProvider");
  return context;
}
