"use client";

import { store } from "@/data/store";
import { useBrand } from "@/context/StoreConfigContext";

const paths = {
  instagram: "M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  facebook: "M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.4-1.7 1.8-1.7H17V3.8c-.3 0-1.3-.15-2.5-.15-2.6 0-4.3 1.55-4.3 4.4v2.45H7.4v3.3h2.8V22h3.3Z",
  whatsapp: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 2a8 8 0 1 1-4.2 14.8l-.3-.2-2.5.65.7-2.4-.2-.3A8 8 0 0 1 12 4Zm-3.2 3.7c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.8 2.1.8 2.6.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.6-.8c-.2-.1-.4-.1-.6.1l-.7.9c-.1.2-.3.2-.5.1-.3-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.4.2-.4c.1-.1 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.3Z",
};

const links = [
  { name: "Instagram", href: store.social.instagram, path: paths.instagram },
  { name: "Facebook", href: store.social.facebook, path: paths.facebook },
  { name: "WhatsApp", href: `https://wa.me/${store.whatsapp}`, path: paths.whatsapp },
];

export function SocialLinks() {
  const { name: brand } = useBrand();
  return (
    <ul aria-label="Redes sociales" className="mt-6 flex gap-3">
      {links.map(({ name, href, path }) => (
        <li key={name}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name} de ${brand}`}
            className="press grid size-11 place-items-center rounded-full border border-ink/30 hover:bg-ink/10"
          >
            <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-5"><path fillRule="evenodd" d={path} /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
