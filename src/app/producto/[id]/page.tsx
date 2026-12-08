import { Suspense } from "react";
import { ProductDetail } from "@/components/ProductDetail";
import { seedProducts } from "@/data/products";

export function generateStaticParams() {
  return seedProducts.map((p) => ({ id: p.id }));
}

export default function ProductPage() {
  return (
    <Suspense fallback={<main className="min-h-[60dvh] p-6 text-muted">Cargando producto…</main>}>
      <ProductDetail />
    </Suspense>
  );
}
