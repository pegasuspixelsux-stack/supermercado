"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

const ID = "buscar";
let pending = false;

export function focusSearch() {
  const input = document.getElementById(ID);
  window.scrollTo({ top: 0 });
  input?.focus({ preventScroll: true });
}

/** Pide el foco para cuando la portada vuelva a mostrarse. */
export function requestSearch() {
  pending = true;
}

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!pending) return;
    const frame = requestAnimationFrame(() => {
      pending = false;
      focusSearch();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div role="search" className="search-dock sticky top-16 z-20 py-2">
      <div className="relative">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
      <input
        ref={input}
        id={ID}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Buscar productos por nombre o categoría"
        placeholder="Buscar productos o categorías"
        enterKeyHint="search"
        className="h-12 w-full rounded-2xl box bg-white pr-12 pl-12 text-base placeholder:text-muted"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
          aria-label="Borrar búsqueda"
          className="press absolute top-0.5 right-0.5 grid size-11 place-items-center text-muted"
        >
          <X aria-hidden className="size-5" />
        </button>
      )}
      </div>
    </div>
  );
}
