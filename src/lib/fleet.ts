import { persisted } from "@/lib/persisted";

export type Driver = {
  id: string;
  name: string;
  phone: string;
  /** Camión, camioneta o moto. */
  vehicle: string;
  plate: string;
  active: boolean;
};

// Datos de ejemplo. Para Firestore: colección drivers.
const seedDrivers: Driver[] = [
  { id: "d-carlos", name: "Carlos Ejemplo", phone: "099 111 001", vehicle: "Camioneta", plate: "SAA 1234", active: true },
  { id: "d-lucia", name: "Lucía Muestra", phone: "099 111 002", vehicle: "Camión", plate: "SBB 5678", active: true },
];

export const driversStore = persisted<Driver[]>("drivers", seedDrivers);
