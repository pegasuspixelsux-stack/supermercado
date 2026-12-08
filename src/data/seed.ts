import type { Order, User } from "@/lib/types";

export const seedUsers: User[] = [
  { id: "u-admin", name: "Admin Demo", phone: "099 000 000", email: "admin@demo.example", role: "Admin", active: true },
  { id: "u-ana", name: "Ana Ejemplo", phone: "099 000 001", role: "Cliente", pin: "1234", active: true },
  { id: "u-kiosco", name: "Kiosco La Prueba", phone: "099 000 002", role: "Mayorista", pin: "1234", active: true },
  { id: "u-bruno", name: "Bruno Muestra", phone: "099 000 003", role: "Cliente", pin: "1234", active: false },
];

export const seedOrders: Order[] = [
  {
    id: "SD-1003", customer: "Ana Ejemplo", phone: "099 000 001", address: "Calle Ficticia 12", notes: "Bananas no muy maduras",
    items: [
      { id: "banana", name: "Banana", unit: "1 kg", price: 79, quantity: 2 },
      { id: "queso", name: "Queso Colonia", unit: "500 g", price: 289, quantity: 1 },
      { id: "pan", name: "Pan de campo", unit: "700 g", price: 139, quantity: 1 },
    ],
    delivery: 150, status: "Pendiente", createdAt: "2026-12-08T11:20:00Z",
  },
  {
    id: "SD-1002", customer: "Kiosco La Prueba", phone: "099 000 002", address: "Av. Inventada 450", notes: "",
    items: [
      { id: "gaseosa", name: "Gaseosa cola", unit: "2,25 L", price: 155, quantity: 12 },
      { id: "agua", name: "Agua mineral sin gas", unit: "2 L", price: 65, quantity: 12 },
    ],
    delivery: 0, status: "En Camino", createdAt: "2026-12-08T09:05:00Z",
  },
  {
    id: "SD-1001", customer: "Bruno Muestra", phone: "099 000 003", address: "Pasaje Modelo 7", notes: "",
    items: [
      { id: "asado", name: "Asado de tira", unit: "1 kg", price: 430, quantity: 2 },
      { id: "vino", name: "Vino Tannat", unit: "750 ml", price: 320, quantity: 1 },
    ],
    delivery: 150, status: "Entregado", createdAt: "2026-12-07T18:40:00Z",
  },
];
