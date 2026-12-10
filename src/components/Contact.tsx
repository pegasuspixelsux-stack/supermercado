import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { store } from "@/data/store";
import { ContactForm } from "@/components/ContactForm";

export function Contact() {
  return (
    <section id="contacto" aria-labelledby="contacto-titulo" className="mt-24 pb-20 md:mt-32 md:pb-28 md:mx-auto md:max-w-[1200px]">
      <h2 id="contacto-titulo" className="mb-4 text-3xl">Contacto</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl box bg-white">
          <MapCard />
          <ul className="space-y-3 p-5">
            <li className="flex gap-3"><MapPin aria-hidden className="size-5 shrink-0 text-secondary" />{store.address}</li>
            <li className="flex gap-3">
              <Clock aria-hidden className="size-5 shrink-0 text-secondary" />
              <span>{store.hours.map((h) => <span key={h.days} className="block">{h.days}: {h.time}</span>)}</span>
            </li>
            <li className="flex gap-3"><Phone aria-hidden className="size-5 shrink-0 text-secondary" />Teléfono y WhatsApp: {store.phone}</li>
            <li className="flex gap-3"><Mail aria-hidden className="size-5 shrink-0 text-secondary" /><span className="break-all">{store.email}</span></li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

/** Plano ilustrativo: no usa ningún servicio de mapas. */
function MapCard() {
  return (
    <div className="relative">
      <svg viewBox="0 0 400 180" role="img" aria-label="Plano ilustrativo de la ubicación del local" className="block w-full bg-surface" preserveAspectRatio="xMidYMid slice">
        <rect x="262" y="104" width="118" height="62" rx="6" fill="#52a43a" opacity="0.15" />
        <path d="M0 40H400M0 92H400M0 172H400M70 0V180M156 0V180M250 0V180M390 0V180" stroke="#fff" strokeWidth="12" fill="none" />
        <path d="M-10 160L410 20" stroke="#dce8d8" strokeWidth="16" />
        <path d="M200 92c-9-11-13-17-13-23a13 13 0 0 1 26 0c0 6-4 12-13 23z" fill="#1d6b28" />
        <circle cx="200" cy="69" r="5" fill="#fff" />
      </svg>
      <p className="absolute bottom-2 left-2 rounded-lg bg-white px-2 py-1 text-xs">Plano ilustrativo</p>
    </div>
  );
}
