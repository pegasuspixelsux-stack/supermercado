"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { X } from "lucide-react";
import { useHydrated } from "@/lib/persisted";
import { useModal } from "@/components/useModal";

type Props = { open: boolean; onClose: () => void; title: string; children: React.ReactNode };

/** Panel modal que entra por la derecha. Cierra con Escape, el fondo, el botón o arrastrando el encabezado. */
export function Drawer({ open, onClose, title, children }: Props) {
  const hydrated = useHydrated();
  const closeButton = useRef<HTMLButtonElement>(null);
  const drag = useDragControls();
  useModal(open, onClose, closeButton);

  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="overlay" className="fixed inset-0 z-50" exit={{ opacity: 1, transition: { duration: 0.3 } }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", duration: 0.4, bounce: 0 }}
            drag="x"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 1 }}
            onDragEnd={(_, info) => {
              if (info.offset.x > 120 || info.velocity.x > 500) onClose();
            }}
            className="fixed inset-y-0 right-0 flex w-[min(100%,26rem)] glass-sheet flex-col shadow-2xl"
          >
            <div onPointerDown={(e) => drag.start(e)} className="flex touch-none items-center justify-between gap-2 border-b border-line py-2 pr-2 pl-5">
              <h2 className="text-xl">{title}</h2>
              <button
                ref={closeButton}
                type="button"
                onClick={onClose}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Cerrar"
                className="press grid size-11 place-items-center rounded-xl hover:bg-surface"
              >
                <X aria-hidden className="size-6" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
