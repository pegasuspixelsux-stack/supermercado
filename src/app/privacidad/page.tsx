import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { store } from "@/data/store";

export const metadata: Metadata = { title: `Política de privacidad | ${store.name}` };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de privacidad"
      intro={`Cómo ${store.name} cuida los datos que dejás al comprar.`}
      sections={[
        { title: "Qué datos usamos", body: ["Tu nombre, teléfono y dirección de entrega, las notas del pedido y los productos que elegís. Si sos mayorista, también tu nivel de precios y tus favoritos."] },
        { title: "Para qué los usamos", body: ["Solo para preparar y entregar tu pedido, avisarte de su estado y mostrarte tu historial. No los usamos para publicidad ni los vendemos."] },
        { title: "Con quién los compartimos", body: ["Con nadie por defecto. Si elegís enviar el pedido por WhatsApp, el mensaje se abre en tu aplicación y vos decidís si lo mandás. Si más adelante se activa el pago con Mercado Pago, ese servicio recibe el detalle del pago."] },
        { title: "Cuánto tiempo los guardamos", body: ["Los pedidos quedan en el historial de la tienda mientras sean necesarios para entregas, reclamos y la contabilidad. Podés pedir que borremos tus datos cuando quieras."] },
        { title: "Tus derechos", body: ["Podés pedir ver, corregir o eliminar tus datos escribiendo a " + store.email + " o llamando al " + store.phone + "."] },
      ]}
    />
  );
}
