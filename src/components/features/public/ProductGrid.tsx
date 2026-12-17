"use client";

import { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { LuPackage } from "react-icons/lu";

interface ProductGridProps {
  products: Product[];
  title?: string;
  subtitle?: string;
  hideHeader?: boolean;
  collectionSlug?: string;
}

export function ProductGrid({
  products,
  title,
  subtitle,
  hideHeader = false,
  collectionSlug,
}: ProductGridProps) {
  if (!products || products.length === 0) {
    return (
      <div className="flex min-h-[30vh] flex-col items-center justify-center px-4 py-12 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground mb-3">
          <LuPackage className="size-7" />
        </div>
        <h3 className="text-base font-semibold text-foreground">
          No Products Found
        </h3>
        <p className="mt-1 text-xs text-muted-foreground max-w-xs leading-relaxed">
          There are no items currently available in this section.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Optional Section Header */}
      {!hideHeader && title && (
        <div className="mb-4 sm:mb-6 px-4 sm:px-0">
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>
      )}

      {/* 
        Responsive Products Grid:
        - Mobile: 2 columns, border divider lines matching prototype
        - Desktop: 3 to 5 columns with elevated cards and spacing
      */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:gap-4 lg:gap-5 border-t border-l sm:border-0 border-border/80">
        {products.map((product, idx) => (
          <ProductCard
            key={product.id}
            product={product}
            priority={idx < 4}
            collectionSlug={collectionSlug}
          />
        ))}
      </div>
    </div>
  );
}

export default ProductGrid;
