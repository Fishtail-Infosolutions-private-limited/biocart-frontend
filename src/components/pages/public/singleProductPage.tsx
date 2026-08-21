"use client";

import { useQuery } from "@tanstack/react-query";
import { getProductDetails, getClickTrackingUrl } from "@/lib/api/public";
import { SingleProductResponse } from "@/lib/types";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  LuChevronLeft,
  LuShare2,
  LuShoppingCart,
  LuCheck,
  LuCopy,
  LuExternalLink,
  LuArrowLeft,
  LuTriangleAlert,
  LuTag,
  LuQuote,
  LuInfo,
  LuUser,
} from "react-icons/lu";

import { useSearchParams } from "next/navigation";
import { copyToClipboard, shareOrCopyUrl } from "@/lib/utils";

interface SingleProductPageProps {
  idOrSlug: string;
  initialId?: string;
}

export function SingleProductPage({ idOrSlug, initialId }: SingleProductPageProps) {
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id") || initialId;
  const lookupKey = queryId || idOrSlug;

  const { data, isLoading, isError, error } = useQuery<SingleProductResponse>({
    queryKey: ["product-details", lookupKey],
    queryFn: () => getProductDetails(lookupKey),
  });

  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [copiedCoupon, setCopiedCoupon] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (isError || !data?.data) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 mb-4">
          <LuTriangleAlert className="size-8 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Product Not Found</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error?.message ||
            "The product you are looking for does not exist or has been removed."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
        >
          <LuArrowLeft className="size-4" />
          <span>Back to Storefront</span>
        </Link>
      </div>
    );
  }

  const product = data.data;
  const rawImages = Array.isArray(product.images) ? product.images : [];
  const validImages = rawImages.filter((img): img is string => Boolean(img));
  const currentImage =
    validImages[selectedImageIndex] || validImages[0] || null;

  const price = parseFloat(product.price || "0");
  const discountPrice = product.discount_price
    ? parseFloat(product.discount_price)
    : null;

  const hasDiscount = discountPrice !== null && discountPrice < price;
  const discountPercent = hasDiscount
    ? Math.round(((price - discountPrice!) / price) * 100)
    : 0;

  const displayPrice = hasDiscount ? discountPrice! : price;

  const handleCopyCoupon = async () => {
    if (!product.coupon_code) return;
    const success = await copyToClipboard(product.coupon_code);
    if (success) {
      setCopiedCoupon(true);
      toast.success("Promo code copied!");
      setTimeout(() => setCopiedCoupon(false), 2200);
    } else {
      toast.error("Failed to copy promo code");
    }
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const result = await shareOrCopyUrl({
      title: product.title,
      text: product.short_description || product.title,
      url: window.location.href,
    });

    if (result === "copied") {
      setCopiedShare(true);
      toast.success("Product link copied to clipboard!");
      setTimeout(() => setCopiedShare(false), 2000);
    } else if (result === "shared") {
      // Native share completed
    } else {
      toast.error("Failed to copy link");
    }
  };

  const affiliateLinks = product.affiliate_links || [];
  const primaryAffiliate =
    affiliateLinks.find((link) => link.is_primary) || affiliateLinks[0];
  const secondaryAffiliates = affiliateLinks.filter(
    (link) => link.id !== primaryAffiliate?.id
  );

  const brandName =
    product.category?.name || product.influencer?.name || "PRODUCT";
  const storefrontUrl = product.influencer
    ? `/${product.influencer.username}`
    : "/";
  const primaryStoreName = primaryAffiliate?.store_name
    ? primaryAffiliate.store_name.toUpperCase()
    : "OFFICIAL WEBSITE";

  // Reusable Creator Review Card Component
  const renderCreatorReview = () => {
    if (product.review) {
      return (
        <div className="w-full rounded-2xl border border-primary/20 bg-primary/[0.03] dark:bg-primary/[0.07] p-4 sm:p-5 shadow-xs">
          {/* Creator Header */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {product.influencer?.avatar ? (
                <img
                  src={product.influencer.avatar}
                  alt={product.influencer.name}
                  className="size-9 rounded-full object-cover ring-2 ring-primary/20 shrink-0"
                />
              ) : (
                <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs ring-2 ring-primary/20 shrink-0">
                  {product.influencer?.name?.charAt(0) || <LuUser className="size-4" />}
                </div>
              )}
              <div className="min-w-0 flex flex-col">
                <span className="text-xs font-bold text-foreground truncate">
                  {product.influencer?.name || "Creator Review"}
                </span>
                {product.influencer?.username && (
                  <Link
                    href={`/${product.influencer.username}`}
                    className="text-[11px] font-medium text-primary hover:underline truncate"
                  >
                    @{product.influencer.username}
                  </Link>
                )}
              </div>
            </div>
            <LuQuote className="size-5 text-primary/40 shrink-0" />
          </div>

          {/* Review Text */}
          <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed italic">
            "{product.review}"
          </p>
        </div>
      );
    }

    if (product.influencer) {
      return (
        <div className="w-full rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center gap-3">
            {product.influencer.avatar ? (
              <img
                src={product.influencer.avatar}
                alt={product.influencer.name}
                className="size-10 rounded-full object-cover ring-2 ring-border shrink-0"
              />
            ) : (
              <div className="flex size-10 items-center justify-center rounded-full bg-muted text-foreground font-bold text-xs shrink-0">
                {product.influencer.name?.charAt(0) || <LuUser className="size-4" />}
              </div>
            )}
            <div className="min-w-0 flex flex-col flex-1">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                Curated By
              </span>
              <span className="text-xs font-bold text-foreground truncate">
                {product.influencer.name}
              </span>
              <Link
                href={`/${product.influencer.username}`}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                @{product.influencer.username}
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <main className="min-h-screen bg-background text-foreground pb-20">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER BAR: Back Button, Brand / Category Name, Share Button
         ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border/40 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          {/* Back to Creator Storefront */}
          <Link
            href={storefrontUrl}
            className="flex items-center gap-1.5 rounded-full bg-muted/80 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted active:scale-95 transition-all"
            aria-label="Back"
          >
            <LuChevronLeft className="size-4 text-muted-foreground" />
            <span className="hidden sm:inline">Back</span>
          </Link>

          {/* Brand Name Header */}
          <h1 className="text-sm sm:text-base font-bold tracking-widest text-foreground uppercase truncate max-w-[240px] sm:max-w-[400px] text-center">
            {brandName}
          </h1>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex size-8 sm:size-9 items-center justify-center rounded-full bg-muted/80 text-foreground hover:bg-muted active:scale-95 transition-all cursor-pointer"
            aria-label="Share"
            title="Share Product"
          >
            {copiedShare ? (
              <LuCheck className="size-4 sm:size-4.5 text-green-600" />
            ) : (
              <LuShare2 className="size-4 sm:size-4.5" />
            )}
          </button>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN 2-COLUMN LAYOUT
          - Laptop:
            • Left: Main image + Horizontal thumbnails below + Creator Review
            • Right: Title, Pricing, CTAs, Promo Code + About This Product
          - Mobile:
            • Top: Vertical thumbnails strip + Main image
            • Middle: Title, Pricing, CTAs, Promo Code + About This Product
            • Bottom / Last: Creator Review
         ───────────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* ═════════════════════════════════════════════════════════
              LEFT COLUMN (5 Cols): Product Image Gallery + Creator Review (Desktop)
             ═════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start w-full">
            
            {/* Gallery Wrapper: Mobile: Main image on left, vertical thumbnails on right top; Laptop: Main image on top, horizontal thumbnails below */}
            <div className="flex flex-row items-start justify-center gap-2 sm:gap-3 w-full lg:flex-col lg:items-start">
              {/* Main Product Image Box (Border-free seamless canvas on mobile, card box on laptop) */}
              <div className="relative aspect-square flex-1 min-w-0 max-w-[340px] overflow-hidden border-0 bg-transparent shadow-none p-1 sm:p-2 lg:border lg:border-border/80 lg:bg-card lg:p-5 lg:shadow-xs lg:rounded-2xl flex items-center justify-center">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={product.title}
                    className="max-h-full max-w-full object-contain filter drop-shadow-md transition-transform duration-300 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground/30">
                    <LuShoppingCart className="size-12" />
                  </div>
                )}
              </div>

              {/* Thumbnails: Vertical column on Right Top on mobile (< lg), Horizontal row below on laptop (lg:flex-row lg:mt-3) */}
              {validImages.length > 1 && (
                <div className="flex flex-col lg:flex-row items-center justify-start gap-1.5 sm:gap-2 overflow-y-auto lg:overflow-x-auto max-h-[340px] lg:max-h-none lg:max-w-[340px] w-auto lg:w-full scrollbar-thin shrink-0 lg:mt-3">
                  {validImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative size-14 sm:size-16 lg:size-14 shrink-0 overflow-hidden rounded-md sm:rounded-lg lg:rounded-xl p-0.5 sm:p-1 transition-all cursor-pointer bg-transparent lg:bg-card flex items-center justify-center ${
                        selectedImageIndex === idx
                          ? "border-2 border-foreground lg:border-primary lg:ring-2 lg:ring-primary/20 shadow-xs"
                          : "border border-border/40 lg:border-border/60 opacity-60 hover:opacity-100 hover:border-foreground/50 lg:hover:border-border"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.title} thumb ${idx + 1}`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ─── CREATOR REVIEW TESTIMONIAL CARD (Visible on Laptop Left Column) ─── */}
            <div className="hidden lg:block mt-6 w-full max-w-[340px]">
              {renderCreatorReview()}
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════
              RIGHT COLUMN (7 Cols): Product Info, Pricing, Buttons,
              Promo Code, About This Product & Creator Review (Mobile)
             ═════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
            {/* Product Title */}
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-tight">
              {product.title}
            </h2>

            {/* Short Description */}
            {product.short_description && (
              <p className="text-xs sm:text-sm text-foreground/80 dark:text-foreground/85 leading-relaxed">
                {product.short_description}
              </p>
            )}

            {/* Price & Discount Row */}
            <div className="flex items-baseline gap-3 py-1">
              <span className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                ${displayPrice.toFixed(2)}
              </span>

              {hasDiscount && (
                <div className="flex items-center gap-2">
                  <span className="text-base sm:text-lg font-semibold text-muted-foreground line-through">
                    ${price.toFixed(2)}
                  </span>
                  <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-extrabold text-white uppercase tracking-wider">
                    {discountPercent}% OFF
                  </span>
                </div>
              )}
            </div>

            {/* ─── PRIMARY BUY BUTTON ─── */}
            {primaryAffiliate ? (
              <a
                href={getClickTrackingUrl(primaryAffiliate.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-xl bg-gradient-to-br from-[#2563eb] via-[#1d4ed8] to-[#1e40af] hover:from-[#1d4ed8] hover:to-[#172554] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-3.5 sm:py-4 text-center shadow-lg shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>SHOP NOW AT {primaryStoreName}</span>
                <LuExternalLink className="size-4" />
              </a>
            ) : (
              <button
                disabled
                className="w-full rounded-xl bg-gradient-to-br from-blue-600/60 to-blue-800/60 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-4 text-center opacity-70 cursor-not-allowed"
              >
                SHOP NOW AT OFFICIAL WEBSITE
              </button>
            )}

            {/* ─── SECONDARY BUY LINKS (If multiple stores exist) ─── */}
            {secondaryAffiliates.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Also available on:
                </span>
                <div className="flex flex-wrap gap-2">
                  {secondaryAffiliates.map((link) => (
                    <a
                      key={link.id}
                      href={getClickTrackingUrl(link.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-2xs hover:border-primary hover:text-primary transition-colors"
                    >
                      {link.store_logo && (
                        <img
                          src={link.store_logo}
                          alt={link.store_name}
                          className="size-4 object-contain"
                        />
                      )}
                      <span>{link.store_name}</span>
                      <LuExternalLink className="size-3 text-muted-foreground" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* ─── PROMO CODE BOX (If available) ─── */}
            {product.coupon_code && (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-primary/5 px-4 py-2.5 border border-primary/10">
                <div className="flex items-center gap-2 min-w-0">
                  <LuTag className="size-3.5 text-primary shrink-0" />
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Promo Code:
                    </span>
                    <span className="font-mono text-xs font-bold text-primary truncate">
                      {product.coupon_code}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleCopyCoupon}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary hover:text-primary-foreground active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  {copiedCoupon ? (
                    <>
                      <LuCheck className="size-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <LuCopy className="size-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* ─── ABOUT THIS PRODUCT / FULL SPECIFICATIONS SECTION ─── */}
            {product.full_description && (
              <div className="flex flex-col gap-2.5 pt-4 mt-2 border-t border-border/60">
                <div className="flex items-center gap-1.5 text-foreground">
                  <LuInfo className="size-4 text-primary shrink-0" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-foreground">
                    About This Product
                  </h3>
                </div>
                <div className="text-xs sm:text-sm text-foreground/85 dark:text-foreground/90 leading-relaxed whitespace-pre-line bg-muted/30 dark:bg-muted/20 rounded-xl border border-border/70 p-4 shadow-2xs">
                  {product.full_description}
                </div>
              </div>
            )}

            {/* ─── CREATOR REVIEW TESTIMONIAL CARD (Visible on Mobile at the very end after description) ─── */}
            <div className="block lg:hidden pt-4 mt-2 border-t border-border/60">
              <div className="flex items-center gap-1.5 text-foreground mb-2.5">
                <LuQuote className="size-4 text-primary shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-foreground">
                  Creator Review
                </h3>
              </div>
              {renderCreatorReview()}
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground animate-pulse pb-20">
      {/* Top Header Bar Skeleton */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border/40 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="h-7 w-16 rounded-full bg-muted" />
          <div className="h-5 w-32 rounded-lg bg-muted" />
          <div className="size-8 rounded-full bg-muted" />
        </div>
      </header>

      {/* Main Content Skeleton */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Gallery + Review (Laptop) Skeleton */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start w-full">
            <div className="flex flex-row items-start justify-center gap-2 sm:gap-3 w-full lg:flex-col lg:items-start">
              {/* Main Image Box (Flex-1 on mobile, max-w-[340px] on laptop) */}
              <div className="aspect-square flex-1 min-w-0 max-w-[340px] rounded-xl lg:rounded-2xl bg-muted/60" />

              {/* Vertical Thumbnails Skeleton on Mobile (Right Top), Horizontal on Desktop (Below) */}
              <div className="flex flex-col lg:flex-row items-center justify-start gap-1.5 sm:gap-2 max-h-[340px] lg:max-h-none lg:max-w-[340px] w-auto lg:w-full shrink-0 lg:mt-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="size-14 sm:size-16 lg:size-14 shrink-0 rounded-md sm:rounded-lg lg:rounded-xl bg-muted/60"
                  />
                ))}
              </div>
            </div>

            {/* Creator Review Card Skeleton on Left (Desktop only) */}
            <div className="hidden lg:block mt-6 w-full max-w-[340px] rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-full bg-muted" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3.5 w-24 rounded bg-muted" />
                  <div className="h-2.5 w-16 rounded bg-muted" />
                </div>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="h-3 w-full rounded bg-muted/70" />
                <div className="h-3 w-4/5 rounded bg-muted/70" />
              </div>
            </div>
          </div>

          {/* Right Column: Info, Buy Buttons, About This Product & Review (Mobile) Skeleton */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
            {/* Title */}
            <div className="space-y-2">
              <div className="h-7 sm:h-8 w-4/5 rounded-lg bg-muted" />
              <div className="h-7 sm:h-8 w-2/3 rounded-lg bg-muted" />
            </div>

            {/* Short Description */}
            <div className="space-y-1.5 pt-1">
              <div className="h-3.5 w-full rounded bg-muted/70" />
              <div className="h-3.5 w-5/6 rounded bg-muted/70" />
            </div>

            {/* Price Row */}
            <div className="flex items-center gap-3 py-1">
              <div className="h-9 w-28 rounded-lg bg-muted" />
              <div className="h-5 w-16 rounded-full bg-muted/80" />
            </div>

            {/* Primary Buy Button */}
            <div className="h-12 sm:h-14 w-full rounded-xl bg-muted" />

            {/* Promo Code Skeleton */}
            <div className="h-10 w-full rounded-xl bg-muted/60" />

            {/* About This Product Skeleton on Right */}
            <div className="space-y-2.5 pt-4 mt-2 border-t border-border/60">
              <div className="h-4 w-36 rounded bg-muted/80" />
              <div className="rounded-xl bg-muted/30 p-4 space-y-2">
                <div className="h-3.5 w-full rounded bg-muted/60" />
                <div className="h-3.5 w-5/6 rounded bg-muted/60" />
                <div className="h-3.5 w-4/5 rounded bg-muted/60" />
                <div className="h-3.5 w-2/3 rounded bg-muted/60" />
              </div>
            </div>

            {/* Mobile Review Skeleton (at the bottom) */}
            <div className="block lg:hidden pt-4 mt-2 border-t border-border/60 space-y-3">
              <div className="h-4 w-28 rounded bg-muted/80" />
              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full bg-muted" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-24 rounded bg-muted" />
                    <div className="h-2.5 w-16 rounded bg-muted" />
                  </div>
                </div>
                <div className="space-y-1.5 pt-1">
                  <div className="h-3 w-full rounded bg-muted/70" />
                  <div className="h-3 w-4/5 rounded bg-muted/70" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SingleProductPage;
