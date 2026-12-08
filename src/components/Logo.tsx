import Link from "next/link";
import { ShoppingBasket } from "lucide-react";
import { store } from "@/data/store";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
        <ShoppingBasket aria-hidden className="size-5" />
      </span>
      <span className={`font-display text-[1.05rem] font-medium ${compact ? "md:sr-only lg:not-sr-only" : ""}`}>
        {store.name}
      </span>
    </Link>
  );
}
