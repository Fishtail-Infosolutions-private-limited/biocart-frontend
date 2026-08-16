"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { influencerHome, getInfluencerPublicCollections } from "@/lib/api/public";
import { StorefrontResponse, Product, StorefrontCollection } from "@/lib/types";
import {
  InfluencerHero,
  ProductGrid,
  StorefrontSkeleton,
} from "@/components/features/public";
import { Pagination } from "@/components/ui/pagination";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  LuUserX,
  LuArrowLeft,
  LuPackage,
  LuLayers,
  LuFlame,
  LuStar,
  LuArrowRight,
} from "react-icons/lu";

type TabType = "all" | "trending" | "featured";

export default function InfluencerPage({ username }: { username: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const [page, setPage] = useState<number>(urlPage > 0 ? urlPage : 1);
  const [activeTab, setActiveTab] = useState<TabType>("all");

  // Sync state if URL query param changes
  useEffect(() => {
    const p = parseInt(searchParams.get("page") || "1", 10);
    if (p > 0 && p !== page) {
      setPage(p);
    }
  }, [searchParams]);

  // 1. Fetch Storefront Data
  const { data, isLoading, isError, error } = useQuery<StorefrontResponse>({
    queryKey: ["influencer-home", username, page],
    queryFn: () => influencerHome({ username, page }),
  });

  // 2. Fetch Influencer Collections for bottom section
  const { data: collectionsData } = useQuery({
    queryKey: ["influencer-collections", username],
    queryFn: () => getInfluencerPublicCollections(username),
    staleTime: 60 * 1000,
  });

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    router.push(`/${username}?page=${newPage}`, { scroll: false });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    }
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setPage(1);
    router.push(`/${username}`, { scroll: false });
  };

  if (isLoading) {
    return <StorefrontSkeleton />;
  }

  // Error State / 404
  if (isError || !data?.success) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const errorMsg = (error as any)?.response?.data?.message || "Influencer not found.";
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground mb-4">
          <LuUserX className="size-8" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Influencer Not Found</h2>
        <p className="mt-1.5 max-w-sm text-xs text-muted-foreground leading-relaxed">
          {errorMsg} The handle <strong className="text-foreground">@{username}</strong> does not exist or has been deactivated.
        </p>
        <Link
          href="/search"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 cursor-pointer"
        >
          <LuArrowLeft className="size-4" />
          <span>Explore All Storefronts</span>
        </Link>
      </div>
    );
  }

  const storefront = data.data;
  if (!storefront) return null;

  const {
    influencer,
    featured_products = [],
    trending_products = [],
    products,
  } = storefront;

  // Extract products list & pagination metadata safely
  let productsList: Product[] = [];
  let meta: { current_page: number; last_page: number; total: number } | undefined = undefined;

  if (Array.isArray(products)) {
    productsList = products;
  } else if (products && typeof products === "object") {
    const rawProducts = products as Record<string, unknown>;
    productsList = Array.isArray(rawProducts.data) ? (rawProducts.data as Product[]) : [];
    if (rawProducts.meta && typeof rawProducts.meta === "object") {
      const rawMeta = rawProducts.meta as Record<string, number>;
      meta = {
        current_page: Number(rawMeta.current_page || 1),
        last_page: Number(rawMeta.last_page || 1),
        total: Number(rawMeta.total || 0),
      };
    } else if ("current_page" in rawProducts && "last_page" in rawProducts) {
      meta = {
        current_page: Number(rawProducts.current_page || 1),
        last_page: Number(rawProducts.last_page || 1),
        total: Number(rawProducts.total || 0),
      };
    }
  }

  // Determine active products list per active tab (All, Trending, Featured)
  let activeProducts: Product[] = [];
  let showPagination = false;

  if (activeTab === "all") {
    activeProducts = productsList;
    showPagination = Boolean(meta && meta.last_page > 1);
  } else if (activeTab === "trending") {
    activeProducts =
      trending_products.length > 0
        ? trending_products
        : productsList.filter((p) => Boolean(p.is_trending));
    showPagination = false;
  } else if (activeTab === "featured") {
    activeProducts =
      featured_products.length > 0
        ? featured_products
        : productsList.filter((p) => Boolean(p.is_featured));
    showPagination = false;
  }

  // Collections list
  const rawCollections = collectionsData?.data || storefront.collections || [];
  const collectionsList = Array.isArray(rawCollections) ? rawCollections : [];

  return (
    <main className="min-h-screen bg-background text-foreground pb-16">
      {/* 1. Influencer Hero Header (Responsive Mobile & Desktop) */}
      <InfluencerHero influencer={influencer} />

      {/* 2. Navigation Tab Pills: All, Trending, Featured (Exact to Image 1) */}
      <div id="storefront-tabs-section" className="bg-background pt-3 pb-2 border-b border-border/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {/* All Tab */}
            <button
              onClick={() => handleTabChange("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "all"
                  ? "border border-foreground bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              All
            </button>

            {/* Trending Tab */}
            <button
              onClick={() => handleTabChange("trending")}
              className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "trending"
                  ? "border border-foreground bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              <LuFlame className="size-3.5 text-orange-500" />
              <span>Trending</span>
              {trending_products.length > 0 && (
                <span className="ml-1 text-[10px] text-muted-foreground">
                  ({trending_products.length})
                </span>
              )}
            </button>

            {/* Featured Tab */}
            <button
              onClick={() => handleTabChange("featured")}
              className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "featured"
                  ? "border border-foreground bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              <LuStar className="size-3.5 text-amber-500 fill-amber-500" />
              <span>Featured</span>
              {featured_products.length > 0 && (
                <span className="ml-1 text-[10px] text-muted-foreground">
                  ({featured_products.length})
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Product Catalog Grid */}
      <section className="mx-auto max-w-7xl px-0 sm:px-6 lg:px-8 pt-0 sm:pt-6 pb-12">
        {activeProducts.length > 0 ? (
          <>
            <ProductGrid products={activeProducts} hideHeader />

            {/* Pagination Controls - ONLY for All Products tab */}
            {activeTab === "all" && showPagination && meta && (
              <div className="mt-8 px-4 sm:px-0">
                <Pagination
                  currentPage={meta.current_page}
                  totalPages={meta.last_page}
                  totalItems={meta.total}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        ) : (
          <div className="flex min-h-[35vh] flex-col items-center justify-center px-4 py-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground mb-3">
              <LuPackage className="size-7" />
            </div>
            <h3 className="text-base font-bold text-foreground">
              {activeTab === "all"
                ? "No Products Found"
                : activeTab === "trending"
                ? "No Trending Products"
                : "No Featured Products"}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground max-w-xs leading-relaxed">
              {activeTab === "all"
                ? "No product items are currently available on this storefront."
                : activeTab === "trending"
                ? "This creator hasn't marked any items as trending yet."
                : "This creator hasn't marked any items as featured yet."}
            </p>
          </div>
        )}
      </section>

      {/* 4. Curated Collections Section at the bottom (User requested) */}
      {collectionsList.length > 0 && (
        <section className="border-t border-border bg-muted/20 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  <LuLayers className="size-5 text-primary" />
                  Curated Collections
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Hand-picked sets and themed recommendations by {influencer.name}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {collectionsList.map((collection: any) => {
                const colProducts: Product[] = Array.isArray(collection.products)
                  ? collection.products
                  : [];
                return (
                  <div
                    key={collection.id}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-xs hover:border-primary/40 hover:shadow-md transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
                          Collection
                        </span>
                        {colProducts.length > 0 && (
                          <span className="text-[10px] font-semibold text-muted-foreground">
                            {colProducts.length} items
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-foreground line-clamp-1">
                        {collection.name}
                      </h3>
                      {collection.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                          {collection.description}
                        </p>
                      )}

                      {/* Product Preview Thumbs */}
                      {colProducts.length > 0 && (
                        <div className="mt-3 flex items-center gap-1.5 overflow-hidden">
                          {colProducts.slice(0, 4).map((p, idx) => (
                            <div
                              key={idx}
                              className="size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-muted p-1"
                            >
                              {p.images?.[0] ? (
                                <img
                                  src={p.images[0]}
                                  alt={p.title}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <LuPackage className="size-full text-muted-foreground/40" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
