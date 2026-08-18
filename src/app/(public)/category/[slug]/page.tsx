"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  getPublicCategory,
  getPublicProducts,
  getClickTrackingUrl,
} from "@/lib/api/public";
import { Product } from "@/lib/types";
import { getProductUrl } from "@/lib/utils";
import Link from "next/link";
import {
  LuFolderKanban,
  LuLoader,
  LuShoppingCart,
  LuUser,
  LuStar,
  LuFlame,
  LuExternalLink,
  LuArrowLeft,
} from "react-icons/lu";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  // Category Details Query
  const { data: categoryData, isLoading: isCategoryLoading } = useQuery({
    queryKey: ["public-category", slug],
    queryFn: () => getPublicCategory(slug),
  });

  const category = categoryData?.data;
  const categoryId = category?.id;

  // Products in Category Query
  const { data: productsData, isLoading: isProductsLoading } = useQuery({
    queryKey: ["public-category-products", categoryId],
    queryFn: () => getPublicProducts({ category_id: categoryId, per_page: 50 }),
    enabled: Boolean(categoryId),
  });

  const productsList: Product[] = productsData?.data?.data || [];

  if (isCategoryLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LuLoader className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <LuFolderKanban className="size-12 text-muted-foreground/40 mb-3" />
        <h2 className="text-xl font-semibold text-foreground">
          Category Not Found
        </h2>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          The requested category does not exist or has been removed.
        </p>
        <Link
          href="/search"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
        >
          <LuArrowLeft className="size-3.5" />
          <span>Browse All Categories</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-16">
      {/* Category Hero Header */}
      <div className="border-b border-border bg-gradient-to-b from-primary/5 via-card to-background py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary mb-4"
          >
            <LuArrowLeft className="size-3.5" /> Back to All Products
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              {category.icon ? (
                <img
                  src={category.icon}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <LuFolderKanban className="size-7 text-primary" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl">
                  {category.description}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {isProductsLoading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <LuLoader className="size-8 animate-spin text-primary" />
          </div>
        ) : productsList.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
            <LuShoppingCart className="size-12 text-muted-foreground/40" />
            <h3 className="text-base font-semibold text-foreground">
              No products in this category
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              Influencer recommendations for this category will appear here
              soon.
            </p>
            <Link
              href="/search"
              className="mt-2 text-xs font-semibold text-primary hover:underline"
            >
              Browse all recommended products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {productsList.map((product) => {
              const price = parseFloat(product.price);
              const discountPrice = product.discount_price
                ? parseFloat(product.discount_price)
                : null;
              const hasDiscount =
                discountPrice !== null && discountPrice < price;
              const primaryAffiliate =
                product.affiliate_links?.find((l) => l.is_primary) ||
                product.affiliate_links?.[0];

              return (
                <div
                  key={product.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Top Image Preview */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    <Link href={getProductUrl(product)}>
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <LuShoppingCart className="size-8" />
                        </div>
                      )}
                    </Link>

                    {/* Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                      {hasDiscount && (
                        <span className="rounded-full bg-destructive px-2 py-0.5 text-[9px] font-semibold text-destructive-foreground shadow">
                          SALE
                        </span>
                      )}
                      {product.is_featured && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-semibold text-white shadow">
                          <LuStar className="size-2.5" /> Featured
                        </span>
                      )}
                      {product.is_trending && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-primary px-2 py-0.5 text-[9px] font-semibold text-primary-foreground shadow">
                          <LuFlame className="size-2.5" /> Trending
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col justify-between p-4 gap-3">
                    <div>
                      {/* Influencer Handle Link */}
                      {product.influencer && (
                        <Link
                          href={`/${product.influencer.username}`}
                          className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground hover:text-primary mb-1"
                        >
                          <LuUser className="size-3 text-primary" />
                          <span>@{product.influencer.username}</span>
                        </Link>
                      )}

                      {/* Title */}
                      <Link href={getProductUrl(product)}>
                        <h3 className="font-semibold text-foreground text-sm line-clamp-2 hover:text-primary transition-colors">
                          {product.title}
                        </h3>
                      </Link>

                      {/* Short Description */}
                      {product.short_description && (
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                          {product.short_description}
                        </p>
                      )}
                    </div>

                    {/* Footer: Price & Buy Action */}
                    <div className="border-t border-border pt-3 flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground font-semibold">
                          Price
                        </span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-extrabold text-foreground text-base">
                            $
                            {hasDiscount
                              ? discountPrice!.toFixed(2)
                              : price.toFixed(2)}
                          </span>
                          {hasDiscount && (
                            <span className="text-xs text-muted-foreground line-through">
                              ${price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      {primaryAffiliate && (
                        <a
                          href={getClickTrackingUrl(primaryAffiliate.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 shrink-0"
                        >
                          <span>Buy Now</span>
                          <LuExternalLink className="size-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
