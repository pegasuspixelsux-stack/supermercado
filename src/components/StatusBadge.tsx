import type { OrderStatus } from "@/lib/types";

export const statusTone: Record<OrderStatus, string> = {
  Pendiente: "border border-primary bg-primary/15 text-ink",
  Preparando: "border border-secondary bg-white text-secondary",
  "En Camino": "border border-secondary bg-secondary/10 text-secondary",
  Entregado: "border border-secondary bg-secondary text-white",
  Cancelado: "border border-field bg-surface text-ink",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`rounded-2xl px-3 py-1 text-sm whitespace-nowrap ${statusTone[status]}`}>{status}</span>;
}
