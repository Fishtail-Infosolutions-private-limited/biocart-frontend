"use client";

import Link from "next/link";
import { HomeProduct } from "@/lib/types";
import { LuStar, LuArrowRight, LuShoppingBag } from "react-icons/lu";
import { getProductUrl } from "@/lib/utils";

interface HomeFeaturedProductsProps {
  products: HomeProduct[];
}

export function HomeFeaturedProducts({ products }: HomeFeaturedProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-14 bg-muted/30 border-y border-border/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Featured Products
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Hand-picked recommendations highlighted by leading creators
            </p>
          </div>
          <Link
            href="/search"
            className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors group shrink-0"
          >
            <span>Browse All Featured</span>
            <LuArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => {
            const firstImage =
              product.images && product.images.length > 0
                ? product.images[0]
                : null;

            return (
              <Link
                key={product.id}
                href={getProductUrl(product)}
                className="group flex flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:-translate-y-1"
              >
                {/* Image Container */}
                <div className="relative aspect-[4/3] w-full bg-muted overflow-hidden">
                  {firstImage ? (
                    <img
                      src={firstImage}
                      alt={product.title}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground text-xs font-medium">
                      No Image Preview
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-md">
                    <LuStar className="size-2.5 fill-white" />
                    <span>Featured</span>
                  </div>
                </div>

                {/* Info Content */}
                <div className="flex flex-1 flex-col p-4 justify-between">
                  <div>
                    <h3 className="line-clamp-1 text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                      {product.title}
                    </h3>
                    {product.category?.name ? (
                      <p className="mt-1 text-[11px] text-muted-foreground truncate">
                        {product.category.name}
                      </p>
                    ) : (
                      product.influencer && (
                        <p className="mt-1 text-[11px] text-muted-foreground truncate">
                          by @{product.influencer.username}
                        </p>
                      )
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                    <span className="text-sm font-extrabold text-foreground">
                      ${parseFloat(String(product.price)).toFixed(2)}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-primary group-hover:underline">
                      <LuShoppingBag className="size-3" />
                      <span>Shop Now</span>
                    </div>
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

export default HomeFeaturedProducts;
