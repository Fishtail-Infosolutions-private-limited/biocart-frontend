"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { influencerHome } from "@/lib/api/public";
import { StorefrontResponse, Product } from "@/lib/types";
import {
  InfluencerHero,
  ProductGrid,
  StorefrontSkeleton,
} from "@/components/features/public";
import { Pagination } from "@/components/ui/pagination";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { LuUserX, LuArrowLeft, LuPackage } from "react-icons/lu";
import { FaFacebookF, FaTwitter, FaYoutube } from "react-icons/fa";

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

  const { data, isLoading, isError, error } = useQuery<StorefrontResponse>({
    queryKey: ["influencer-home", username, page],
    queryFn: () => influencerHome({ username, page }),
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
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95"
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

  // Determine items & pagination per active tab
  let activeProducts: Product[] = [];
  let showPagination = false;

  if (activeTab === "all") {
    activeProducts = productsList;
    showPagination = Boolean(meta && meta.last_page > 1);
  } else if (activeTab === "trending") {
    activeProducts = trending_products;
    showPagination = false;
  } else if (activeTab === "featured") {
    activeProducts = featured_products;
    showPagination = false;
  }

  return (
    <main className="min-h-screen bg-background">
      {/* 1. Mobile-First Influencer Hero Header */}
      <InfluencerHero influencer={influencer} />

      {/* 2. Clean Navigation Tab Pills */}
      <div id="storefront-tabs-section" className="border-b border-border bg-background py-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {/* All Tab */}
            <button
              onClick={() => handleTabChange("all")}
              className={`rounded-full px-5 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "all"
                  ? "border border-foreground bg-foreground text-background shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All
            </button>

            {/* Trending Tab */}
            <button
              onClick={() => handleTabChange("trending")}
              className={`rounded-full px-5 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "trending"
                  ? "border border-foreground bg-foreground text-background shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Trending
            </button>

            {/* Featured Tab */}
            <button
              onClick={() => handleTabChange("featured")}
              className={`rounded-full px-5 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "featured"
                  ? "border border-foreground bg-foreground text-background shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Featured
            </button>
          </nav>
        </div>
      </div>

      {/* 3. Product Catalog Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeProducts.length > 0 ? (
          <>
            <ProductGrid products={activeProducts} hideHeader />

            {/* Pagination Controls - ONLY for All Products tab */}
            {activeTab === "all" && showPagination && meta && (
              <div className="mt-8">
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
          <div className="flex min-h-[35vh] flex-col items-center justify-center px-4 text-center">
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
                ? "No product items are currently available."
                : activeTab === "trending"
                ? "This creator hasn't marked any items as trending yet."
                : "This creator hasn't featured any items yet."}
            </p>
          </div>
        )}
      </section>

      {/* 4. Storefront Blue Theme Footer */}
      <footer className="bg-blue-600 text-white py-10 px-4 text-center mt-12 flex flex-col items-center gap-4">
        {/* Social Icons */}
        <div className="flex items-center justify-center gap-6 text-white">
          <a href="#" className="hover:opacity-80 transition-opacity" aria-label="Facebook">
            <FaFacebookF className="size-5" />
          </a>
          <a href="#" className="hover:opacity-80 transition-opacity" aria-label="Twitter">
            <FaTwitter className="size-5" />
          </a>
          <a href="#" className="hover:opacity-80 transition-opacity" aria-label="YouTube">
            <FaYoutube className="size-5" />
          </a>
        </div>

        {/* Copyright */}
        <p className="text-xs font-semibold text-white/90">
          @{new Date().getFullYear()} Where Works etc
        </p>

        {/* Footer Navigation Links */}
        <div className="flex items-center justify-center gap-6 text-xs font-semibold text-white/90">
          <Link href="#" className="hover:underline">
            Privacy & terms
          </Link>
          <Link href="#" className="hover:underline">
            Samples
          </Link>
        </div>
      </footer>
    </main>
  );
}
