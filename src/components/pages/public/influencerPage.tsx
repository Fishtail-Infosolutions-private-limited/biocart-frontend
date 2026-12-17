"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import {
  influencerHome,
  getInfluencerFeatured,
  getInfluencerTrending,
  searchInfluencerProducts,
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
  LuSearch,
  LuRefreshCw,
} from "react-icons/lu";
import {
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

type TabType = "all" | "trending" | "featured";

export default function InfluencerPage({
  username,
  initialData,
}: {
  username: string;
  initialData?: StorefrontResponse | null;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const decodedUsername = (() => {
    try {
      return decodeURIComponent(username);
    } catch {
      return username;
    }
  })();

  useEffect(() => {
    setMounted(true);
  }, []);

  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const [page, setPage] = useState<number>(urlPage > 0 ? urlPage : 1);
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCollectionId, setSelectedCollectionId] = useState<
    number | null
  >(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
      if (searchQuery.trim()) {
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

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
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery<StorefrontResponse>({
    queryKey: ["influencer-home", username, page],
    queryFn: () => influencerHome({ username, page }),
    // Use server-prefetched data for page 1 to eliminate LCP delay
    initialData: page === 1 && initialData ? initialData : undefined,
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // 2. Fetch Featured Products (endpoint: /api/influencers/{username}/featured)
  const { data: featuredData, isLoading: isFeaturedLoading } = useQuery({
    queryKey: ["influencer-featured", username],
    queryFn: () => getInfluencerFeatured(username),
    enabled: activeTab === "featured" && !debouncedQuery,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  // 3. Fetch Trending Products (endpoint: /api/influencers/{username}/trending)
  const { data: trendingData, isLoading: isTrendingLoading } = useQuery({
    queryKey: ["influencer-trending", username],
    queryFn: () => getInfluencerTrending(username),
    enabled: activeTab === "trending" && !debouncedQuery,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  // 4. Search Products (endpoint: /api/influencers/{username}/search?q={q}&page={page})
  const isSearching = debouncedQuery.length > 0;
  const { data: searchData, isLoading: isSearchLoading } = useQuery<StorefrontResponse>({
    queryKey: ["influencer-search", username, debouncedQuery, page],
    queryFn: () =>
      searchInfluencerProducts({
        username,
        q: debouncedQuery,
        page: isSearching ? page : 1,
        per_page: 12,
      }),
    enabled: isSearching,
    refetchOnWindowFocus: false,
    staleTime: 60 * 1000,
  });

  // 5. Fetch Influencer Collections - Executed AFTER products/profile are fetched
  const { data: collectionsData, isLoading: isCollectionsLoading } = useQuery({
    queryKey: ["public-collections", username],
    queryFn: () => getPublicCollections(username),
    enabled: !isLoading && Boolean(data?.data),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // 6. Fetch Single Collection Detail when user clicks a collection (GET /api/public/collections/{id})
  const { data: collectionDetailData, isLoading: isLoadingCollectionDetail } =
    useQuery({
      queryKey: ["public-collection-detail", selectedCollectionId],
      queryFn: () => getPublicCollection(selectedCollectionId!),
      enabled: Boolean(selectedCollectionId),
      refetchOnWindowFocus: false,
    });

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    router.push(`/${username}?page=${newPage}`, { scroll: false });
    if (typeof window !== "undefined") {
      const tabsEl = document.getElementById("storefront-tabs-section");
      if (tabsEl) {
        tabsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      }
    }
  };

  const handleTabChange = (tab: TabType) => {
    setSearchQuery("");
    setActiveTab(tab);
    setPage(1);
  };

  if (isLoading) {
    return <StorefrontSkeleton />;
  }

  // Error State / 404
  if (isError || !data?.success) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center select-none">
        {/* Big 404 Text */}
        <div className="mb-2 flex items-center justify-center">
          <span className="text-7xl sm:text-8xl md:text-9xl font-black tracking-widest text-muted-foreground/30 font-mono select-none">
            404
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Influencer Not Found
        </h1>
        <p className="mt-2 max-w-sm text-xs sm:text-sm text-muted-foreground leading-relaxed">
          The handle <strong className="text-foreground font-semibold">@{decodedUsername}</strong> does not exist or has been deactivated.
        </p>

        {/* Try Again Button */}
        <div className="mt-6">
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-xs sm:text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-70 cursor-pointer"
          >
            <LuRefreshCw className={`size-4 ${isRefetching ? "animate-spin" : ""}`} />
            <span>{isRefetching ? "Retrying..." : "Try Again"}</span>
          </button>
        </div>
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

  // Extract search results products list
  const rawSearchProducts = searchData?.data?.products;
  let searchProductsList: Product[] = [];
  let searchMeta:
    | { current_page: number; last_page: number; total: number }
    | undefined = undefined;

  if (Array.isArray(rawSearchProducts)) {
    searchProductsList = rawSearchProducts;
  } else if (rawSearchProducts && typeof rawSearchProducts === "object") {
    const rawSP = rawSearchProducts as Record<string, unknown>;
    searchProductsList = Array.isArray(rawSP.data)
      ? (rawSP.data as Product[])
      : [];
    if (rawSP.meta && typeof rawSP.meta === "object") {
      const rawMeta = rawSP.meta as Record<string, number>;
      searchMeta = {
        current_page: Number(rawMeta.current_page || 1),
        last_page: Number(rawMeta.last_page || 1),
        total: Number(rawMeta.total || 0),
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

  // Determine active products list per active tab/search state
  let activeProducts: Product[] = [];
  let showPagination = false;
  let activeMeta = meta;

  const isCurrentTabLoading =
    (isSearching && isSearchLoading) ||
    (!isSearching && activeTab === "featured" && isFeaturedLoading) ||
    (!isSearching && activeTab === "trending" && isTrendingLoading);

  if (isSearching) {
    activeProducts = searchProductsList;
    showPagination = Boolean(searchMeta && searchMeta.last_page > 1);
    activeMeta = searchMeta;
  } else if (activeTab === "trending") {
    activeProducts = trendingList;
    showPagination = false;
  } else if (activeTab === "featured") {
    activeProducts = featuredList;
    showPagination = false;
  } else {
    activeProducts = productsList;
    showPagination = Boolean(meta && meta.last_page > 1);
    activeMeta = meta;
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
    <main className="min-h-screen bg-background text-foreground pb-16 pt-0">
      
      {/* 1. Influencer Hero Header (Responsive Mobile & Desktop) */}
      <InfluencerHero influencer={influencer} />

      {/* 2. Mobile Search Bar & Theme Toggle: Positioned below Influencer Bio on Mobile */}
      <div className="sm:hidden px-4 py-3 bg-background border-b border-border/40">
        <div className="flex items-center gap-2.5 w-full">
          {/* Search Input Container */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              (document.activeElement as HTMLElement)?.blur();
            }}
            action=""
            className="relative flex items-center flex-1 min-w-0"
          >
            <LuSearch className="absolute left-3.5 size-4.5 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              inputMode="search"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  (e.target as HTMLElement).blur();
                }
              }}
              placeholder="Search products..."
              className="w-full h-11 rounded-xl border border-border/80 bg-muted/40 px-3 pl-10 pr-10 text-[16px] text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all shadow-2xs [appearance:none] [&::-webkit-search-decoration]:hidden [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-results-button]:hidden [&::-webkit-search-results-decoration]:hidden"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 flex size-7 items-center justify-center rounded-full bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer transition-colors"
                title="Clear search"
                aria-label="Clear search"
              >
                <LuX className="size-4" />
              </button>
            ) : null}
          </form>

          {/* Dark Mode Toggle Button: On right side of mobile search bar */}
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="relative flex size-11 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-muted/40 text-foreground hover:bg-muted active:scale-90 transition-all shadow-2xs cursor-pointer"
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            <LuSun className="size-4.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
            <LuMoon className="absolute size-4.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-indigo-400" />
          </button>
        </div>
      </div>

      {/* 3. Navigation Tab Pills & Laptop Search Bar (Side by side on laptop/desktop) */}
      <div
        id="storefront-tabs-section"
        className="bg-background pt-3 pb-2 border-b border-border/40 sticky top-0 sm:static z-20 sm:z-auto"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Tabs: All, Trending, Featured */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
              {/* All Tab */}
              <button
                onClick={() => handleTabChange("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "all" && !isSearching
                    ? "border border-foreground bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                All
              </button>

              {/* Trending Tab */}
              <button
                onClick={() => handleTabChange("trending")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "trending" && !isSearching
                    ? "border border-foreground bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                Trending
              </button>

              {/* Featured Tab */}
              <button
                onClick={() => handleTabChange("featured")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "featured" && !isSearching
                    ? "border border-foreground bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                Featured
              </button>

              {/* Active Search Tag Pill (if searching) */}
              {isSearching && (
                <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary border border-primary/20 shrink-0">
                  <LuSearch className="size-3" />
                  <span className="truncate max-w-[140px]">&ldquo;{debouncedQuery}&rdquo;</span>
                  <button
                    onClick={() => setSearchQuery("")}
                    className="hover:text-primary-foreground hover:bg-primary/80 rounded-full p-0.5 ml-0.5 cursor-pointer"
                    title="Clear search"
                  >
                    <LuX className="size-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Laptop / Desktop Search Bar: On side of All, Trending, Featured */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                (document.activeElement as HTMLElement)?.blur();
              }}
              className="hidden sm:flex relative items-center max-w-xs w-full"
            >
              <LuSearch className="absolute left-3 size-3.5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    (e.target as HTMLElement).blur();
                  }
                }}
                placeholder="Search products..."
                className="w-full rounded-full border border-border bg-muted/30 py-1.5 pl-8 pr-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 flex size-4 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                  title="Clear search"
                >
                  <LuX className="size-3" />
                </button>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* 4. Product Catalog Grid */}
      <section className="mx-auto max-w-7xl px-0 sm:px-6 lg:px-8 pt-0 sm:pt-6 pb-12">
        {isCurrentTabLoading ? (
          <ProductGridSkeleton count={8} />
        ) : activeProducts.length > 0 ? (
          <>
            <ProductGrid products={activeProducts} hideHeader />

            {/* Pagination Controls - for All Products or Search Results */}
            {showPagination && activeMeta && (
              <div className="mt-8 px-4 sm:px-0">
                <Pagination
                  currentPage={activeMeta.current_page}
                  totalPages={activeMeta.last_page}
                  totalItems={activeMeta.total}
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
              {isSearching
                ? "No Search Results"
                : activeTab === "all"
                  ? "No Products Found"
                  : activeTab === "trending"
                    ? "No Trending Products"
                    : "No Featured Products"}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground max-w-xs leading-relaxed">
              {isSearching
                ? `No products found matching "${debouncedQuery}". Try another search term.`
                : activeTab === "all"
                  ? "No product items are currently available on this storefront."
                  : activeTab === "trending"
                    ? "This creator hasn't marked any items as trending yet."
                    : "This creator hasn't marked any items as featured yet."}
            </p>
            {isSearching && (
              <button
                onClick={() => setSearchQuery("")}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
              >
                <LuX className="size-3.5" />
                <span>Clear Search</span>
              </button>
            )}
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
                  <Link
                    key={collection.id}
                    href={`/collection/${encodeURIComponent(collection.slug || String(collection.id))}`}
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
                  </Link>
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

      {/* 6. Mobile Only Footer: Social Links (Hidden on sm/desktop) */}
      {hasSocials && (
        <footer className="sm:hidden mt-8 px-4 pb-12 pt-4 flex items-center justify-center">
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
        </footer>
      )}
    </main>
  );
}
