"use client";

import Link from "next/link";
import { HomeProduct } from "@/lib/types";
import { LuArrowRight, LuMousePointer, LuTag } from "react-icons/lu";

interface TrendingProductsProps {
  products: HomeProduct[];
}

export function TrendingProductsSection({ products }: TrendingProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl flex items-center gap-2">
              <span>📈 Trending Products</span>
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                Most Clicked
              </span>
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Top trending products across all creator storefronts
            </p>
          </div>
          <Link
            href="/search"
            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline group"
          >
            <span>View All</span>
            <LuArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => {
            const firstImage =
              product.images && product.images.length > 0 ? product.images[0] : null;

            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group flex flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-xs transition-all hover:border-primary/40 hover:shadow-md hover:-translate-y-1"
              >
                {/* Product Image Box */}
                <div className="relative aspect-square w-full bg-muted overflow-hidden">
                  {firstImage ? (
                    <img
                      src={firstImage}
                      alt={product.title}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground text-xs">
                      No Image
                    </div>
                  )}

                  {/* Clicks Badge Overlay */}
                  {product.clicks_count !== undefined && (
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                      <LuMousePointer className="size-3 text-primary" />
                      <span>{product.clicks_count} clicks</span>
                    </div>
                  )}

                  {/* Category Tag */}
                  {product.category?.name && (
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-background/80 px-2.5 py-0.5 text-[10px] font-semibold text-foreground backdrop-blur-md">
                      <LuTag className="size-2.5" />
                      <span>{product.category.name}</span>
                    </div>
                  )}
                </div>

                {/* Info Content */}
                <div className="flex flex-1 flex-col p-4 justify-between">
                  <div>
                    <h3 className="line-clamp-1 text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                      {product.title}
                    </h3>
                    {product.influencer && (
                      <p className="mt-1 text-[11px] text-muted-foreground truncate">
                        by <span className="font-medium text-foreground">@{product.influencer.username}</span>
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2.5">
                    <span className="text-sm font-extrabold text-primary">
                      ${product.price}
                    </span>
                    <span className="text-[11px] font-semibold text-primary group-hover:underline">
                      View Details →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default TrendingProductsSection;
