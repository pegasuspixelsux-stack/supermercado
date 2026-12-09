"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { Category } from "@/data/products";
import { store } from "@/data/store";
import { money } from "@/lib/format";
import { offersStore } from "@/lib/offers";

const INTERVAL = 6000;

export function PromoBanner({ onShop }: { onShop: (category: Category) => void }) {
  const offers = offersStore.useValue();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const offer = offers[index];

  useEffect(() => {
    if (paused || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % offers.length), INTERVAL);
    return () => clearTimeout(timer);
  }, [index, paused, held, offers.length]);

  return (
    <section
      id="ofertas"
      aria-roledescription="carrusel"
      aria-labelledby="promo-titulo"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
      // 2:1 en móvil con el texto abajo a la izquierda. El fondo oscuro cubre la carga de la foto.
      className="on-dark box relative isolate mt-1 flex aspect-[2/1] flex-col justify-end overflow-hidden rounded-3xl bg-ink p-5 text-white sm:aspect-auto sm:min-h-96 sm:p-8 md:aspect-[3/1]"
    >
      {offers.map((o, i) => (
        <Image
          key={o.category}
          src={o.image}
          unoptimized={!o.image.startsWith("/")}
          alt=""
          fill
          preload={i === 0}
          sizes="(min-width: 1440px) 1408px, 100vw"
          className={`-z-10 object-cover transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {/* Velo oscuro: asegura el contraste del texto blanco sobre cualquier foto. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/70 via-35% to-transparent to-70%" />

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="max-w-xl">
          <h1 id="promo-titulo" className="text-xl text-white sm:text-4xl">{offer.title}</h1>
          <p className="mt-2 hidden sm:block">
            {offer.text} Envío gratis desde <span className="whitespace-nowrap">{money(store.freeDeliveryFrom)}</span>.
          </p>
        </div>
        <button type="button" onClick={() => onShop(offer.category)} className="press min-h-11 shrink-0 rounded-2xl bg-primary px-5 sm:min-h-12 sm:px-6 text-on-primary hover:bg-primary-hover">
          Ver ofertas
        </button>
      </div>

      <button type="button" aria-label={paused ? "Reanudar ofertas" : "Pausar ofertas"} onClick={() => setPaused(!paused)} className="absolute top-5 right-5 sm:top-8 sm:right-8 grid size-11 place-items-center rounded-full bg-black/45">
        {paused ? <Play aria-hidden className="size-5" /> : <Pause aria-hidden className="size-5" />}
      </button>
    </section>
  );
}
