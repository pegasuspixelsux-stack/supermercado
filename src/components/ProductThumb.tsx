import Image from "next/image";
import {
  Apple, Banana, Beef, Beer, Carrot, Citrus, Coffee, Cookie, Croissant, CupSoda, Droplet, Drumstick, Egg,
  GlassWater, Grape, Ham, LeafyGreen, Milk, Nut, Package, Sandwich, Soup, Wheat, Wine, type LucideIcon,
} from "lucide-react";
import { productPhotos } from "@/data/productPhotos";
import type { IconKey, Product } from "@/data/products";

export const icons: Record<IconKey, LucideIcon> = {
  apple: Apple, banana: Banana, citrus: Citrus, greens: LeafyGreen, carrot: Carrot, grape: Grape, milk: Milk,
  glass: GlassWater, cheese: Sandwich, egg: Egg, wheat: Wheat, croissant: Croissant, cookie: Cookie, soda: CupSoda,
  beer: Beer, wine: Wine, beef: Beef, drumstick: Drumstick, ham: Ham, soup: Soup, coffee: Coffee, oil: Droplet,
  nut: Nut, box: Package,
};

export function ProductThumb({ product, className = "", iconClass = "size-1/2", eager = false }: {
  product: Product;
  /** Para lo que se ve sin scrollear: evita que la imagen más grande cargue tarde. */
  eager?: boolean;
  className?: string;
  iconClass?: string;
}) {
  const Icon = icons[product.icon] ?? Package;
  const image = product.image ?? productPhotos[product.id];
  return (
    <div className={`relative grid aspect-square shrink-0 place-items-center overflow-hidden rounded-xl bg-surface text-secondary ${className}`}>
      {image ? (
        <Image src={image} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" loading={eager ? "eager" : undefined} className="object-cover" />
      ) : (
        <Icon aria-hidden strokeWidth={1.4} className={iconClass} />
      )}
    </div>
  );
}
