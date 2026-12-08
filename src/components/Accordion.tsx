"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { Entry } from "@/data/content";

const transition = { type: "spring", duration: 0.35, bounce: 0 } as const;

export function Accordion({ entries }: { entries: Entry[] }) {
  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <Item key={entry.id} entry={entry} />
      ))}
    </div>
  );
}

function Item({ entry }: { entry: Entry }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="overflow-hidden rounded-2xl box bg-white">
      <h3 className="font-sans">
        <button
          type="button"
          id={`${id}-button`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen(!open)}
          className="flex min-h-14 w-full items-center justify-between gap-3 bg-surface px-4 py-3 text-left text-ink"
        >
          {entry.title}
          <motion.span initial={false} animate={{ rotate: open ? 180 : 0 }} transition={transition} className="shrink-0">
            <ChevronDown aria-hidden className="size-5 text-secondary" />
          </motion.span>
        </button>
      </h3>
      {/* Siempre montado para que aria-controls apunte a algo; inert lo oculta al cerrar. */}
      <motion.div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        inert={!open}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={transition}
        className="overflow-hidden"
      >
        <div className="max-w-prose space-y-2 px-4 py-4 text-muted">
          {entry.body.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
