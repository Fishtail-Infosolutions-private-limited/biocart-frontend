"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getHomepageData } from "@/lib/api/public/home";
import { getPublicCategories } from "@/lib/api/public";
import {
  HeroSection,
  BannerCarousel,
  CategoriesSection,
  TopInfluencers,
  TrendingProductsSection,
  HomeFeaturedProducts,
  StatsSection,
  CTASection,
} from "@/components/features/home";
import { LuLoader, LuRefreshCw } from "react-icons/lu";

export default function HomePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["homepage"],
    queryFn: getHomepageData,
    staleTime: 60 * 1000,
  });

  // Query Public Categories for Explore Categories Section
  const { data: categoriesData } = useQuery({
    queryKey: ["public-categories"],
    queryFn: getPublicCategories,
    staleTime: 60 * 1000,
  });

  const homeData = data?.data;
  const categories = categoriesData?.data || homeData?.categories || [];

  // Banners sorted by display_order (ascending)
  const sortedBanners = useMemo(() => {
    if (!homeData?.banners) return [];
    return [...homeData.banners].sort((a, b) => {
      const orderA = a.display_order ?? 0;
      const orderB = b.display_order ?? 0;
      return orderA - orderB;
    });
  }, [homeData?.banners]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 1. Hero Section (Static / Instant render) */}
      <HeroSection />

      {/* Loading Skeleton State */}
      {isLoading && (
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center py-16 gap-3">
          <LuLoader className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium">
            Loading homepage content…
          </p>
        </div>
      )}

      {/* Error State with Refresh Button */}
      {isError && (
        <div className="mx-auto max-w-md my-12 rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center shadow-md">
          <h2 className="text-base font-semibold text-destructive">
            Unable to load homepage data
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Please check your network connection or backend server status.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-95 cursor-pointer"
          >
            <LuRefreshCw className="size-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Main Content Sections */}
      {homeData && (
        <>
          {/* 2. Banner Carousel */}
          {sortedBanners.length > 0 && (
            <BannerCarousel banners={sortedBanners} />
          )}

          {/* 3. Explore Categories Section */}
          {categories.length > 0 && (
            <CategoriesSection categories={categories} />
          )}

          {/* 4. Top Influencers */}
          {homeData.top_influencers && homeData.top_influencers.length > 0 && (
            <TopInfluencers influencers={homeData.top_influencers} />
          )}

          {/* 5. Trending Products */}
          {homeData.trending_products &&
            homeData.trending_products.length > 0 && (
              <TrendingProductsSection products={homeData.trending_products} />
            )}

          {/* 6. Featured Products */}
          {homeData.featured_products &&
            homeData.featured_products.length > 0 && (
              <HomeFeaturedProducts products={homeData.featured_products} />
            )}

          {/* 7. Stats */}
          {homeData.stats && <StatsSection stats={homeData.stats} />}
        </>
      )}

      {/* 8. CTA Section */}
      <CTASection />
    </div>
  );
}
