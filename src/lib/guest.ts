import { persisted } from "@/lib/persisted";

/** El visitante eligió comprar sin cuenta. */
export const guest = persisted<boolean>("guest-checkout", false);
