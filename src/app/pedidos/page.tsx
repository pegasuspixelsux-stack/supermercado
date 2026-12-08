import type { Metadata } from "next";
import { MyOrders } from "@/components/MyOrders";

export const metadata: Metadata = { title: "Mis pedidos | Supermercado Demo" };

export default function OrdersPage() {
  return <MyOrders />;
}
