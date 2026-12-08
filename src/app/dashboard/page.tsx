import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/admin/Dashboard";

export const metadata: Metadata = { title: "Panel Admin | Supermercado Demo" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-[60dvh] p-6 text-muted">Cargando panel…</main>}>
      <Dashboard />
    </Suspense>
  );
}
