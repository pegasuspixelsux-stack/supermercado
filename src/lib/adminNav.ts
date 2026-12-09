import { persisted } from "@/lib/persisted";

/** Menú lateral del panel: abierto con texto o contraído a íconos. */
export const adminNavOpen = persisted<boolean>("admin-nav-open", true);
