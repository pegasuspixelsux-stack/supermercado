import { store } from "@/data/store";

const number = new Intl.NumberFormat(store.locale, { maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat(store.locale, {
  day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
});

export const money = (value: number) => `${store.currencySymbol} ${number.format(value)}`;

export const when = (iso: string) => date.format(new Date(iso));

/** Minúsculas y sin acentos, para que "lacteos" encuentre "Lácteos". */
export const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export const digits = (text: string) => text.replace(/\D/g, "");
