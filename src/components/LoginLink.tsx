"use client";

import { useUI, type LoginTab } from "@/context/UIContext";

/** Enlace de texto que abre el inicio de sesión sobre la página actual. */
export function LoginLink({ className, children, tab = "cliente" }: { className?: string; children: React.ReactNode; tab?: LoginTab }) {
  const { openLogin } = useUI();
  return <button type="button" onClick={() => openLogin(tab)} className={className}>{children}</button>;
}
