"use client";

import { useQuery } from "@tanstack/react-query";
import { getProductDetails, getClickTrackingUrl } from "@/lib/api/public";
import { SingleProductResponse } from "@/lib/types";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  LuChevronLeft,
  LuChevronDown,
  LuShare2,
  LuShoppingCart,
  LuCheck,
  LuCopy,
  LuExternalLink,
  LuArrowLeft,
  LuTriangleAlert,
  LuBadgeCheck,
} from "react-icons/lu";

interface SingleProductPageProps {
  idOrSlug: string;
}

export function SingleProductPage({ idOrSlug }: SingleProductPageProps) {
  const { data, isLoading, isError, error } = useQuery<SingleProductResponse>({
    queryKey: ["product-details", idOrSlug],
    queryFn: () => getProductDetails(idOrSlug),
  });

  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [copiedCoupon, setCopiedCoupon] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [isReadMoreOpen, setIsReadMoreOpen] = useState<boolean>(false);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (isError || !data?.data) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 mb-4">
          <LuTriangleAlert className="size-8 text-destructive" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Product Not Found</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error?.message || "The product you are looking for does not exist or has been removed."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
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
  const currentImage = validImages[selectedImageIndex] || validImages[0] || null;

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
    try {
      await navigator.clipboard.writeText(product.coupon_code);
      setCopiedCoupon(true);
      toast.success("Promo code copied!");
      setTimeout(() => setCopiedCoupon(false), 2200);
    } catch {
      /* ignore */
    }
  };

  const handleShare = async () => {
    try {
      if (typeof window !== "undefined") {
        if (navigator.share) {
          await navigator.share({
            title: product.title,
            text: product.short_description || product.title,
            url: window.location.href,
          });
        } else {
          await navigator.clipboard.writeText(window.location.href);
          setCopiedShare(true);
          toast.success("Product link copied to clipboard!");
          setTimeout(() => setCopiedShare(false), 2000);
        }
      }
    } catch {
      /* ignore */
    }
  };

  const affiliateLinks = product.affiliate_links || [];
  const primaryAffiliate = affiliateLinks.find((link) => link.is_primary) || affiliateLinks[0];
  const secondaryAffiliates = affiliateLinks.filter(
    (link) => link.id !== primaryAffiliate?.id
  );

  const brandName = product.category?.name || product.influencer?.name || "PRODUCT";
  const storefrontUrl = product.influencer ? `/${product.influencer.username}` : "/";
  const primaryStoreName = primaryAffiliate?.store_name
    ? primaryAffiliate.store_name.toUpperCase()
    : "OFFICIAL WEBSITE";

  return (
    <main className="min-h-screen bg-background text-foreground pb-20">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER BAR: Back Button, Brand Name in Center, Share Button
         ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border/40 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          {/* Back Button */}
          <Link
            href={storefrontUrl}
            className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground hover:bg-muted/80 active:scale-95 transition-all"
            aria-label="Back"
          >
            <LuChevronLeft className="size-5" />
          </Link>

          {/* Brand Name Header (e.g. SONY) */}
          <h1 className="text-lg sm:text-2xl font-black tracking-widest text-foreground uppercase truncate max-w-[240px] text-center">
            {brandName}
          </h1>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex size-9 items-center justify-center rounded-full text-foreground hover:bg-muted active:scale-95 transition-all cursor-pointer"
            aria-label="Share"
            title="Share Product"
          >
            {copiedShare ? (
              <LuCheck className="size-5 text-green-600" />
            ) : (
              <LuShare2 className="size-5" />
            )}
          </button>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN CONTENT (Responsive Mobile matching Image 2 & Rich Desktop)
         ───────────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* ─── LEFT COLUMN: IMAGE GALLERY (Big Left Preview + Vertical Thumbnails on Right) ─── */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="grid grid-cols-12 gap-3 sm:gap-4 items-start">
              {/* Main Image Container (~78% on mobile, responsive on desktop) */}
              <div className="col-span-9 relative aspect-square w-full overflow-hidden rounded-2xl border border-border/60 bg-card flex items-center justify-center p-4 sm:p-8 shadow-xs">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={product.title}
                    className="max-h-full max-w-full object-contain filter drop-shadow-xl transition-all duration-300 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground/30">
                    <LuShoppingCart className="size-20" />
                  </div>
                )}
              </div>

              {/* Right Vertical Thumbnails Stack (~22% on mobile) with scroll overflow */}
              <div className="col-span-3 flex flex-col gap-2 max-h-[360px] sm:max-h-[440px] overflow-y-auto pr-1 scrollbar-thin">
                {validImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative aspect-square w-full overflow-hidden rounded-xl border p-1 transition-all cursor-pointer bg-card flex items-center justify-center ${
                      selectedImageIndex === idx
                        ? "border-foreground shadow-xs ring-2 ring-foreground"
                        : "border-border/70 opacity-70 hover:opacity-100 hover:border-border"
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
            </div>
          </div>

          {/* ─── RIGHT COLUMN: PRODUCT INFO & PURCHASE CONTROLS ─── */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5">
            {/* Product Title */}
            <h2 className="text-2xl sm:text-3xl lg:text-3xl font-black tracking-tight text-foreground leading-tight">
              {product.title}
            </h2>

            {/* Short Description */}
            {product.short_description && (
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {product.short_description}
              </p>
            )}

            {/* Price & Discount Badge Row (Exact to Image 2) */}
            <div className="flex items-center gap-3 py-1">
              <span className="text-3xl sm:text-4xl font-black text-foreground">
                ${displayPrice.toFixed(2)}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-base sm:text-lg font-bold text-red-500 line-through">
                    ${price.toFixed(2)}
                  </span>
                  <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-extrabold text-white uppercase tracking-wider">
                    {discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            {/* ─── PRIMARY BUY BUTTON (Big Blue Button matching Image 2) ─── */}
            {primaryAffiliate ? (
              <a
                href={getClickTrackingUrl(primaryAffiliate.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-xl bg-[#1a66ff] hover:bg-[#1555d4] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-4 text-center shadow-md active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>SHOP NOW AT {primaryStoreName}</span>
                <LuExternalLink className="size-4" />
              </a>
            ) : (
              <button
                disabled
                className="w-full rounded-xl bg-[#1a66ff]/60 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-4 text-center opacity-70 cursor-not-allowed"
              >
                SHOP NOW AT OFFICIAL WEBSITE
              </button>
            )}

            {/* ─── SECONDARY BUY LINKS (Smaller pills on next line if multiple) ─── */}
            {secondaryAffiliates.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Also available on:
                </span>
                <div className="flex flex-wrap gap-2">
                  {secondaryAffiliates.map((link) => (
                    <a
                      key={link.id}
                      href={getClickTrackingUrl(link.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground shadow-2xs hover:border-blue-600 hover:text-blue-600 transition-colors"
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

            {/* ─── READ MORE ⌵ TOGGLE (Matching Image 2) ─── */}
            <div className="flex flex-col items-center justify-center pt-2">
              <button
                onClick={() => setIsReadMoreOpen(!isReadMoreOpen)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              >
                <span>{isReadMoreOpen ? "Show Less" : "Read More"}</span>
                <LuChevronDown
                  className={`size-4 transition-transform duration-300 ${
                    isReadMoreOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {/* ─── EXPANDABLE SECTION (Promo Code, Review, Long Description) ─── */}
            {isReadMoreOpen && (
              <div className="flex flex-col gap-4 border-t border-border pt-4 transition-all animate-fadeIn">
                {/* Exclusive Promo Code Box */}
                {product.coupon_code && (
                  <div className="rounded-2xl border border-dashed border-primary/40 bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          Exclusive Promo Code
                        </span>
                        <p className="font-mono text-base font-bold tracking-widest text-primary">
                          {product.coupon_code}
                        </p>
                      </div>
                      <button
                        onClick={handleCopyCoupon}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-2xs hover:bg-primary/90 active:scale-95 transition-all cursor-pointer"
                      >
                        {copiedCoupon ? (
                          <>
                            <LuCheck className="size-3.5" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <LuCopy className="size-3.5" />
                            <span>Copy Code</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Honest Influencer Review */}
                {product.review && (
                  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                      <LuBadgeCheck className="size-4" />
                      <span>Creator's Honest Review</span>
                    </div>
                    <p className="text-xs sm:text-sm italic text-foreground leading-relaxed">
                      "{product.review}"
                    </p>
                  </div>
                )}

                {/* Full Details & Long Description */}
                {product.full_description && (
                  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 flex flex-col gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Full Details & Specifications
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {product.full_description}
                    </p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground animate-pulse pb-20">
      {/* Top Header Bar Skeleton */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border/40 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="size-9 rounded-full bg-muted" />
          <div className="h-6 w-32 rounded-lg bg-muted" />
          <div className="size-9 rounded-full bg-muted" />
        </div>
      </header>

      {/* Main Content Skeleton */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Image Gallery Skeleton (Main Image + Vertical Thumbnails) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="grid grid-cols-12 gap-3 sm:gap-4 items-start">
              {/* Main Image Box */}
              <div className="col-span-9 aspect-square w-full rounded-2xl bg-muted/70 border border-border/40" />

              {/* Right Vertical Thumbnails Stack */}
              <div className="col-span-3 flex flex-col gap-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="aspect-square w-full rounded-xl bg-muted/60 border border-border/40"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Info & Purchase Controls Skeleton */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5">
            {/* Title */}
            <div className="space-y-2">
              <div className="h-8 sm:h-9 w-4/5 rounded-lg bg-muted" />
              <div className="h-8 sm:h-9 w-2/3 rounded-lg bg-muted" />
            </div>

            {/* Short Description */}
            <div className="space-y-1.5 pt-1">
              <div className="h-3.5 w-full rounded bg-muted/70" />
              <div className="h-3.5 w-5/6 rounded bg-muted/70" />
              <div className="h-3.5 w-3/4 rounded bg-muted/70" />
            </div>

            {/* Price Row */}
            <div className="flex items-center gap-3 py-2">
              <div className="h-10 w-28 rounded-lg bg-muted" />
              <div className="h-6 w-20 rounded-full bg-muted/80" />
            </div>

            {/* Primary Buy Button */}
            <div className="h-14 w-full rounded-xl bg-muted" />

            {/* Secondary Retailers */}
            <div className="space-y-2 pt-2">
              <div className="h-3 w-28 rounded bg-muted/70" />
              <div className="flex gap-2">
                <div className="h-8 w-24 rounded-xl bg-muted/70" />
                <div className="h-8 w-24 rounded-xl bg-muted/70" />
              </div>
            </div>

            {/* Read More Trigger */}
            <div className="flex justify-center pt-3">
              <div className="h-4 w-24 rounded bg-muted/70" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SingleProductPage;
