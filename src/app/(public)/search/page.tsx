"use client";

import { useState, useEffect, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getSearchResults,
  getPublicCategories,
  SearchParams,
} from "@/lib/api/public";
import { getClickTrackingUrl } from "@/lib/api/public";
import { Product } from "@/lib/types";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import YouTubeSearchInput from "@/components/common/YouTubeSearchInput";
import { CardGridSkeleton } from "@/components/common/SkeletonLoaders";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import {
  LuSearch,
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
  LuLayers,
  LuArrowRight,
  LuSlidersHorizontal,
} from "react-icons/lu";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") || "";
  const initialType =
    (searchParams.get("type") as SearchParams["type"]) || "product";
  const initialCategory = searchParams.get("category_id") || "";
  const initialFeatured = searchParams.get("featured") === "true";
  const initialTrending = searchParams.get("trending") === "true";
  const initialSort =
    (searchParams.get("sort") as SearchParams["sort"]) || "relevance";

  const [query, setQuery] = useState(initialQuery);
  const [searchType, setSearchType] =
    useState<SearchParams["type"]>(initialType);
  const [selectedCategory, setSelectedCategory] =
    useState<string>(initialCategory);
  const [isFeaturedOnly, setIsFeaturedOnly] =
    useState<boolean>(initialFeatured);
  const [isTrendingOnly, setIsTrendingOnly] =
    useState<boolean>(initialTrending);
  const [minPrice, setMinPrice] = useState<string>(
    searchParams.get("min_price") || "",
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    searchParams.get("max_price") || "",
  );
  const [sortOption, setSortOption] =
    useState<NonNullable<SearchParams["sort"]>>(initialSort);
  const [page, setPage] = useState(1);

  // Sync state with URL params
  useEffect(() => {
    setQuery(searchParams.get("q") || "");
    setSearchType(
      (searchParams.get("type") as SearchParams["type"]) || "product",
    );
    setSelectedCategory(searchParams.get("category_id") || "");
    setIsFeaturedOnly(searchParams.get("featured") === "true");
    setIsTrendingOnly(searchParams.get("trending") === "true");
    setSortOption(
      (searchParams.get("sort") as SearchParams["sort"]) || "relevance",
    );
  }, [searchParams]);

  // Fetch Public Categories for filter dropdown
  const { data: categoriesData } = useQuery({
    queryKey: ["public-categories"],
    queryFn: getPublicCategories,
  });

  const categoriesList = categoriesData?.data || [];

  // Fetch Search Results from /api/search
  const { data: searchResponse, isLoading } = useQuery({
    queryKey: [
      "search-results",
      {
        q: query,
        type: searchType,
        category_id: selectedCategory,
        featured: isFeaturedOnly,
        trending: isTrendingOnly,
        min_price: minPrice,
        max_price: maxPrice,
        sort: sortOption,
        page,
      },
    ],
    queryFn: () =>
      getSearchResults({
        q: query.trim() || undefined,
        type: searchType,
        category_id: selectedCategory ? Number(selectedCategory) : undefined,
        featured: isFeaturedOnly || undefined,
        trending: isTrendingOnly || undefined,
        min_price: minPrice ? Number(minPrice) : undefined,
        max_price: maxPrice ? Number(maxPrice) : undefined,
        sort: sortOption,
        page,
        per_page: 20,
        limit: 10,
      }),
  });

  const searchData = searchResponse?.data;
  const influencersList = searchData?.influencers || [];
  const categoriesResults = searchData?.categories || [];

  const rawProducts = searchData?.products;
  let productsList: Product[] = [];
  if (Array.isArray(rawProducts)) {
    productsList = rawProducts;
  } else if (
    rawProducts &&
    typeof rawProducts === "object" &&
    Array.isArray((rawProducts as Record<string, unknown>).data)
  ) {
    productsList = (rawProducts as Record<string, unknown>).data as Product[];
  }

  const meta =
    searchData?.meta ||
    (rawProducts &&
    typeof rawProducts === "object" &&
    "last_page" in rawProducts
      ? {
          product_total: Number(
            (rawProducts as Record<string, unknown>).total || 0,
          ),
          product_per_page: Number(
            (rawProducts as Record<string, unknown>).per_page || 20,
          ),
          product_current_page: Number(
            (rawProducts as Record<string, unknown>).current_page || 1,
          ),
          product_last_page: Number(
            (rawProducts as Record<string, unknown>).last_page || 1,
          ),
        }
      : undefined);

  const displayedCategories =
    searchType === "category"
      ? query
        ? categoriesList.filter(
            (cat: { name: string; slug: string }) =>
              cat.name.toLowerCase().includes(query.toLowerCase()) ||
              cat.slug.toLowerCase().includes(query.toLowerCase()),
          )
        : categoriesList
      : categoriesResults.length > 0
        ? categoriesResults
        : categoriesList;

  const hasAnyResults =
    searchType === "category"
      ? displayedCategories.length > 0
      : influencersList.length > 0 ||
        displayedCategories.length > 0 ||
        productsList.length > 0;

  const handleSearchSubmit = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
    const params = new URLSearchParams();
    if (newQuery) params.set("q", newQuery);
    if (searchType && searchType !== "all") params.set("type", searchType);
    if (selectedCategory) params.set("category_id", selectedCategory);
    if (isFeaturedOnly) params.set("featured", "true");
    if (isTrendingOnly) params.set("trending", "true");
    if (sortOption && sortOption !== "relevance")
      params.set("sort", sortOption);
    router.push(`/search?${params.toString()}`);
  };

  const clearAllFilters = () => {
    setQuery("");
    setSearchType("product");
    setSelectedCategory("");
    setIsFeaturedOnly(false);
    setIsTrendingOnly(false);
    setMinPrice("");
    setMaxPrice("");
    setSortOption("relevance");
    setPage(1);
    router.push("/search");
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Search Header Banner */}
      <div className="border-b border-border bg-card/60 backdrop-blur-sm py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 text-center items-center">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl text-foreground">
              Search Products & Creators
            </h1>
            <p className="max-w-xl text-xs sm:text-sm text-muted-foreground">
              Explore products, creator storefronts, and categories across the
              platform
            </p>

            {/* YouTube-Style Search Input Component */}
            <div className="w-full max-w-xl mt-2">
              <YouTubeSearchInput
                initialQuery={query}
                onSearchSubmit={handleSearchSubmit}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content & Filters */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {/* Top Filter Controls Toolbar */}
        <div className="flex flex-col gap-4 border-b border-border pb-6 mb-8">
          {/* Type Tabs: Products, Creators, Categories */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {[
                { id: "product", label: "Products" },
                { id: "influencer", label: "Creators" },
                { id: "category", label: "Categories" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSearchType(tab.id as SearchParams["type"]);
                    setPage(1);
                  }}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    searchType === tab.id
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-semibold text-muted-foreground shrink-0 flex items-center gap-1">
                <LuFilter className="size-3.5" /> Sort:
              </span>
              <div className="w-full sm:w-48">
                <Select
                  value={sortOption}
                  onChange={(e) => {
                    setSortOption(
                      e.target.value as NonNullable<SearchParams["sort"]>,
                    );
                    setPage(1);
                  }}
                >
                  <option value="relevance">Relevance</option>
                  <option value="trending">Most Trending</option>
                  <option value="featured">Featured First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </Select>
              </div>
            </div>
          </div>

          {/* Secondary Filters Bar: Category, Price, Toggles */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {/* Category Dropdown */}
            <div className="w-full sm:w-48">
              <Select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Categories</option>
                {categoriesList.map((cat: { id: number; name: string }) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            {/* Price Inputs */}
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Min $"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-24 h-10 text-xs"
              />
              <span className="text-xs text-muted-foreground">-</span>
              <Input
                type="number"
                placeholder="Max $"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-24 h-10 text-xs"
              />
            </div>

            {/* Featured & Trending Toggles */}
            <button
              type="button"
              onClick={() => {
                setIsFeaturedOnly(!isFeaturedOnly);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                isFeaturedOnly
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40"
                  : "border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <LuStar
                className={`size-3.5 ${isFeaturedOnly ? "fill-amber-500 text-amber-500" : ""}`}
              />
              <span>Featured Only</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsTrendingOnly(!isTrendingOnly);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                isTrendingOnly
                  ? "bg-primary/15 text-primary border-primary/40"
                  : "border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              <LuFlame
                className={`size-3.5 ${isTrendingOnly ? "fill-primary text-primary" : ""}`}
              />
              <span>Trending Only</span>
            </button>

            {/* Clear Filters Button */}
            {(query ||
              selectedCategory ||
              isFeaturedOnly ||
              isTrendingOnly ||
              minPrice ||
              maxPrice ||
              searchType !== "all" ||
              sortOption !== "relevance") && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-destructive hover:underline ml-auto cursor-pointer"
              >
                <LuX className="size-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <CardGridSkeleton count={8} />
        ) : !hasAnyResults ? (
          <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 text-center rounded-2xl border border-dashed border-border p-8 bg-card">
            <LuSearch className="size-12 text-muted-foreground/30" />
            <h3 className="text-base font-bold text-foreground">
              No matching search results
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm">
              We couldn&apos;t find any matching products, creators, or
              categories. Try adjusting your search query or filters.
            </p>
            <button
              onClick={clearAllFilters}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            {/* 1. Categories Results Row (if type=category or type=all) */}
            {(searchType === "all" || searchType === "category") &&
              displayedCategories.length > 0 && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <div className="flex items-center gap-2">
                      <LuLayers className="size-4 text-primary" />
                      <h2 className="text-base font-bold text-foreground">
                        Categories ({displayedCategories.length})
                      </h2>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">
                      Click any category to view its products
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                    {displayedCategories.map(
                      (cat: {
                        id: number;
                        name: string;
                        slug: string;
                        icon?: string | null;
                      }) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(String(cat.id));
                            setSearchType("product");
                            setPage(1);
                            router.push(
                              `/search?category_id=${cat.id}&type=product`,
                            );
                          }}
                          className="group flex items-center gap-3.5 rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-all hover:border-primary/40 hover:bg-muted/40 hover:shadow-md text-left cursor-pointer"
                        >
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                            {cat.icon ? (
                              <img
                                src={cat.icon}
                                alt={cat.name}
                                className="size-5 object-contain"
                              />
                            ) : (
                              <LuTag className="size-5" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                              {cat.name}
                            </span>
                            <span className="block truncate text-[10px] font-semibold text-muted-foreground group-hover:text-primary transition-colors">
                              View Products &rarr;
                            </span>
                          </div>
                        </button>
                      ),
                    )}
                  </div>
                </div>
              )}

            {/* 2. Influencers / Creators Results (if type=all or type=influencer) */}
            {(searchType === "all" || searchType === "influencer") &&
              influencersList.length > 0 && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 border-b border-border pb-2">
                    <LuUser className="size-4 text-primary" />
                    <h2 className="text-base font-bold text-foreground">
                      Creators ({influencersList.length})
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {influencersList.map((influencer) => (
                      <Link
                        key={influencer.id}
                        href={`/${influencer.username}`}
                        className="group flex flex-col items-center rounded-2xl border border-border bg-card p-4 text-center shadow-xs transition-all hover:border-primary/40 hover:shadow-md hover:-translate-y-1"
                      >
                        <div className="relative size-16 mb-3 p-0.5 rounded-full bg-gradient-to-tr from-primary via-accent to-secondary shadow-xs">
                          <div className="size-full rounded-full bg-background p-0.5">
                            <div className="size-full rounded-full bg-muted overflow-hidden flex items-center justify-center text-sm font-bold text-foreground">
                              {influencer.avatar ? (
                                <img
                                  src={influencer.avatar}
                                  alt={influencer.name}
                                  className="size-full object-cover"
                                />
                              ) : (
                                influencer.name?.charAt(0)?.toUpperCase() || "I"
                              )}
                            </div>
                          </div>
                        </div>
                        <h3 className="w-full truncate text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                          {influencer.name}
                        </h3>
                        <p className="w-full truncate text-[11px] text-muted-foreground mt-0.5">
                          @{influencer.username}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

            {/* 3. Products Results (if type=all or type=product) */}
            {(searchType === "all" || searchType === "product") &&
              productsList.length > 0 && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <div className="flex items-center gap-2">
                      <LuShoppingCart className="size-4 text-primary" />
                      <h2 className="text-base font-bold text-foreground">
                        Products{" "}
                        {meta
                          ? `(${meta.product_total})`
                          : `(${productsList.length})`}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
                      const firstImage = product.images?.[0] || null;

                      return (
                        <div
                          key={product.id}
                          className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-primary/40"
                        >
                          {/* Top Image Preview */}
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                            <Link href={`/products/${product.id}`}>
                              {firstImage ? (
                                <img
                                  src={firstImage}
                                  alt={product.title}
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                  <LuShoppingCart className="size-8" />
                                </div>
                              )}
                            </Link>

                            {/* Top Badges */}
                            <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
                              {hasDiscount && (
                                <span className="rounded-full bg-destructive px-2 py-0.5 text-[9px] font-bold text-destructive-foreground shadow-xs">
                                  SALE
                                </span>
                              )}
                              {product.is_featured && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-bold text-white shadow-xs backdrop-blur-md">
                                  <LuStar className="size-2.5 fill-white" />{" "}
                                  Featured
                                </span>
                              )}
                              {product.is_trending && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-primary-foreground shadow-xs backdrop-blur-md">
                                  <LuFlame className="size-2.5 fill-primary-foreground" />{" "}
                                  Trending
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
                              <Link href={`/products/${product.id}`}>
                                <h3 className="font-bold text-foreground text-xs line-clamp-1 hover:text-primary transition-colors">
                                  {product.title}
                                </h3>
                              </Link>

                              {/* Short Description */}
                              {product.short_description && (
                                <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                  {product.short_description}
                                </p>
                              )}
                            </div>

                            {/* Footer: Price & Buy Action */}
                            <div className="border-t border-border/80 pt-3 flex items-center justify-between gap-2">
                              <div className="flex flex-col">
                                <span className="text-[10px] text-muted-foreground font-semibold">
                                  Price
                                </span>
                                <div className="flex items-baseline gap-1.5">
                                  <span className="font-extrabold text-foreground text-sm">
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
                                  href={getClickTrackingUrl(
                                    primaryAffiliate.id,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-95 shrink-0"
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

                  {/* Numbered Pagination */}
                  {meta && meta.product_last_page > 1 && (
                    <Pagination
                      currentPage={meta.product_current_page}
                      totalPages={meta.product_last_page}
                      totalItems={meta.product_total}
                      onPageChange={(newPage) => setPage(newPage)}
                    />
                  )}
                </div>
              )}
          </div>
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
          <CardGridSkeleton count={8} />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
