import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { store } from "@/data/store";

export const metadata: Metadata = { title: `Recolección de datos | ${store.name}` };

export default function DataPage() {
  return (
    <LegalPage
      title="Recolección de datos"
      intro="Qué se guarda exactamente cuando usás el sitio y dónde."
      sections={[
        { title: "En tu dispositivo", body: ["El sitio guarda en tu navegador el carrito, tus pedidos hechos desde este dispositivo, la elección entre mayorista o invitado, la vista del catálogo y, si sos mayorista, tu sesión y tus favoritos. Podés borrarlos limpiando los datos del sitio en tu navegador."] },
        { title: "Al hacer un pedido", body: ["Se registran tu nombre, teléfono, dirección, notas y los productos con sus precios. El personal de la tienda los ve en su panel para prepararlo y entregarlo."] },
        { title: "Pedidos por teléfono", body: ["Si nos llamás, una persona de la tienda carga el pedido por vos con los mismos datos y queda marcado como pedido telefónico."] },
        { title: "Lo que no recolectamos", body: ["No usamos cookies de publicidad ni herramientas de análisis, y no guardamos datos de tarjetas: el pago se hace al recibir el pedido."] },
        { title: "Fotos", body: ["Las fotos de productos son de Wikimedia Commons y sus autores y licencias están en la página de créditos."] },
      ]}
    />
  );
}
