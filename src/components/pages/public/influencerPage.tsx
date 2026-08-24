"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import {
  influencerHome,
  getPublicCollections,
  getPublicCollection,
} from "@/lib/api/public";
import { StorefrontResponse, Product } from "@/lib/types";
import {
  InfluencerHero,
  ProductGrid,
  ProductCard,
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
  LuX,
  LuLoader,
  LuChevronRight,
  LuSun,
  LuMoon,
} from "react-icons/lu";
import {
  FaInstagram,
  FaYoutube,
  FaTwitter,
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";

type TabType = "all" | "trending" | "featured";

export default function InfluencerPage({ username }: { username: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const [page, setPage] = useState<number>(urlPage > 0 ? urlPage : 1);
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [selectedCollectionId, setSelectedCollectionId] = useState<
    number | null
  >(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  // Lock body scroll when collection modal is open on mobile/desktop
  useEffect(() => {
    if (selectedCollectionId) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedCollectionId]);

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

  // 2. Fetch Influencer Collections for bottom section (GET /api/collections?username={username})
  const { data: collectionsData, isLoading: isCollectionsLoading } = useQuery({
    queryKey: ["public-collections", username],
    queryFn: () => getPublicCollections(username),
    staleTime: 60 * 1000,
  });

  // 3. Fetch Single Collection Detail when user clicks a collection (GET /api/collections/{id})
  const { data: collectionDetailData, isLoading: isLoadingCollectionDetail } =
    useQuery({
      queryKey: ["public-collection-detail", selectedCollectionId],
      queryFn: () => getPublicCollection(selectedCollectionId!),
      enabled: Boolean(selectedCollectionId),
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
    const errorMsg =
      (error as any)?.response?.data?.message || "Influencer not found.";
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground mb-4">
          <LuUserX className="size-8" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">
          Influencer Not Found
        </h2>
        <p className="mt-1.5 max-w-sm text-xs text-muted-foreground leading-relaxed">
          {errorMsg} The handle{" "}
          <strong className="text-foreground">@{username}</strong> does not
          exist or has been deactivated.
        </p>
        <Link
          href="/search"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 cursor-pointer"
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

  const socialLinks = influencer?.profile?.social_links || {};
  const hasSocials = Object.values(socialLinks).some((v) => Boolean(v));

  // Extract products list & pagination metadata safely
  let productsList: Product[] = [];
  let meta:
    | { current_page: number; last_page: number; total: number }
    | undefined = undefined;

  if (Array.isArray(products)) {
    productsList = products;
  } else if (products && typeof products === "object") {
    const rawProducts = products as Record<string, unknown>;
    productsList = Array.isArray(rawProducts.data)
      ? (rawProducts.data as Product[])
      : [];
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

  const trendingList =
    trending_products.length > 0
      ? trending_products
      : productsList.filter((p) => Boolean(p.is_trending));

  const featuredList =
    featured_products.length > 0
      ? featured_products
      : productsList.filter((p) => Boolean(p.is_featured));

  const hasTrending = trendingList.length > 0;
  const hasFeatured = featuredList.length > 0;

  // Determine active products list per active tab (All, Trending, Featured)
  let activeProducts: Product[] = [];
  let showPagination = false;

  if (activeTab === "trending" && hasTrending) {
    activeProducts = trendingList;
    showPagination = false;
  } else if (activeTab === "featured" && hasFeatured) {
    activeProducts = featuredList;
    showPagination = false;
  } else {
    activeProducts = productsList;
    showPagination = Boolean(meta && meta.last_page > 1);
  }

  // Extract Collections list safely
  const rawCollectionsData = collectionsData?.data;
  const collectionsList = Array.isArray(rawCollectionsData)
    ? rawCollectionsData
    : Array.isArray((rawCollectionsData as any)?.data)
      ? (rawCollectionsData as any).data
      : storefront.collections || [];

  const activeCollectionDetail = collectionDetailData?.data;

  return (
    <main className="min-h-screen bg-background text-foreground pb-16">
      {/* 1. Influencer Hero Header (Responsive Mobile & Desktop) */}
      <InfluencerHero influencer={influencer} />

      {/* 2. Navigation Tab Pills: All, Trending, Featured (Only rendered if Trending / Featured products exist) */}
      {(hasTrending || hasFeatured) && (
        <div
          id="storefront-tabs-section"
          className="bg-background pt-3 pb-2 border-b border-border/40"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
              {/* All Tab */}
              <button
                onClick={() => handleTabChange("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "all"
                    ? "border border-foreground bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                All
              </button>

              {/* Trending Tab - Only if trending products exist */}
              {hasTrending && (
                <button
                  onClick={() => handleTabChange("trending")}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === "trending"
                      ? "border border-foreground bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                  }`}
                >
                  Trending
                </button>
              )}

              {/* Featured Tab - Only if featured products exist */}
              {hasFeatured && (
                <button
                  onClick={() => handleTabChange("featured")}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === "featured"
                      ? "border border-foreground bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                  }`}
                >
                  Featured
                </button>
              )}
            </div>
          </div>
        </div>
      )}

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
            <h3 className="text-base font-semibold text-foreground">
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

      {/* 4. Curated Collections Section at the bottom of the page (GET /api/collections?username=...) */}
      {collectionsList.length > 0 && (
        <section className="border-t border-border/60 bg-muted/20 py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                  Collections
                </h2>
                <span className="rounded-full bg-muted border border-border/60 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {collectionsList.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {collectionsList.map((collection: any) => {
                const productCount = Array.isArray(collection.products)
                  ? collection.products.length
                  : null;

                return (
                  <div
                    key={collection.id}
                    onClick={() => setSelectedCollectionId(collection.id)}
                    className="group relative flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-5 shadow-xs hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden"
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                          <LuLayers className="size-5" />
                        </div>
                        {productCount !== null && (
                          <span className="rounded-full bg-muted/80 border border-border/50 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                            {productCount} {productCount === 1 ? "Product" : "Products"}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {collection.name}
                      </h3>
                      {collection.description ? (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
                          {collection.description}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground/60 mt-1.5">
                          Curated collection by {influencer.name}
                        </p>
                      )}

                      {/* Product Image Thumbnails Preview */}
                      {Array.isArray(collection.products) && collection.products.length > 0 && (
                        <div className="mt-4 flex items-center -space-x-2 overflow-hidden py-1">
                          {collection.products.slice(0, 4).map((p: any, idx: number) => {
                            const img =
                              p.main_image ||
                              p.image ||
                              (Array.isArray(p.images) && p.images[0]?.url) ||
                              (Array.isArray(p.images) && p.images[0]);
                            if (!img) return null;
                            return (
                              <img
                                key={idx}
                                src={typeof img === "string" ? img : img.url}
                                alt={p.name || "item"}
                                className="size-8 rounded-full border-2 border-card object-cover bg-muted shrink-0 shadow-2xs"
                              />
                            );
                          })}
                          {collection.products.length > 4 && (
                            <div className="flex size-8 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-bold text-muted-foreground shrink-0 shadow-2xs">
                              +{collection.products.length - 4}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-border/50 flex items-center justify-between text-xs font-semibold text-primary">
                      <span className="group-hover:underline">View Collection</span>
                      <div className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <LuChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Collection Products Modal View */}
      {selectedCollectionId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 overflow-hidden"
          onClick={() => {
            setSelectedCollectionId(null);
            setIsDescriptionExpanded(false);
          }}
        >
          <div
            className="relative w-full max-w-5xl h-[88vh] max-h-[88dvh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header (Compact & Sticky) */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5 sm:px-6 sm:py-4 bg-card shrink-0 z-10 gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary shrink-0">
                  Collection
                </span>
                <h3 className="text-base sm:text-lg font-bold text-foreground truncate">
                  {activeCollectionDetail?.name || "Collection"}
                </h3>
              </div>

              <button
                onClick={() => {
                  setSelectedCollectionId(null);
                  setIsDescriptionExpanded(false);
                }}
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer transition-colors"
                aria-label="Close"
              >
                <LuX className="size-5" />
              </button>
            </div>

            {/* Modal Body (Scrollable Container with Description and Products) */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 flex flex-col gap-5">
              {/* Collection Description (Inside scrollable body with smooth transition) */}
              {activeCollectionDetail?.description && (
                <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5 sm:p-4 text-xs text-muted-foreground leading-relaxed shrink-0 transition-all duration-300">
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      isDescriptionExpanded
                        ? "max-h-[600px] opacity-100"
                        : "max-h-12 opacity-90"
                    }`}
                  >
                    <p
                      className={`text-foreground/90 leading-relaxed transition-all duration-300 ${
                        isDescriptionExpanded
                          ? "whitespace-pre-line"
                          : "line-clamp-2"
                      }`}
                    >
                      {activeCollectionDetail.description}
                    </p>
                  </div>
                  {activeCollectionDetail.description.length > 90 && (
                    <button
                      type="button"
                      onClick={() =>
                        setIsDescriptionExpanded(!isDescriptionExpanded)
                      }
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer"
                    >
                      <span>{isDescriptionExpanded ? "Show less" : "Read more"}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Products Section */}
              {isLoadingCollectionDetail ? (
                <div className="flex min-h-[30vh] items-center justify-center gap-2 text-xs font-semibold text-muted-foreground">
                  <LuLoader className="size-6 animate-spin text-primary" />
                  <span>Loading collection items...</span>
                </div>
              ) : activeCollectionDetail?.products &&
                activeCollectionDetail.products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {activeCollectionDetail.products.map((product: Product) => (
                    <div
                      key={product.id}
                      className="[&>article]:rounded-2xl [&>article]:border [&>article]:border-border/80 [&>article]:shadow-xs"
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-[30vh] flex-col items-center justify-center text-center p-6">
                  <LuPackage className="size-10 text-muted-foreground/50 mb-2" />
                  <p className="text-xs font-semibold text-muted-foreground">
                    No products found in this collection.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Mobile Only Footer: Social Links + Dark Mode Toggle (Hidden on sm/desktop) */}
      <footer className="sm:hidden mt-8 px-4 pb-12 pt-4 flex items-center justify-center">
        <div className="flex items-center gap-3.5">
          {/* Social Links Dock on Mobile (Colorful Platform Theme Badges) */}
          {hasSocials && (
            <div className="flex items-center gap-2 rounded-full border border-border/80 bg-card/95 p-2 shadow-xs backdrop-blur-md">
              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                  title="Instagram"
                  aria-label="Instagram"
                >
                  <FaInstagram className="size-4.5" />
                </a>
              )}
              {socialLinks.youtube && (
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-[#FF0000] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                  title="YouTube"
                  aria-label="YouTube"
                >
                  <FaYoutube className="size-4.5" />
                </a>
              )}
              {socialLinks.twitter && (
                <a
                  href={socialLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-[#0f1419] dark:bg-white text-white dark:text-black shadow-xs hover:scale-110 active:scale-95 transition-all"
                  title="Twitter / X"
                  aria-label="Twitter / X"
                >
                  <FaTwitter className="size-4.5" />
                </a>
              )}
              {socialLinks.tiktok && (
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-[#000000] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                  title="TikTok"
                  aria-label="TikTok"
                >
                  <FaTiktok className="size-4.5" />
                </a>
              )}
              {socialLinks.facebook && (
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                  title="Facebook"
                  aria-label="Facebook"
                >
                  <FaFacebookF className="size-4" />
                </a>
              )}
            </div>
          )}

          {/* Theme Toggle Button (Separated by horizontal gap) */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="relative flex size-10.5 items-center justify-center rounded-full border border-border/80 bg-card/95 text-foreground hover:bg-muted active:scale-90 transition-all shadow-xs backdrop-blur-md cursor-pointer"
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            <LuSun className="size-4.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
            <LuMoon className="absolute size-4.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-indigo-400" />
          </button>
        </div>
      </footer>
    </main>
  );
}
