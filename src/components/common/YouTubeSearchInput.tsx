"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  getSearchResults,
  SearchResponseData,
  SearchInfluencerItem,
} from "@/lib/api/public/search";
import { Product } from "@/lib/types";
import { getProductUrl } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import {
  LuSearch,
  LuX,
  LuLoader,
  LuUser,
  LuTag,
  LuShoppingBag,
  LuLayers,
  LuCornerDownLeft,
} from "react-icons/lu";

interface YouTubeSearchInputProps {
  initialQuery?: string;
  onSearchSubmit?: (query: string) => void;
  className?: string;
}

export default function YouTubeSearchInput({
  initialQuery = "",
  onSearchSubmit,
  className = "",
}: YouTubeSearchInputProps) {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Debounce logic (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  // Sync initial query
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  // Click outside and ESC key listeners
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Fetch live search recommendations
  const { data, isLoading } = useQuery({
    queryKey: ["live-search", debouncedQuery],
    queryFn: () =>
      getSearchResults({
        q: debouncedQuery,
        type: "all",
        limit: 4,
      }),
    enabled: debouncedQuery.length > 0,
    staleTime: 30 * 1000,
  });

  const searchData: SearchResponseData | undefined = data?.data;
  const rawInfluencers = searchData?.influencers;
  const influencersList: SearchInfluencerItem[] = Array.isArray(rawInfluencers)
    ? rawInfluencers
    : rawInfluencers &&
        typeof rawInfluencers === "object" &&
        Array.isArray((rawInfluencers as { data?: SearchInfluencerItem[] }).data)
      ? (rawInfluencers as { data: SearchInfluencerItem[] }).data
      : [];

  const rawProducts = searchData?.products;
  const productsList: Product[] = Array.isArray(rawProducts)
    ? rawProducts
    : rawProducts &&
        typeof rawProducts === "object" &&
        Array.isArray((rawProducts as { data?: Product[] }).data)
      ? (rawProducts as { data: Product[] }).data
      : [];

  const hasResults =
    searchData &&
    ((searchData.categories && searchData.categories.length > 0) ||
      influencersList.length > 0 ||
      productsList.length > 0);

  const handleKeywordSearchSubmit = (searchKeyword: string) => {
    setIsOpen(false);
    const finalQuery = searchKeyword.trim();
    if (onSearchSubmit) {
      onSearchSubmit(finalQuery);
    } else {
      router.push(`/search?q=${encodeURIComponent(finalQuery)}`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleKeywordSearchSubmit(query);
  };

  return (
    <div ref={containerRef} className={`relative z-40 w-full ${className}`}>
      <form onSubmit={handleFormSubmit} className="relative w-full">
        <LuSearch className="absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground z-10" />
        <Input
          type="text"
          placeholder="Search products, creators, or categories..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (query.trim().length > 0) setIsOpen(true);
          }}
          className="h-11 pl-11 pr-10 rounded-2xl border-border bg-background shadow-xs text-xs font-medium focus-visible:ring-primary/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setDebouncedQuery("");
              setIsOpen(false);
            }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer z-10"
          >
            <LuX className="size-4" />
          </button>
        )}
      </form>

      {/* Non-intrusive Search Recommendations & Keyword Search Dropdown */}
      {isOpen && debouncedQuery.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 z-[999] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl backdrop-blur-md animate-fadeIn max-h-[380px] flex flex-col">
          {/* 1. Keyword Search Option (Always visible at the top) */}
          <div className="p-2 border-b border-border/70 bg-muted/40 shrink-0">
            <button
              type="button"
              onClick={() => handleKeywordSearchSubmit(query)}
              className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-2 truncate">
                <LuSearch className="size-4 shrink-0 text-primary" />
                <span className="truncate">
                  Search keyword:{" "}
                  <strong className="underline text-foreground">
                    &ldquo;{query}&rdquo;
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-semibold shrink-0">
                <span>Press Enter</span>
                <LuCornerDownLeft className="size-3" />
              </div>
            </button>
          </div>

          {/* 2. Recommendations List (Scrollable) */}
          <div className="overflow-y-auto divide-y divide-border/60 flex-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-6 gap-2 text-xs text-muted-foreground">
                <LuLoader className="size-4 animate-spin text-primary" />
                <span>Finding recommendations...</span>
              </div>
            ) : !hasResults ? (
              <div className="p-4 text-center text-xs text-muted-foreground">
                No specific recommendations found. Press Enter to search keyword
                &ldquo;{debouncedQuery}&rdquo;.
              </div>
            ) : (
              <>
                {/* Categories */}
                {searchData?.categories && searchData.categories.length > 0 && (
                  <div className="p-3">
                    <div className="flex items-center gap-1.5 px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <LuLayers className="size-3 text-primary" />
                      <span>Categories</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {searchData.categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/search?category_id=${cat.id}&type=product`}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-muted/30 px-3 py-1 text-xs font-semibold text-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-all"
                        >
                          {cat.icon ? (
                            <img
                              src={cat.icon}
                              alt={cat.name}
                              className="size-3.5 object-contain"
                            />
                          ) : (
                            <LuTag className="size-3 text-primary" />
                          )}
                          <span>{cat.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Creators */}
                {influencersList.length > 0 && (
                  <div className="p-3">
                    <div className="flex items-center gap-1.5 px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <LuUser className="size-3 text-primary" />
                      <span>Creators</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      {influencersList.map((influencer) => (
                          <Link
                            key={influencer.id}
                            href={`/${influencer.username}`}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-2.5 py-1.5 hover:bg-muted/60 transition-colors"
                          >
                            <div className="size-7 shrink-0 overflow-hidden rounded-full border border-border bg-muted flex items-center justify-center text-xs font-semibold text-foreground">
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
                            <div className="flex flex-col min-w-0">
                              <span className="truncate text-xs font-semibold text-foreground">
                                {influencer.name}
                              </span>
                              <span className="truncate text-[10px] text-muted-foreground">
                                @{influencer.username}
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Products */}
                {productsList.length > 0 && (
                  <div className="p-3">
                    <div className="flex items-center gap-1.5 px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <LuShoppingBag className="size-3 text-primary" />
                      <span>Products</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      {productsList.map((product) => {
                        const image = product.images?.[0] || null;
                        const price = parseFloat(product.price);
                        const discountPrice = product.discount_price
                          ? parseFloat(product.discount_price)
                          : null;
                        const hasDiscount =
                          discountPrice !== null && discountPrice < price;

                        return (
                          <Link
                            key={product.id}
                            href={getProductUrl(product)}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-2.5 py-1.5 hover:bg-muted/60 transition-colors"
                          >
                            <div className="size-8 shrink-0 overflow-hidden rounded-lg border border-border bg-muted flex items-center justify-center">
                              {image ? (
                                <img
                                  src={image}
                                  alt={product.title}
                                  className="size-full object-cover"
                                />
                              ) : (
                                <LuShoppingBag className="size-3.5 text-muted-foreground" />
                              )}
                            </div>
                            <div className="flex flex-1 flex-col min-w-0">
                              <span className="truncate text-xs font-semibold text-foreground">
                                {product.title}
                              </span>
                              {product.category?.name && (
                                <span className="truncate text-[10px] text-muted-foreground">
                                  {product.category.name}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-extrabold text-foreground shrink-0">
                              $
                              {hasDiscount
                                ? discountPrice!.toFixed(2)
                                : price.toFixed(2)}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
