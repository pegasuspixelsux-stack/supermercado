import { persisted } from "@/lib/persisted";

export type WholesaleRequest = {
  id: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  createdAt: string;
  status: "Pendiente" | "Aprobada" | "Rechazada";
  /** PIN que se asignó al aprobar, para pasárselo al cliente. */
  pin?: string;
};

// Para Firestore: colección wholesaleRequests; el PIN lo genera y envía el servidor.
export const requestsStore = persisted<WholesaleRequest[]>("wholesale-requests", []);

export const randomPin = () => String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000));
