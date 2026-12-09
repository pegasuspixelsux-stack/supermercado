import type { Filter } from "@/components/Storefront";

/** Íconos propios de dos tonos: relleno suave y trazo con el color del texto. */
const shapes: Record<Filter, React.ReactNode> = {
  Todos: (
    <>
      <rect x="5" y="5" width="9" height="9" rx="2.5" fill="currentColor" fillOpacity=".2" />
      <rect x="18" y="5" width="9" height="9" rx="2.5" />
      <rect x="5" y="18" width="9" height="9" rx="2.5" />
      <rect x="18" y="18" width="9" height="9" rx="2.5" fill="currentColor" fillOpacity=".2" />
    </>
  ),
  "Frutas y Verduras": (
    <>
      <path d="M16 10.5c-2.2-1.7-6.4-1.5-8.3 1.7-2.3 4-.4 10.6 2.7 12.7 1.6 1.1 3.2.6 5.6.6s4 .5 5.6-.6c3.1-2.1 5-8.700 2.700-12.700-1.900-3.200-6.100-3.400-8.300-1.700z" fill="currentColor" fillOpacity=".2" />
      <path d="M16 10.5c0-2.300.9-4.200 3-5.300" />
      <path d="M18 7.300c1.200-1.500 3.100-1.900 4.700-1.400-.2 1.700-1.500 3.200-3.400 3.400-1 .1-1.400-.5-1.300-2z" fill="currentColor" fillOpacity=".2" />
    </>
  ),
  "Lácteos": (
    <>
      <path d="M10 12l3-7h6l3 7v14a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z" fill="currentColor" fillOpacity=".2" />
      <path d="M10 12h12M13 5v7M19 5v7" />
      <path d="M16 17c1.700 2.100 2.500 3.200 2.500 4.200a2.500 2.500 0 0 1-5 0c0-1 .8-2.100 2.500-4.200z" />
    </>
  ),
  "Panadería": (
    <>
      <path d="M5.500 14.500c0-3.600 4.700-6.500 10.500-6.500s10.500 2.900 10.500 6.500c0 1.700-1.100 2.800-2.500 3.300V25a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-7.200c-1.400-.5-2.500-1.600-2.500-3.300z" fill="currentColor" fillOpacity=".2" />
      <path d="M11.500 12.500l1.500 3.500M16.500 12l1.500 3.500M21.500 12.500l1.500 3.500" />
    </>
  ),
  Bebidas: (
    <>
      <path d="M9 11h14l-1.700 14.800a2 2 0 0 1-2 1.700h-6.600a2 2 0 0 1-2-1.700z" fill="currentColor" fillOpacity=".2" />
      <path d="M7.500 11h17M17 11l2-6.500h4" />
      <path d="M10.300 18.500c2-1.200 3.700 1.200 5.700 0s3.700 1.200 5.700 0" />
    </>
  ),
  "Carnicería": (
    <>
      <path d="M7.500 13c0-4.200 4.200-7 9.500-7 4.800 0 8 3 8 7.300 0 4.700-3.300 7.700-5.700 9.700-2.400 2-6.200 3.300-9.600 1.200C7 21.700 7.500 16.200 7.500 13z" fill="currentColor" fillOpacity=".2" />
      <circle cx="18.500" cy="14" r="3" />
      <path d="M11.500 11.500c1.700.8 2.800 2.100 3.100 3.800" />
    </>
  ),
  "Almacén": (
    <>
      <rect x="11" y="5" width="10" height="4" rx="1.500" />
      <path d="M10 9h12v15a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z" fill="currentColor" fillOpacity=".2" />
      <rect x="10" y="14" width="12" height="7" fill="currentColor" fillOpacity=".25" stroke="none" />
      <path d="M10 14h12M10 21h12" />
    </>
  ),
};

export function CategoryIcon({ name, className }: { name: Filter; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {shapes[name]}
    </svg>
  );
}
