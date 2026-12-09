"use client";

import { Heart } from "lucide-react";
import { useWholesale } from "@/context/WholesaleContext";
import { setFavorite, useFavorites } from "@/lib/favorites";

/** Solo para mayoristas. Guarda la cantidad que se esté usando; tocarlo con otra cantidad la actualiza. */
export function FavoriteButton({ productKey, name, quantity, className = "" }: { productKey: string; name: string; quantity: number; className?: string }) {
  const { client } = useWholesale();
  const favorites = useFavorites(client?.id);
  if (!client) return null;
  const saved = favorites[productKey];
  const same = saved === quantity;
  const label = saved === undefined ? `Guardar ${name} en favoritos` : same ? `Quitar ${name} de favoritos` : `Actualizar cantidad favorita de ${name}`;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved !== undefined}
      title={saved === undefined ? `Guardar en favoritos (${quantity})` : `Favorito: ${saved}`}
      onClick={(e) => {
        e.preventDefault();
        setFavorite(client.id, productKey, same ? 0 : quantity);
      }}
      className={`press grid size-11 shrink-0 place-items-center rounded-full bg-white box text-secondary ${className}`}
    >
      <Heart aria-hidden className={`size-5 ${saved !== undefined ? "fill-current" : ""}`} />
    </button>
  );
}
