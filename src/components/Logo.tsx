"use client";

import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcon";
import { useBrand } from "@/context/StoreConfigContext";

export function Logo({ compact = false }: { compact?: boolean }) {
  const { name } = useBrand();
  return (
    <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2">
      <BrandIcon />
      <span className={`font-display text-[1.05rem] font-medium ${compact ? "md:sr-only lg:not-sr-only" : ""}`}>
        {name}
      </span>
    </Link>
  );
}
