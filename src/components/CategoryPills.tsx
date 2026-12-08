"use client";

import { motion } from "framer-motion";
import { categories } from "@/data/products";
import type { Filter } from "@/components/Storefront";

const options: Filter[] = ["Todos", ...categories];

export function CategoryPills({ value, onChange }: { value: Filter; onChange: (v: Filter) => void }) {
  return (
    <motion.div layoutScroll role="group" aria-label="Categorías" className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 md:flex-wrap">
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={(e) => {
              onChange(option);
              e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
            }}
            className={`press relative min-h-11 shrink-0 px-3 text-base whitespace-nowrap ${active ? "font-bold text-secondary" : "font-semibold text-muted hover:text-ink"}`}
          >
            {active && (
              <motion.span layoutId="category-indicator" transition={{ type: "spring", duration: 0.4, bounce: 0.15 }} className="absolute inset-x-3 bottom-1 h-[3px] rounded-full bg-secondary" />
            )}
            <span className="relative">{option}</span>
          </button>
        );
      })}
    </motion.div>
  );
}
