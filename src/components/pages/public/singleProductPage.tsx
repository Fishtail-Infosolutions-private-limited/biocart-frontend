"use client";

import { useQuery } from "@tanstack/react-query";
import { getProductDetails, getClickTrackingUrl } from "@/lib/api/public";
import { SingleProductResponse } from "@/lib/types";
import { useState } from "react";
import Image from "next/image";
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
import { shareOrCopyUrl, copyToClipboard, getImageUrl } from "@/lib/utils";

interface SingleProductPageProps {
  idOrSlug: string;
  initialId?: string;
  collectionSlug?: string;
}

export function SingleProductPage({
  idOrSlug,
  initialId,
  collectionSlug,
}: SingleProductPageProps) {
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id") || initialId;
  const queryCollection = searchParams.get("collection") || collectionSlug;

  const [referrerCollectionPath] = useState<string | null>(() => {
    if (typeof window === "undefined" || !document.referrer) return null;
    try {
      const refUrl = new URL(document.referrer);
      if (
        refUrl.origin === window.location.origin &&
        refUrl.pathname.startsWith("/collection/")
      ) {
        return refUrl.pathname;
      }
    } catch {
      /* ignore invalid referrer */
    }
    return null;
  });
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
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 cursor-pointer"
        >
          <LuArrowLeft className="size-4" />
          <span>Back to Storefront</span>
        </Link>
      </div>
    );
  }

  const product = data.data;
  const rawImages = Array.isArray(product.images) ? product.images : [];
  const validImages = rawImages
    .map((img) => getImageUrl(img))
    .filter((img): img is string => Boolean(img));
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
  const backUrl = queryCollection
    ? `/collection/${encodeURIComponent(queryCollection)}`
    : referrerCollectionPath || storefrontUrl;
  const primaryStoreName = primaryAffiliate?.store_name
    ? primaryAffiliate.store_name.toUpperCase()
    : "OFFICIAL WEBSITE";

  // Reusable Creator Review Component (only rendered if product has a review)
  const renderCreatorReview = () => {
    if (!product.review?.trim()) return null;

    const creatorAvatar = getImageUrl(product.influencer?.avatar);

    return (
      <div className="flex flex-col gap-2 rounded-xl bg-muted/30 dark:bg-muted/20 p-3.5 sm:p-4 border border-border/50">
        <div className="flex items-center gap-2.5">
          {creatorAvatar ? (
            <Image
              src={creatorAvatar}
              alt={product.influencer?.name || "Creator"}
              width={32}
              height={32}
              className="size-8 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs shrink-0">
              {product.influencer?.name?.charAt(0) || <LuUser className="size-3.5" />}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-foreground truncate block">
              {product.influencer?.name}
            </span>
            {product.influencer?.username && (
              <Link
                href={`/${product.influencer.username}`}
                className="text-[11px] font-medium text-primary hover:underline truncate block"
              >
                @{product.influencer.username}
              </Link>
            )}
          </div>
          <LuQuote className="size-4 text-primary/40 shrink-0" />
        </div>
        <div
          className="product-rich-text text-xs sm:text-sm text-foreground/85 dark:text-foreground/90 leading-relaxed italic"
          dangerouslySetInnerHTML={{ __html: product.review.trim() }}
        />
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-background text-foreground pb-20">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER BAR: Back Button, Brand / Category Name, Share Button
         ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border/40 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          {/* Back to Collection or Creator Storefront */}
          <Link
            href={backUrl}
            className="flex items-center gap-1.5 rounded-full bg-muted/80 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted active:scale-95 transition-all"
            aria-label="Back"
          >
            <LuChevronLeft className="size-4 text-muted-foreground" />
            <span className="hidden sm:inline">Back</span>
          </Link>

          {/* Product Name Header */}
          <h1 className="text-xs sm:text-sm font-semibold tracking-normal text-foreground truncate max-w-[200px] sm:max-w-[460px] text-center">
            {product.title}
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
            
            {/* Gallery Wrapper:
                - When multiple images: mobile uses side-by-side vertical thumbnails + main image; laptop uses main image + horizontal thumbnails below.
                - When single image: clean enlarged full-width container properly fitting the column without leftover thumbnail space. */}
            <div
              className={`w-full flex ${
                validImages.length > 1
                  ? "flex-row items-start justify-center gap-2.5 sm:gap-3 lg:flex-col lg:items-start"
                  : "flex-col items-center lg:items-start"
              }`}
            >
              {/* Main Product Image Box */}
              <div
                className={`relative aspect-square w-full ${
                  validImages.length > 1
                    ? "flex-1 min-w-0 max-w-[340px] lg:max-w-[440px]"
                    : "max-w-[460px]"
                } overflow-hidden rounded-2xl bg-muted/20 dark:bg-muted/10 p-3 sm:p-6 flex items-center justify-center`}
              >
                {currentImage ? (
                  <Image
                    src={currentImage}
                    alt={product.title}
                    fill
                    priority
                    quality={75}
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 50vw, 440px"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground/30">
                    <LuShoppingCart className="size-12" />
                  </div>
                )}
              </div>

              {/* Thumbnails: Rendered ONLY when multiple images exist */}
              {validImages.length > 1 && (
                <div className="flex flex-col lg:flex-row items-center justify-start gap-2 overflow-y-auto lg:overflow-x-auto max-h-[340px] lg:max-h-none lg:max-w-[440px] w-auto lg:w-full scrollbar-thin shrink-0 lg:mt-3">
                  {validImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative size-14 sm:size-16 shrink-0 overflow-hidden rounded-xl p-1 transition-all cursor-pointer bg-muted/20 dark:bg-muted/10 flex items-center justify-center border ${
                        selectedImageIndex === idx
                          ? "border-primary opacity-100 shadow-2xs"
                          : "border-border/70 dark:border-border/50 opacity-60 hover:opacity-100 hover:border-foreground/40"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.title} thumb ${idx + 1}`}
                        fill
                        sizes="64px"
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ─── CREATOR REVIEW TESTIMONIAL (Visible on Laptop Left Column only if review exists) ─── */}
            {Boolean(product.review?.trim()) && (
              <div className="hidden lg:block mt-6 w-full max-w-[420px]">
                <div className="flex items-center gap-1.5 text-foreground mb-2">
                  <LuQuote className="size-4 text-primary shrink-0" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-foreground">
                    Creator Review
                  </h3>
                </div>
                {renderCreatorReview()}
              </div>
            )}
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
                  {secondaryAffiliates.map((link) => {
                    const storeLogo = getImageUrl(link.store_logo);
                    return (
                      <a
                        key={link.id}
                        href={getClickTrackingUrl(link.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-2xs hover:border-primary hover:text-primary transition-colors"
                      >
                        {storeLogo && (
                          <Image
                            src={storeLogo}
                            alt={link.store_name}
                            width={16}
                            height={16}
                            className="size-4 object-contain"
                          />
                        )}
                        <span>{link.store_name}</span>
                        <LuExternalLink className="size-3 text-muted-foreground" />
                      </a>
                    );
                  })}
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

            {/* ─── ABOUT THIS PRODUCT SECTION ─── */}
            {product.full_description && (
              <div className="flex flex-col gap-2 pt-4 mt-2 border-t border-border/60">
                <div className="flex items-center gap-1.5 text-foreground">
                  <LuInfo className="size-4 text-primary shrink-0" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-foreground">
                    About This Product
                  </h3>
                </div>
                <div
                  className="product-rich-text leading-relaxed break-words text-justify"
                  dangerouslySetInnerHTML={{
                    __html: product.full_description,
                  }}
                />
              </div>
            )}

            {/* ─── CREATOR REVIEW TESTIMONIAL (Visible on Mobile at the end only if review exists) ─── */}
            {Boolean(product.review?.trim()) && (
              <div className="block lg:hidden pt-4 mt-2 border-t border-border/60">
                <div className="flex items-center gap-1.5 text-foreground mb-2.5">
                  <LuQuote className="size-4 text-primary shrink-0" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-foreground">
                    Creator Review
                  </h3>
                </div>
                {renderCreatorReview()}
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground animate-pulse pb-20">
      {/* 1. Top Header Bar Skeleton */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border/40 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="h-7 w-16 sm:w-20 rounded-full bg-muted/80" />
          <div className="h-5 w-36 sm:w-48 rounded-md bg-muted/80" />
          <div className="size-8 sm:size-9 rounded-full bg-muted/80" />
        </div>
      </header>

      {/* 2. Main Content 2-Column Skeleton matching SingleProductPage */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* ═════════════════════════════════════════════════════════
              LEFT COLUMN (5 Cols): Product Image Gallery + Creator Review (Desktop)
             ═════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start w-full">
            <div className="w-full flex flex-row items-start justify-center gap-2.5 sm:gap-3 lg:flex-col lg:items-start">
              {/* Main Product Image Box */}
              <div className="relative aspect-square w-full flex-1 min-w-0 max-w-[340px] lg:max-w-[440px] overflow-hidden rounded-2xl bg-muted/20 dark:bg-muted/10 p-3 sm:p-6 flex items-center justify-center border border-border/40">
                <div className="h-full w-full rounded-xl bg-muted/70" />
              </div>

              {/* Thumbnails (Vertical on mobile, horizontal on desktop) */}
              <div className="flex flex-col lg:flex-row items-center justify-start gap-2 max-h-[340px] lg:max-h-none lg:max-w-[440px] w-auto lg:w-full shrink-0 lg:mt-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="size-14 sm:size-16 shrink-0 rounded-xl bg-muted/20 dark:bg-muted/10 border border-border/50 p-1 flex items-center justify-center"
                  >
                    <div className="h-full w-full rounded-lg bg-muted/60" />
                  </div>
                ))}
              </div>
            </div>

            {/* Creator Review Card Skeleton on Left (Desktop only) */}
            <div className="hidden lg:block mt-6 w-full max-w-[420px]">
              <div className="flex items-center gap-1.5 mb-2">
                <div className="size-4 rounded bg-primary/20" />
                <div className="h-4 w-28 rounded bg-muted/80" />
              </div>
              <div className="flex flex-col gap-2 rounded-xl bg-muted/30 dark:bg-muted/20 p-3.5 sm:p-4 border border-border/50">
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-full bg-muted shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="h-3.5 w-24 rounded bg-muted/80" />
                    <div className="h-2.5 w-16 rounded bg-muted/60" />
                  </div>
                  <div className="size-4 rounded bg-muted/40 shrink-0" />
                </div>
                <div className="space-y-1.5 pt-1">
                  <div className="h-3 w-full rounded bg-muted/70" />
                  <div className="h-3 w-4/5 rounded bg-muted/70" />
                </div>
              </div>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════
              RIGHT COLUMN (7 Cols): Info, Pricing, Buy Button, Promo,
              About Product & Creator Review (Mobile)
             ═════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
            {/* Title */}
            <div className="h-8 sm:h-9 w-4/5 rounded-xl bg-muted/80" />

            {/* Short Description */}
            <div className="space-y-1.5 pt-0.5">
              <div className="h-3.5 w-full rounded bg-muted/70" />
              <div className="h-3.5 w-5/6 rounded bg-muted/70" />
            </div>

            {/* Price & Discount Row */}
            <div className="flex items-baseline gap-3 py-1">
              <div className="h-10 w-28 rounded-xl bg-muted/90" />
              <div className="h-6 w-20 rounded-full bg-muted/60" />
            </div>

            {/* Primary Buy Button */}
            <div className="h-12 sm:h-14 w-full rounded-xl bg-primary/20 border border-primary/30" />

            {/* Secondary Buy Stores */}
            <div className="flex flex-col gap-1.5 pt-1">
              <div className="h-3 w-24 rounded bg-muted/60" />
              <div className="flex flex-wrap gap-2">
                <div className="h-9 w-32 rounded-xl bg-muted/30 border border-border/60" />
                <div className="h-9 w-32 rounded-xl bg-muted/30 border border-border/60" />
              </div>
            </div>

            {/* Promo Code Box */}
            <div className="flex items-center justify-between gap-3 rounded-xl bg-primary/5 px-4 py-2.5 border border-primary/10">
              <div className="flex items-center gap-2 min-w-0">
                <div className="size-3.5 rounded bg-primary/30 shrink-0" />
                <div className="h-3.5 w-28 rounded bg-muted/70" />
              </div>
              <div className="h-6 w-14 rounded-lg bg-primary/15" />
            </div>

            {/* About This Product */}
            <div className="flex flex-col gap-2 pt-4 mt-2 border-t border-border/60">
              <div className="flex items-center gap-1.5">
                <div className="size-4 rounded bg-primary/30 shrink-0" />
                <div className="h-4 w-36 rounded bg-muted/80" />
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-3.5 w-full rounded bg-muted/70" />
                <div className="h-3.5 w-full rounded bg-muted/70" />
                <div className="h-3.5 w-4/5 rounded bg-muted/60" />
                <div className="h-3.5 w-2/3 rounded bg-muted/50" />
              </div>
            </div>

            {/* Mobile Review Skeleton (at the bottom on mobile) */}
            <div className="block lg:hidden pt-4 mt-2 border-t border-border/60">
              <div className="flex items-center gap-1.5 mb-2.5">
                <div className="size-4 rounded bg-primary/20 shrink-0" />
                <div className="h-4 w-28 rounded bg-muted/80" />
              </div>
              <div className="flex flex-col gap-2 rounded-xl bg-muted/30 dark:bg-muted/20 p-3.5 sm:p-4 border border-border/50">
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-full bg-muted shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="h-3.5 w-24 rounded bg-muted/80" />
                    <div className="h-2.5 w-16 rounded bg-muted/60" />
                  </div>
                  <div className="size-4 rounded bg-muted/40 shrink-0" />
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
