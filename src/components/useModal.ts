"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Comportamiento modal común: página inerte, sin scroll, Escape y foco de ida y vuelta. */
export function useModal(open: boolean, onClose: () => void, initialFocus: RefObject<HTMLElement | null>) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const page = document.getElementById("page");
    const root = document.documentElement;
    page?.setAttribute("inert", "");
    root.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => initialFocus.current?.focus({ preventScroll: true }));
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      page?.removeAttribute("inert");
      root.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, [open, initialFocus]);
}
