"use client";

import { UserRound, UserRoundCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useUI } from "@/context/UIContext";
import { useWholesale } from "@/context/WholesaleContext";
import { guest } from "@/lib/guest";

/** Menú superior: cada visitante empieza como invitado; este botón abre el inicio de sesión. */
export function AccessMenu() {
  const { session } = useAuth();
  const { client } = useWholesale();
  const { openLogin } = useUI();
  const asGuest = guest.useValue();
  if (session || client) return null;

  return (
    <button type="button" onClick={() => openLogin()} className="press hidden min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium hover:bg-current/10 md:flex">
      {asGuest ? <UserRoundCheck aria-hidden className="size-5" /> : <UserRound aria-hidden className="size-5" />}
      {asGuest ? "Invitado" : "Iniciar sesión"}
    </button>
  );
}
