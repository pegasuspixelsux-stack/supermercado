"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, CreditCard, MessageCircle, Minus, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useData } from "@/context/DataContext";
import { useUI } from "@/context/UIContext";
import { useWholesale } from "@/context/WholesaleContext";
import { store } from "@/data/store";
import { digits, money } from "@/lib/format";
import { orderTotal, whatsappUrl } from "@/lib/order";
import type { Order } from "@/lib/types";
import { Drawer } from "@/components/Drawer";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ProductThumb } from "@/components/ProductThumb";
import { QuickOrder } from "@/components/QuickOrder";

export function CartDrawer() {
  const { panel, close } = useUI();
  return (
    <Drawer open={panel === "cart"} onClose={close} title="Tu carrito">
      <CartContents />
    </Drawer>
  );
}

const primary = "press flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary text-on-primary hover:bg-primary-hover px-5";

function CartContents() {
  const { lines, subtotal, delivery, total, setQuantity, clear } = useCart();
  const { placeOrder } = useData();
  const { session } = useAuth();
  const { close } = useUI();
  const { client, tierName } = useWholesale();
  const customer = client ?? (session && session.role !== "Admin" ? session : null);
  const [form, setForm] = useState({ name: customer?.name ?? "", phone: customer?.phone ?? "", address: "", notes: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "phone" | "address", string>>>({});
  const [placed, setPlaced] = useState<Order | null>(null);
  // Vive acá porque el panel pasa de "vacío" a "con productos" al cargar favoritos.
  const [quickMessage, setQuickMessage] = useState("");

  if (placed) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 overflow-y-auto p-6 text-center">
        <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", duration: 0.5, bounce: 0.35 }}>
          <CircleCheck aria-hidden className="size-16 text-secondary" />
        </motion.div>
        <p role="status" className="font-display text-2xl font-medium">Pedido {placed.id} registrado</p>
        <p className="text-muted">Total {money(orderTotal(placed))}. Se paga al recibir.</p>
        <p className="rounded-2xl bg-secondary px-3 py-1 text-sm text-white">EN CASA: entrega a domicilio</p>
        <a href={whatsappUrl(placed)} target="_blank" rel="noopener noreferrer" className={`${primary} w-full`}>
          <MessageCircle aria-hidden className="size-5" /> Enviar por WhatsApp
        </a>
        <button type="button" disabled className="flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-line text-muted">
          <CreditCard aria-hidden className="size-5" /> Mercado Pago: no activado en la demo
        </button>
        <Link href="/pedidos" onClick={close} className="min-h-11 py-2 text-secondary underline underline-offset-4">
          Ver el estado del pedido
        </Link>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-1 flex-col overflow-y-auto">
        <QuickOrder message={quickMessage} onMessage={setQuickMessage} />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <ShoppingBasket aria-hidden strokeWidth={1.4} className="size-14 text-secondary" />
        <p className="font-display text-xl font-medium">Tu carrito está vacío</p>
        <p className="text-muted">Sumá productos con el botón + y aparecen acá.</p>
        <Link href="/#catalogo" onClick={close} className={primary}>Ver productos</Link>
        </div>
      </div>
    );
  }

  const toMinimum = Math.max(store.minimumOrder - subtotal, 0);
  const toFree = Math.max(store.freeDeliveryFrom - subtotal, 0);

  function checkout(event: React.FormEvent) {
    event.preventDefault();
    const next = {
      name: form.name.trim().length >= 2 ? "" : "Escribí tu nombre.",
      phone: digits(form.phone).length >= 8 ? "" : "Ingresá un teléfono de 8 dígitos o más.",
      address: form.address.trim().length >= 4 ? "" : "Escribí la dirección de entrega.",
    };
    setErrors(next);
    const invalid = (["name", "phone", "address"] as const).find((k) => next[k]);
    if (invalid) return document.getElementById(`order-${invalid}`)?.focus();
    if (toMinimum > 0) return;
    setPlaced(
      placeOrder({
        customer: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
        delivery,
        wholesale: client ? { clientId: client.id, name: client.name, level: client.level, tierName } : undefined,
        items: lines.map(({ key, product: p, option, quantity, unitPrice }) => ({ id: key, name: p.name, unit: option.label, price: unitPrice, quantity })),
      }),
    );
    clear();
  }

  const input = (key: "name" | "phone" | "address", label: string, autoComplete: string, type = "text") => (
    <div>
      <label htmlFor={`order-${key}`} className="mb-1 block text-sm">{label}</label>
      <input
        id={`order-${key}`}
        type={type}
        autoComplete={autoComplete}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `order-${key}-error` : undefined}
        className="field"
      />
      {errors[key] && <p id={`order-${key}-error`} className="mt-1 text-sm font-medium text-danger">{errors[key]}</p>}
    </div>
  );

  return (
    <form noValidate onSubmit={checkout} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
        <QuickOrder message={quickMessage} onMessage={setQuickMessage} />
        <div className="px-4">
        <ul className="relative">
          <AnimatePresence initial={false} mode="popLayout">
            {lines.map(({ key, product, option, quantity, unitPrice, retailUnitPrice }) => (
              <motion.li
                key={key}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ type: "spring", duration: 0.35, bounce: 0 }}
                className="flex w-full gap-3 border-b border-line py-3"
              >
                <ProductThumb product={product} className="size-16" eager />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="leading-snug">
                      {product.name} <span className="block text-sm font-normal text-muted">{option.label}</span>
                    </p>
                    <div className="flex shrink-0 items-center">
                      <FavoriteButton productKey={key} name={product.name} quantity={quantity} className="size-10! bg-transparent! shadow-none!" />
                      <button type="button" onClick={() => setQuantity(key, 0)} aria-label={`Quitar ${product.name}`} className="press grid size-10 shrink-0 place-items-center text-danger">
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-xl box">
                      <button type="button" onClick={() => setQuantity(key, quantity - 1)} aria-label={`Restar uno de ${product.name}`} className="press grid size-10 place-items-center">
                        <Minus aria-hidden className="size-4" />
                      </button>
                      <span data-testid={`qty-${key}`} className="w-8 text-center tabular-nums">{quantity}</span>
                      <button type="button" onClick={() => setQuantity(key, quantity + 1)} aria-label={`Sumar uno de ${product.name}`} className="press grid size-10 place-items-center">
                        <Plus aria-hidden className="size-4" />
                      </button>
                    </div>
                    <p className="price text-right">
                      {unitPrice < retailUnitPrice && <s className="block text-xs text-muted">{money(retailUnitPrice * quantity)}</s>}
                      {money(unitPrice * quantity)}
                    </p>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <fieldset className="space-y-3 py-4">
          <legend className="float-left mb-3 w-full font-display text-lg font-medium">Datos de entrega</legend>
          <div className="clear-both space-y-3">
            {input("name", "Nombre", "name")}
            {input("phone", "Teléfono", "tel", "tel")}
            {input("address", "Dirección", "street-address")}
            <div>
              <label htmlFor="order-notes" className="mb-1 block text-sm">Notas del pedido (opcional)</label>
              <textarea id="order-notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="field" />
            </div>
          </div>
        </fieldset>
        </div>
      </div>

      <div className="border-t border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {client && <p className="mb-1 text-sm text-secondary">Precios {tierName}</p>}
        <p className="mb-2 text-sm font-medium">
          {toMinimum > 0 ? `Te faltan ${money(toMinimum)} para el pedido mínimo.` : toFree > 0 ? `Sumá ${money(toFree)} y el envío es gratis.` : "Tenés envío gratis."}
        </p>
        <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-line">
          <motion.div
            initial={false}
            animate={{ scaleX: Math.min(subtotal / store.freeDeliveryFrom, 1) }}
            transition={{ type: "spring", duration: 0.5, bounce: 0 }}
            className="h-full origin-left bg-secondary"
          />
        </div>
        <dl className="text-sm tabular-nums">
          <div className="price flex justify-between"><dt>Subtotal</dt><dd data-testid="subtotal">{money(subtotal)}</dd></div>
          <div className="price flex justify-between"><dt>Envío</dt><dd>{delivery ? money(delivery) : "Gratis"}</dd></div>
          <div className="price flex justify-between font-display text-xl font-medium"><dt>Total</dt><dd>{money(total)}</dd></div>
        </dl>
        <button type="submit" disabled={toMinimum > 0} className={`${primary} mt-2 w-full disabled:cursor-not-allowed disabled:bg-line disabled:text-muted`}>
          Finalizar Pedido
        </button>
      </div>
    </form>
  );
}
