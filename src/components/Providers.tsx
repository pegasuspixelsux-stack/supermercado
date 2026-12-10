"use client";

import { MotionConfig } from "framer-motion";
import { BrandHead } from "@/components/BrandIcon";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { DataProvider } from "@/context/DataContext";
import { StoreConfigProvider } from "@/context/StoreConfigContext";
import { UIProvider } from "@/context/UIContext";
import { WholesaleProvider } from "@/context/WholesaleContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <BrandHead />
      <CatalogProvider>
        <DataProvider>
          <AuthProvider>
            <WholesaleProvider>
            <CartProvider>
              <StoreConfigProvider>
                <UIProvider>{children}</UIProvider>
              </StoreConfigProvider>
            </CartProvider>
            </WholesaleProvider>
          </AuthProvider>
        </DataProvider>
      </CatalogProvider>
    </MotionConfig>
  );
}
