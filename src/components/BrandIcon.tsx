"use client";

import { useEffect } from "react";
import Image from "next/image";
import { ShoppingBasket } from "lucide-react";
import { store } from "@/data/store";
import { useBrand } from "@/context/StoreConfigContext";

/**
 * Ícono de la tienda: el logo subido desde Configuración o, si no hay, la canasta.
 * `box` da forma y fondo al ícono por defecto; el logo va sobre blanco para que se vea en cualquier fondo.
 */
export function BrandIcon({ size = "size-9", iconSize = "size-5", box = "rounded-xl bg-primary text-white" }: {
  size?: string;
  iconSize?: string;
  box?: string;
}) {
  const { logoUrl } = useBrand();
  if (logoUrl) {
    return (
      <span className={`relative block shrink-0 overflow-hidden rounded-xl bg-white ${size}`}>
        <Image src={logoUrl} alt="" fill unoptimized sizes="40px" className="object-contain p-0.5" />
      </span>
    );
  }
  return (
    <span className={`grid shrink-0 place-items-center ${size} ${box}`}>
      <ShoppingBasket aria-hidden className={iconSize} />
    </span>
  );
}

/** Lleva el nombre y el logo configurados al título de la pestaña y al favicon. */
export function BrandHead() {
  const { name, logoUrl } = useBrand();

  useEffect(() => {
    if (name === store.name) return;
    // Recuerda el último título escrito: si el nombre nuevo contiene el original, no lo reemplaza dos veces.
    let written = "";
    const apply = () => {
      if (document.title === written || !document.title.includes(store.name)) return;
      written = document.title.replaceAll(store.name, name);
      document.title = written;
    };
    apply();
    // Next cambia el título al navegar: se vuelve a reemplazar.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [name]);

  useEffect(() => {
    if (!logoUrl) return;
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = logoUrl;
    link.dataset.brand = "";
    document.head.appendChild(link);
    return () => link.remove();
  }, [logoUrl]);

  return null;
}
