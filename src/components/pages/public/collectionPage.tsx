"use client";

import { useState, useEffect, useMemo } from "react";
import { useTheme } from "next-themes";
import { PublicCollectionItem } from "@/lib/api/public/influencerHome";
import { Influencer, Product } from "@/lib/types";
import { InfluencerHero, ProductGrid } from "@/components/features/public";
import { LuPackage, LuSearch, LuSun, LuMoon, LuX } from "react-icons/lu";
import {
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

type TabType = "all" | "trending" | "featured";

export default function CollectionPage({
  collection,
}: {
  collection: PublicCollectionItem;
}) {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 200);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Map Collection onto Influencer shape so InfluencerHero renders identically
  const heroInfluencer: Influencer = {
    id: collection.influencer?.id || collection.id,
    name: collection.name,
    email: "",
    username: collection.influencer?.username || collection.slug,
    avatar: collection.avatar || collection.influencer?.avatar || null,
    role: "influencer",
    profile: {
      bio:
        collection.description ||
        collection.influencer?.profile?.bio ||
        "Curated products handpicked for you.",
      category: collection.influencer?.profile?.category || null,
      contact_email: collection.influencer?.profile?.contact_email || null,
      social_links: collection.influencer?.profile?.social_links || null,
      cover_image:
        collection.cover_image ||
        collection.influencer?.profile?.cover_image ||
        null,
    },
    email_verified_at: null,
    created_at: collection.created_at || "",
  };

  const allProducts: Product[] = collection.products || [];
  const isSearching = debouncedQuery.length > 0;

  const activeProducts = useMemo(() => {
    let list = allProducts;

    if (isSearching) {
      const q = debouncedQuery.toLowerCase();
      return list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.short_description?.toLowerCase().includes(q) ||
          p.category?.name?.toLowerCase().includes(q)
      );
    }

    if (activeTab === "trending") {
      list = list.filter((p) => p.is_trending);
    } else if (activeTab === "featured") {
      list = list.filter((p) => p.is_featured);
    }

    return list;
  }, [allProducts, activeTab, isSearching, debouncedQuery]);

  const socialLinks = heroInfluencer.profile?.social_links || {};
  const hasSocials = Object.values(socialLinks).some((v) => Boolean(v));

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* 1. Hero / Profile Section */}
      <InfluencerHero influencer={heroInfluencer} />

      {/* 2. Mobile Search & Theme Bar */}
      <div className="sm:hidden px-4 pt-3 pb-2 bg-background border-b border-border/30">
        <div className="flex items-center gap-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              (document.activeElement as HTMLElement)?.blur();
            }}
            className="relative flex-1 flex items-center"
          >
            <LuSearch className="absolute left-3.5 size-4 text-muted-foreground pointer-events-none" />
            <input
              type="search"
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

      {/* 3. Navigation Tab Pills & Laptop Search Bar (No Collection Tab) */}
      <div
        id="storefront-tabs-section"
        className="bg-background pt-3 pb-2 border-b border-border/40 sticky top-0 sm:static z-20 sm:z-auto"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
              <button
                onClick={() => setActiveTab("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "all" && !isSearching
                    ? "border border-foreground bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                All
              </button>

              <button
                onClick={() => setActiveTab("trending")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "trending" && !isSearching
                    ? "border border-foreground bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                Trending
              </button>

              <button
                onClick={() => setActiveTab("featured")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === "featured" && !isSearching
                    ? "border border-foreground bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                Featured
              </button>

              {isSearching && (
                <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary border border-primary/20 shrink-0">
                  <LuSearch className="size-3" />
                  <span className="truncate max-w-[140px]">
                    &ldquo;{debouncedQuery}&rdquo;
                  </span>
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
        {activeProducts.length > 0 ? (
          <ProductGrid
            products={activeProducts}
            collectionSlug={collection.slug}
            hideHeader
          />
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
                  ? "No product items are currently available in this collection."
                  : activeTab === "trending"
                    ? "No items in this collection are marked as trending yet."
                    : "No items in this collection are marked as featured yet."}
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

      {/* Mobile Social Footer */}
      {hasSocials && (
        <footer className="sm:hidden border-t border-border/40 bg-muted/10 px-4 py-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Follow {heroInfluencer.name}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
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
