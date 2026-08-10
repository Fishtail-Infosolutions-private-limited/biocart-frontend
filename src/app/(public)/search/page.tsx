"use client";

import { useState, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPublicProducts, getPublicCategories, getClickTrackingUrl } from "@/lib/api/public";
import { Product } from "@/lib/types";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  LuSearch,
  LuLoader,
  LuShoppingCart,
  LuTag,
  LuUser,
  LuStar,
  LuFlame,
  LuExternalLink,
  LuFilter,
  LuX,
  LuChevronLeft,
  LuChevronRight,
} from "react-icons/lu";

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCat = searchParams.get("category") || "";

  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [page, setPage] = useState(1);

  // Fetch Categories
  const { data: categoriesData } = useQuery({
    queryKey: ["public-categories"],
    queryFn: getPublicCategories,
  });

  const categories = categoriesData?.data || [];

  // Fetch Products
  const { data: productsData, isLoading } = useQuery({
    queryKey: ["public-products", { search, category: selectedCategory, page }],
    queryFn: () =>
      getPublicProducts({
        search: search.trim() || undefined,
        category_id: selectedCategory ? Number(selectedCategory) : undefined,
        page,
        per_page: 24,
      }),
  });

  const productsList: Product[] = productsData?.data?.data || [];
  const meta = productsData?.data;

  // Sorting
  const sortedProducts = [...productsList].sort((a, b) => {
    const priceA = parseFloat(a.discount_price || a.price);
    const priceB = parseFloat(b.discount_price || b.price);
    if (sortBy === "price-asc") return priceA - priceB;
    if (sortBy === "price-desc") return priceB - priceA;
    return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
  });

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSortBy("featured");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-16">
      {/* Search Header Banner */}
      <div className="border-b border-border bg-card/60 backdrop-blur-sm py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 text-center items-center">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl text-foreground">
              Browse Recommended Products
            </h1>
            <p className="max-w-xl text-xs sm:text-sm text-muted-foreground">
              Discover top gear, gadgets, and products handpicked by leading influencers
            </p>

            {/* Search Input Bar */}
            <div className="relative w-full max-w-xl mt-2">
              <LuSearch className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products by title, description, or keyword..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-2xl border border-border bg-background py-3.5 pl-12 pr-10 text-sm text-foreground placeholder:text-muted-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <LuX className="size-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content & Filters */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {/* Controls Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5 mb-8">
          {/* Categories Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              onClick={() => {
                setSelectedCategory("");
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === ""
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(String(cat.id));
                  setPage(1);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === String(cat.id)
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <LuFilter className="size-4 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <LuLoader className="size-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Searching products...</p>
            </div>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
            <LuShoppingCart className="size-12 text-muted-foreground/40" />
            <h3 className="text-base font-bold text-foreground">No matching products found</h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              We couldn't find any products matching your search criteria. Try clearing filters or searching for another term.
            </p>
            <button
              onClick={clearFilters}
              className="mt-2 text-xs font-bold text-primary hover:underline"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            {/* Products Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {sortedProducts.map((product) => {
                const price = parseFloat(product.price);
                const discountPrice = product.discount_price ? parseFloat(product.discount_price) : null;
                const hasDiscount = discountPrice !== null && discountPrice < price;
                const primaryAffiliate = product.affiliate_links?.find((l) => l.is_primary) || product.affiliate_links?.[0];

                return (
                  <div
                    key={product.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                  >
                    {/* Top Image Preview */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                      <Link href={`/product/${product.slug || product.id}`}>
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
                          <span className="rounded-full bg-destructive px-2 py-0.5 text-[9px] font-bold text-destructive-foreground shadow">
                            SALE
                          </span>
                        )}
                        {product.is_featured && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-bold text-white shadow">
                            <LuStar className="size-2.5" /> Featured
                          </span>
                        )}
                        {product.is_trending && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-primary-foreground shadow">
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
                        <Link href={`/product/${product.slug || product.id}`}>
                          <h3 className="font-bold text-foreground text-sm line-clamp-2 hover:text-primary transition-colors">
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
                          <span className="text-[10px] text-muted-foreground font-semibold">Price</span>
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-extrabold text-foreground text-base">
                              Rs. {hasDiscount ? discountPrice!.toFixed(2) : price.toFixed(2)}
                            </span>
                            {hasDiscount && (
                              <span className="text-xs text-muted-foreground line-through">
                                Rs. {price.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>

                        {primaryAffiliate ? (
                          <a
                            href={getClickTrackingUrl(primaryAffiliate.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 shrink-0"
                          >
                            <span>Buy Now</span>
                            <LuExternalLink className="size-3" />
                          </a>
                        ) : (
                          <Link
                            href={`/product/${product.slug || product.id}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted px-3 py-2 text-xs font-bold text-foreground hover:bg-muted/80 shrink-0"
                          >
                            <span>Details</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
              <div className="mt-12 flex items-center justify-between border-t border-border pt-6">
                <span className="text-xs text-muted-foreground">
                  Showing page {meta.current_page} of {meta.last_page} ({meta.total} total products)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page <= 1}
                    className="flex items-center gap-1 rounded-xl border border-border px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40"
                  >
                    <LuChevronLeft className="size-3.5" /> Prev
                  </button>
                  <button
                    onClick={() => setPage(Math.min(meta.last_page, page + 1))}
                    disabled={page >= meta.last_page}
                    className="flex items-center gap-1 rounded-xl border border-border px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40"
                  >
                    Next <LuChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LuLoader className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
