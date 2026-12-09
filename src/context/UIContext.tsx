"use client";

import { createContext, useContext, useMemo, useState } from "react";

type Panel = "cart" | "menu" | "login" | "request" | null;
export type LoginTab = "cliente" | "admin";
type UI = {
  panel: Panel;
  loginTab: LoginTab;
  openCart: () => void;
  openMenu: () => void;
  openWholesale: () => void;
  openLogin: (tab?: LoginTab) => void;
  openRequest: () => void;
  close: () => void;
};

const UIContext = createContext<UI | null>(null);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [loginTab, setLoginTab] = useState<LoginTab>("cliente");
  const actions = useMemo(() => {
    const openLogin = (tab: LoginTab = "cliente") => {
      setLoginTab(tab);
      setPanel("login");
    };
    // Todo acceso (invitado, mayorista o personal) pasa por la misma ventana.
    return { openCart: () => setPanel("cart"), openMenu: () => setPanel("menu"), openWholesale: () => openLogin("cliente"), openLogin, openRequest: () => setPanel("request"), close: () => setPanel(null) };
  }, []);
  const value = useMemo(() => ({ panel, loginTab, ...actions }), [panel, loginTab, actions]);
  return <UIContext value={value}>{children}</UIContext>;
}

export function useUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI debe usarse dentro de UIProvider");
  return context;
}
