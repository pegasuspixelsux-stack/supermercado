"use client";

import { useState } from "react";
import { faqs, policies } from "@/data/content";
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
        <SearchBar value={query} onChange={setQuery} />
        <PromoBanner onShop={showOffer} />
        <CategoryPills value={category} onChange={setCategory} />
        <Catalog
          query={query}
          category={category}
          onReset={() => {
            setQuery("");
            setCategory("Todos");
          }}
        />
        <section aria-label="Información de compra" className="mt-12">
          <Accordion entries={policies} />
        </section>
        <About />
        <section id="preguntas" aria-labelledby="preguntas-titulo" className="mt-16 md:mx-auto md:max-w-2xl">
          <h2 id="preguntas-titulo" className="mb-4 text-3xl">Preguntas frecuentes</h2>
          <Accordion entries={faqs} />
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
