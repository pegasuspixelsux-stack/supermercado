import Image from "next/image";
import {
  Apple, Banana, Beef, Beer, Carrot, Citrus, Coffee, Cookie, Croissant, CupSoda, Droplet, Drumstick, Egg,
  GlassWater, Grape, Ham, LeafyGreen, Milk, Nut, Package, Sandwich, Soup, Wheat, Wine, type LucideIcon,
} from "lucide-react";
import type { IconKey, Product } from "@/data/products";

export const icons: Record<IconKey, LucideIcon> = {
  apple: Apple, banana: Banana, citrus: Citrus, greens: LeafyGreen, carrot: Carrot, grape: Grape, milk: Milk,
  glass: GlassWater, cheese: Sandwich, egg: Egg, wheat: Wheat, croissant: Croissant, cookie: Cookie, soda: CupSoda,
  beer: Beer, wine: Wine, beef: Beef, drumstick: Drumstick, ham: Ham, soup: Soup, coffee: Coffee, oil: Droplet,
  nut: Nut, box: Package,
};

export function ProductThumb({ product, className = "", iconClass = "size-1/2" }: {
  product: Product;
  className?: string;
  iconClass?: string;
}) {
  const Icon = icons[product.icon] ?? Package;
  return (
    <div className={`relative grid aspect-square shrink-0 place-items-center overflow-hidden rounded-xl bg-surface text-secondary ${className}`}>
      {product.image ? (
        <Image src={product.image} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
      ) : (
        <Icon aria-hidden strokeWidth={1.4} className={iconClass} />
      )}
    </div>
  );
}
