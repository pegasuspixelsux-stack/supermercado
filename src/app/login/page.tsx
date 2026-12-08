import type { Metadata } from "next";
import { LoginScreen } from "@/components/LoginScreen";

export const metadata: Metadata = { title: "Iniciar sesión | Supermercado Demo" };

export default function LoginPage() {
  return <LoginScreen />;
}
