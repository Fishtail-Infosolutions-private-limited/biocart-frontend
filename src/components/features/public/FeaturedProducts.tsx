"use client";

import { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { LuStar, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useRef } from "react";

interface FeaturedProductsProps {
  products: Product[];
}

function FeaturedProducts({ products }: FeaturedProductsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 300;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      {/* Section Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10">
            <LuStar className="size-4.5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground sm:text-xl">
              Featured Picks
            </h2>
            <p className="text-xs text-muted-foreground">
              Hand-picked recommendations
            </p>
          </div>
        </div>

        {/* Scroll Controls */}
        {products.length > 3 && (
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              onClick={() => scroll("left")}
              className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Scroll left"
            >
              <LuChevronLeft className="size-4" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Scroll right"
            >
              <LuChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontal Scroll */}
      <div
        ref={scrollRef}
        className="scrollbar-hide -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x snap-mandatory sm:snap-none"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[260px] flex-shrink-0 snap-start sm:w-[280px]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default FeaturedProducts;
