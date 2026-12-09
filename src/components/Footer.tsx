import Link from "next/link";
import { Banknote, CreditCard, Wallet } from "lucide-react";
import { navLinks, store } from "@/data/store";
import { LoginLink } from "@/components/LoginLink";
import { FooterBottom } from "@/components/FooterBottom";
import { Logo } from "@/components/Logo";
import { SocialLinks } from "@/components/SocialLinks";

const payments = [
  { label: "Débito y crédito", icon: CreditCard },
  { label: "Mercado Pago", icon: Wallet },
  { label: "Efectivo", icon: Banknote },
];

export function Footer() {
  return (
    <footer className="on-dark bg-secondary text-surface">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-2 max-w-xs text-surface">Tu súper de barrio, con frescos de productores cercanos y envío en el día.</p>
          <SocialLinks />
        </div>
        <nav aria-label="Pie de página">
          <h2 className="mb-2 text-surface">Navegación</h2>
          <ul className="grid grid-cols-2 gap-x-4 md:block">
            {navLinks.map((l) => (
              <li key={l.href}><Link href={l.href} className="inline-block py-1.5 hover:underline">{l.label}</Link></li>
            ))}
            <li><Link href="/privacidad" className="inline-block py-1.5 hover:underline">Política de privacidad</Link></li>
            <li><Link href="/datos" className="inline-block py-1.5 hover:underline">Recolección de datos</Link></li>
            <li><a href="/productos/creditos.txt" className="inline-block py-1.5 hover:underline">Créditos de las fotos</a></li>
            <li><LoginLink tab="admin" className="inline-block min-h-11 py-1.5 text-left underline underline-offset-4">Iniciar sesión (Admin)</LoginLink></li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-2 text-surface">Horarios</h2>
          {store.hours.map((h) => <p key={h.days}>{h.days}: {h.time}</p>)}
          <h2 className="mt-5 mb-2 text-surface">Medios de pago</h2>
          <ul className="flex flex-wrap gap-2">
            {payments.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-1.5 rounded-lg border border-white/30 px-2.5 py-1.5 text-sm">
                <Icon aria-hidden className="size-4" />{label}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <FooterBottom />
    </footer>
  );
}
