"use client";

import { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { LuLayoutGrid } from "react-icons/lu";

interface ProductGridProps {
  products: Product[];
}

function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      {/* Section Header */}
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-secondary/10">
          <LuLayoutGrid className="size-4.5 text-secondary" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground sm:text-xl">
            All Products
          </h2>
          <p className="text-xs text-muted-foreground">
            Browse the full collection
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default ProductGrid;
