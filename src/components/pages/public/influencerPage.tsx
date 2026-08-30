"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import {
  influencerHome,
  getInfluencerFeatured,
  getInfluencerTrending,
  getPublicCollections,
  getPublicCollection,
} from "@/lib/api/public";
import { StorefrontResponse, Product } from "@/lib/types";
import {
  InfluencerHero,
  ProductGrid,
  ProductCard,
  StorefrontSkeleton,
  ProductGridSkeleton,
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
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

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

  // 1. Fetch Influencer Profile & All Products (Paginated endpoint: /api/influencers/{username}/profile?page={page})
  const { data, isLoading, isError, error } = useQuery<StorefrontResponse>({
    queryKey: ["influencer-home", username, page],
    queryFn: () => influencerHome({ username, page }),
  });

  // 2. Fetch Featured Products (endpoint: /api/influencers/{username}/featured)
  const { data: featuredData, isLoading: isFeaturedLoading } = useQuery({
    queryKey: ["influencer-featured", username],
    queryFn: () => getInfluencerFeatured(username),
    enabled: activeTab === "featured",
  });

  // 3. Fetch Trending Products (endpoint: /api/influencers/{username}/trending)
  const { data: trendingData, isLoading: isTrendingLoading } = useQuery({
    queryKey: ["influencer-trending", username],
    queryFn: () => getInfluencerTrending(username),
    enabled: activeTab === "trending",
  });

  // 4. Fetch Influencer Collections - Executed AFTER products/profile are fetched
  const { data: collectionsData, isLoading: isCollectionsLoading } = useQuery({
    queryKey: ["public-collections", username],
    queryFn: () => getPublicCollections(username),
    enabled: !isLoading && Boolean(data?.data),
    staleTime: 60 * 1000,
  });

  // 5. Fetch Single Collection Detail when user clicks a collection (GET /api/public/collections/{id})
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

  // Get dedicated featured list if available from featuredData or fallback to profile data
  const rawFeaturedProducts = featuredData?.data?.products || featured_products;
  const featuredList: Product[] = Array.isArray(rawFeaturedProducts)
    ? rawFeaturedProducts
    : Array.isArray((rawFeaturedProducts as any)?.data)
      ? (rawFeaturedProducts as any).data
      : productsList.filter((p) => Boolean(p.is_featured));

  // Get dedicated trending list if available from trendingData or fallback to profile data
  const rawTrendingProducts = trendingData?.data?.products || trending_products;
  const trendingList: Product[] = Array.isArray(rawTrendingProducts)
    ? rawTrendingProducts
    : Array.isArray((rawTrendingProducts as any)?.data)
      ? (rawTrendingProducts as any).data
      : productsList.filter((p) => Boolean(p.is_trending));

  const hasTrending =
    trendingList.length > 0 ||
    trending_products.length > 0 ||
    productsList.some((p) => Boolean(p.is_trending));

  const hasFeatured =
    featuredList.length > 0 ||
    featured_products.length > 0 ||
    productsList.some((p) => Boolean(p.is_featured));

  // Determine active products list per active tab (All, Trending, Featured)
  let activeProducts: Product[] = [];
  let showPagination = false;
  const isCurrentTabLoading =
    (activeTab === "featured" && isFeaturedLoading) ||
    (activeTab === "trending" && isTrendingLoading);

  if (activeTab === "trending") {
    activeProducts = trendingList;
    showPagination = false;
  } else if (activeTab === "featured") {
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
    <main className="min-h-screen bg-background text-foreground pb-16 pt-4 sm:pt-0">
      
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
        {isCurrentTabLoading ? (
          <ProductGridSkeleton count={8} />
        ) : activeProducts.length > 0 ? (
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
        <section className="border-t border-border/60 bg-muted/15 py-8 sm:py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                  Collections
                </h2>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  {collectionsList.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {collectionsList.map((collection: any) => {
                const productCount = Array.isArray(collection.products)
                  ? collection.products.length
                  : null;

                return (
                  <div
                    key={collection.id}
                    onClick={() => setSelectedCollectionId(collection.id)}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-card p-3.5 shadow-2xs hover:border-primary/50 hover:bg-muted/30 active:scale-[0.99] transition-all duration-150 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-105">
                        <LuLayers className="size-4.5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                          {collection.name}
                        </h3>
                        {collection.description ? (
                          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                            {collection.description}
                          </p>
                        ) : productCount !== null ? (
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {productCount} {productCount === 1 ? "product" : "products"}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex size-6 shrink-0 items-center justify-center text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all">
                      <LuChevronRight className="size-4" />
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
                      className="[&>article]:border [&>article]:border-border/80 [&>article]:shadow-xs"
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
                  className="flex size-9 items-center justify-center rounded-full bg-[#000000] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                  title="X"
                  aria-label="X"
                >
                  <FaXTwitter className="size-4" />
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
