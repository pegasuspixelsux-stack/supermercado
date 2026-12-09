"use client";

import { useState } from "react";
import { faqs, policies } from "@/data/content";
import { store } from "@/data/store";
import type { Category } from "@/data/products";
import { About } from "@/components/About";
import { Accordion } from "@/components/Accordion";
import { Catalog } from "@/components/Catalog";
import { CategoryPills } from "@/components/CategoryPills";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { PromoBanner } from "@/components/PromoBanner";
import { SearchBar } from "@/components/SearchBar";

export type Filter = Category | "Todos";

export function Storefront() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Filter>("Todos");

  const showOffer = (offer: Category) => {
    setQuery("");
    setCategory(offer);
    document.getElementById("catalogo")?.scrollIntoView();
  };

  return (
    <>
      <div aria-hidden className="home-tint" />
      <main className="mx-auto max-w-[1440px] px-4">
        <SearchBar variant="mobile" value={query} onChange={setQuery} />
        <PromoBanner onShop={showOffer} />
        {/* Contiene la fila fija y el catálogo: la fila deja de fijarse al terminar los productos. */}
        <div>
        {/* Escritorio: categorías y buscador en una sola fila, fija bajo la barra al desplazarse. */}
        <div className="md:sticky md:top-16 md:z-20 md:mt-3 md:flex md:items-center md:gap-6 md:bg-white/90 md:py-1 md:backdrop-blur-md">
          <CategoryPills value={category} onChange={setCategory} />
          <SearchBar variant="desktop" value={query} onChange={setQuery} />
        </div>
        <Catalog
          query={query}
          category={category}
          onReset={() => {
            setQuery("");
            setCategory("Todos");
          }}
        />
        </div>
        <section id="informacion" aria-label="Información de compra" className="mt-12">
          <Accordion entries={policies} />
        </section>
        <About />
        <section id="preguntas" aria-labelledby="preguntas-titulo" className="mt-16 md:mx-auto md:grid md:max-w-[1200px] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-start md:gap-12">
          <div className="mb-4 md:sticky md:top-36">
            <h2 id="preguntas-titulo" className="text-3xl">Preguntas frecuentes</h2>
            <p className="mt-3 text-muted">
              ¿No encontrás lo que buscabas? Escribinos a <a href={`mailto:${store.email}`} className="text-secondary underline underline-offset-4">{store.email}</a> o llamanos al <span className="whitespace-nowrap">{store.phone}</span>. Te respondemos de {store.hours[0].days.toLowerCase()}, {store.hours[0].time}.
            </p>
          </div>
          <Accordion entries={faqs} />
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
