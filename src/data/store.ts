/** Datos ficticios de la tienda. Reemplazar antes de usar en producción. */
export const store = {
  name: "Supermercado Demo",
  locale: "es-UY",
  currency: "UYU",
  currencySymbol: "$U",
  address: "Av. Siempre Viva 1234, Barrio Demo",
  hours: [
    { days: "Lunes a sábado", time: "8:00 a 21:00" },
    { days: "Domingos y feriados", time: "9:00 a 14:00" },
  ],
  phone: "099 000 000",
  email: "hola@supermercado.example",
  /** Número en formato internacional (solo dígitos). Vacío: WhatsApp deja elegir el contacto. */
  whatsapp: "",
  /** Páginas de ejemplo: reemplazar por las cuentas reales de la tienda. */
  social: { instagram: "https://www.instagram.com/", facebook: "https://www.facebook.com/" },
  minimumOrder: 500,
  freeDeliveryFrom: 2000,
  deliveryFee: 150,
};

export const navLinks = [
  { href: "/#ofertas", label: "Ofertas", short: "Ofertas" },
  { href: "/#catalogo", label: "Catálogo", short: "Catálogo" },
  { href: "/#informacion", label: "Información de compra", short: "Información" },
  { href: "/#nosotros", label: "Nosotros", short: "Nosotros" },
  { href: "/#preguntas", label: "Preguntas Frecuentes", short: "Preguntas" },
  { href: "/#contacto", label: "Contacto", short: "Contacto" },
];
