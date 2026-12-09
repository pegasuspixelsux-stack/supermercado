import { persisted } from "@/lib/persisted";

/** Favoritos de cada mayorista: clave del carrito (producto o producto::presentación) y cantidad habitual. */
export const favoritesStore = persisted<Record<string, Record<string, number>>>("favorites", {});

const EMPTY: Record<string, number> = {};

export function useFavorites(clientId?: string) {
  const all = favoritesStore.useValue();
  return (clientId && all[clientId]) || EMPTY;
}

export function setFavorite(clientId: string, key: string, quantity: number) {
  favoritesStore.set((all) => {
    const mine = { ...(all[clientId] ?? {}) };
    if (quantity > 0) mine[key] = Math.min(quantity, 99);
    else delete mine[key];
    return { ...all, [clientId]: mine };
  });
}
