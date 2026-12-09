"use client";

import { createContext, useContext, useMemo } from "react";
import { seedOrders, seedUsers } from "@/data/seed";
import { persisted } from "@/lib/persisted";
import type { Order, OrderStatus, User } from "@/lib/types";

const orders = persisted<Order[]>("orders", seedOrders);
export const usersStore = persisted<User[]>("users", seedUsers);
/** Pedidos hechos desde este navegador, para que un invitado pueda seguirlos. */
const ownOrderIds = persisted<string[]>("own-orders", []);

const actions = {
  placeOrder(input: Omit<Order, "id" | "status" | "createdAt">, own = true): Order {
    const next = Math.max(1000, ...orders.get().map((o) => Number(o.id.slice(3)) || 0)) + 1;
    const order: Order = { ...input, id: `SD-${next}`, status: "Pendiente", createdAt: new Date().toISOString() };
    orders.set((all) => [order, ...all]);
    if (own) ownOrderIds.set((ids) => [order.id, ...ids]);
    return order;
  },
  setStatus: (id: string, status: OrderStatus) =>
    orders.set((all) => all.map((o) => (o.id === id ? { ...o, status } : o))),
  setDriver: (id: string, driverId: string | undefined) =>
    orders.set((all) => all.map((o) => (o.id === id ? { ...o, driverId } : o))),
  addUser: (user: Omit<User, "id">) => usersStore.set((all) => [...all, { ...user, id: crypto.randomUUID() }]),
  toggleUser: (id: string) =>
    usersStore.set((all) => all.map((u) => (u.id === id ? { ...u, active: !u.active } : u))),
};

type Data = { orders: Order[]; users: User[]; ownOrderIds: string[] } & typeof actions;

const DataContext = createContext<Data | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const orderList = orders.useValue();
  const userList = usersStore.useValue();
  const own = ownOrderIds.useValue();
  const value = useMemo(
    () => ({ orders: orderList, users: userList, ownOrderIds: own, ...actions }),
    [orderList, userList, own],
  );
  return <DataContext value={value}>{children}</DataContext>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData debe usarse dentro de DataProvider");
  return context;
}
