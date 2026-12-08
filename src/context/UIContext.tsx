"use client";

import { createContext, useContext, useMemo, useState } from "react";

type Panel = "cart" | "menu" | "wholesale" | null;
type UI = { panel: Panel; openCart: () => void; openMenu: () => void; openWholesale: () => void; close: () => void };

const UIContext = createContext<UI | null>(null);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const actions = useMemo(
    () => ({ openCart: () => setPanel("cart"), openMenu: () => setPanel("menu"), openWholesale: () => setPanel("wholesale"), close: () => setPanel(null) }),
    [],
  );
  const value = useMemo(() => ({ panel, ...actions }), [panel, actions]);
  return <UIContext value={value}>{children}</UIContext>;
}

export function useUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI debe usarse dentro de UIProvider");
  return context;
}
