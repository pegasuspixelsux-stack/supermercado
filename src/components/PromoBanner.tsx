"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { BrandIcon } from "@/components/BrandIcon";
import { useBrand } from "@/context/StoreConfigContext";
import type { Category } from "@/data/products";
import { useCharges } from "@/lib/charges";
import { money } from "@/lib/format";
import { offersStore } from "@/lib/offers";

const INTERVAL = 6000;

/* Un color por oferta, en este orden: rojo, naranja y amarillo, todos con texto blanco.
   El lado del texto (izquierda) es el más oscuro de cada degradado; una sombra suave refuerza el contraste. */
const tones = [
  { name: "rojo", bg: "bg-linear-to-r from-[#a51d1d] to-[#e03131]", text: "text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.25)]", muted: "text-white/90", dark: true },
  { name: "naranja", bg: "bg-linear-to-r from-[#c2410c] to-[#f76707]", text: "text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.3)]", muted: "text-white/90", dark: true },
  { name: "amarillo", bg: "bg-linear-to-r from-[#b45309] to-[#f59f00]", text: "text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.3)]", muted: "text-white/90", dark: true },
];

/* Marca del súper en la esquina superior izquierda de cada oferta. Decorativa: el nombre ya está en la barra. */
function BrandMark() {
  const { name } = useBrand();
  return (
    <div aria-hidden className="flex items-center gap-2">
      <BrandIcon size="size-8" iconSize="size-4" box="rounded-xl bg-white/20 ring-1 ring-white/40" />
      <span className="font-display text-sm font-medium">{name}</span>
    </div>
  );
}

export function PromoBanner({ onShop }: { onShop: (category: Category) => void }) {
  const offers = offersStore.useValue();
  const { deliveryFee, freeDeliveryFrom } = useCharges();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const offer = offers[index];

  useEffect(() => {
    if (paused || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % offers.length), INTERVAL);
    return () => clearTimeout(timer);
  }, [index, paused, held, offers.length]);

  const tone = tones[index % tones.length];

  return (
    <div id="ofertas" className="mt-1">
    {/* Móvil: las tres primeras ofertas apiladas, cada una con su color y la foto a la derecha. */}
    <ul aria-label="Ofertas" className="flex flex-col gap-3 sm:hidden">
      {offers.slice(0, 3).map((o, i) => {
        const Heading = i === 0 ? "h1" : "h2";
        const t = tones[i % tones.length];
        return (
          <li key={o.category} className={`box flex min-h-40 overflow-hidden rounded-3xl ${t.bg} ${t.text} ${t.dark ? "on-dark" : ""}`}>
            <div className="relative order-last w-1/3 shrink-0 [mask-image:linear-gradient(to_right,transparent,black_45%)]">
              <Image src={o.image} unoptimized={!o.image.startsWith("/")} alt="" fill preload={i === 0} sizes="33vw" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4">
              <div>
                <BrandMark />
                <p className={`mt-3 text-sm ${t.muted}`}>{o.category}</p>
                <Heading title={o.title} className={`mt-1 truncate text-base ${t.text}`}>{o.title}</Heading>
              </div>
              <button type="button" aria-label={`Ver ofertas de ${o.category}`} onClick={() => onShop(o.category)} className="press min-h-11 self-start rounded-2xl bg-white px-4 font-semibold text-ink">
                Ver ofertas
              </button>
            </div>
          </li>
        );
      })}
    </ul>
    <section
      aria-roledescription="carrusel"
      aria-labelledby="promo-titulo"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
      // Carrusel desde tablet: foto a la derecha, texto sobre un degradado horizontal de un solo color por oferta.
      className={`box relative isolate hidden overflow-hidden rounded-3xl transition-colors duration-700 sm:flex sm:min-h-96 md:aspect-[3/1] ${tone.text} ${tone.dark ? "on-dark" : ""}`}
    >
      {/* Un degradado por color; se funden al cambiar de oferta. */}
      {tones.map((t, i) => (
        <div key={t.name} aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-700 ${t.bg} ${i === index % tones.length ? "opacity-100" : "opacity-0"}`} />
      ))}

      <div className="relative order-last w-2/5 shrink-0 [mask-image:linear-gradient(to_right,transparent,black_45%)]">
        {offers.map((o, i) => (
          <Image
            key={o.category}
            src={o.image}
            unoptimized={!o.image.startsWith("/")}
            alt=""
            fill
            sizes="(min-width: 1440px) 560px, 40vw"
            className={`object-cover transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-8">
        <BrandMark />
        <div className="flex flex-col gap-4">
        {/* Título y texto en una sola línea cada uno; si no entran, se cortan con puntos suspensivos. */}
        <div className="min-w-0">
          <p className={`text-sm ${tone.muted}`}>{offer.category}</p>
          <h1 id="promo-titulo" title={offer.title} className={`mt-1 truncate text-2xl lg:text-4xl ${tone.text}`}>{offer.title}</h1>
          <p className={`mt-2 truncate ${tone.muted}`}>
            {offer.text}
            {deliveryFee > 0 && freeDeliveryFrom > 0 && (
              <> Envío gratis desde <span className="whitespace-nowrap">{money(freeDeliveryFrom)}</span>.</>
            )}
          </p>
        </div>
        <button type="button" onClick={() => onShop(offer.category)} className="press min-h-12 self-start rounded-2xl bg-white px-6 font-semibold text-ink">
          Ver ofertas
        </button>
        </div>
      </div>

      <button type="button" aria-label={paused ? "Reanudar ofertas" : "Pausar ofertas"} onClick={() => setPaused(!paused)} className="absolute top-8 right-8 grid size-11 place-items-center rounded-full bg-black/45 text-white">
        {paused ? <Play aria-hidden className="size-5" /> : <Pause aria-hidden className="size-5" />}
      </button>
    </section>
    </div>
  );
}
