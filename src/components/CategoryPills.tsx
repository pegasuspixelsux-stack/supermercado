"use client";

import { motion } from "framer-motion";
import { CategoryIcon } from "@/components/CategoryIcons";
import { categories } from "@/data/products";
import type { Filter } from "@/components/Storefront";

const options: Filter[] = ["Todos", ...categories];

export function CategoryPills({ value, onChange }: { value: Filter; onChange: (v: Filter) => void }) {
  return (
    <motion.div layoutScroll role="group" aria-label="Categorías" className="no-scrollbar -mx-4 mt-3 flex gap-0 overflow-x-auto px-4 py-1 md:mx-0 md:mt-0 md:shrink-0 md:gap-1 md:overflow-visible md:px-0 md:py-0">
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
            className={`press relative flex w-20 shrink-0 flex-col items-start justify-start gap-1.5 pt-1 pb-2.5 text-left text-sm leading-tight md:w-auto md:flex-row md:items-center md:px-3 md:py-3.5 md:text-base ${active ? "font-bold text-secondary" : "font-semibold text-muted hover:text-ink"}`}
          >
            {active && (
              <motion.span layoutId="category-indicator" transition={{ type: "spring", duration: 0.4, bounce: 0.15 }} className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-secondary md:inset-x-3" />
            )}
            <span className={`box grid size-14 place-items-center rounded-2xl transition-colors md:hidden ${active ? "bg-secondary text-white" : "bg-surface text-secondary"}`}>
              <CategoryIcon name={option} className="size-9" />
            </span>
            <span className="relative md:whitespace-nowrap">{option}</span>
          </button>
        );
      })}
    </motion.div>
  );
}
