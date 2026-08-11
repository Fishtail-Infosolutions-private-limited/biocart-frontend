"use client";

import { useQuery } from "@tanstack/react-query";
import { getProductDetails, getClickTrackingUrl } from "@/lib/api/public";
import { SingleProductResponse } from "@/lib/types";
import { useState } from "react";
import Link from "next/link";
import {
  LuExternalLink,
  LuCopy,
  LuCheck,
  LuFlame,
  LuStar,
  LuShoppingCart,
  LuUser,
  LuTag,
  LuQuote,
  LuChevronRight,
  LuChevronLeft,
  LuTriangleAlert,
  LuArrowLeft,
  LuMousePointerClick,
} from "react-icons/lu";

interface SingleProductPageProps {
  idOrSlug: string;
}

function SingleProductPage({ idOrSlug }: SingleProductPageProps) {
  const { data, isLoading, isError, error } = useQuery<SingleProductResponse>({
    queryKey: ["product-details", idOrSlug],
    queryFn: () => getProductDetails(idOrSlug),
  });

  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [copiedCoupon, setCopiedCoupon] = useState<boolean>(false);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (isError || !data?.data) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 mb-4">
          <LuTriangleAlert className="size-8 text-destructive" />
        </div>
        <h2 className="text-xl font-bold text-foreground">
          Product Not Found
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error?.message || "The product you are looking for does not exist or has been removed."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <LuArrowLeft className="size-4" />
          Back to Storefront
        </Link>
      </div>
    );
  }

  const product = data.data;
  const validImages = product.images.filter((img): img is string => Boolean(img));
  const currentImage = validImages[selectedImageIndex] || validImages[0] || null;

  const price = parseFloat(product.price);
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
      setTimeout(() => setCopiedCoupon(false), 2200);
    } catch {
      /* clipboard write failed */
    }
  };

  const affiliateLinks = product.affiliate_links || [];
  const primaryAffiliate = affiliateLinks.find((link) => link.is_primary) || affiliateLinks[0];
  const secondaryAffiliates = affiliateLinks.filter(
    (link) => link.id !== primaryAffiliate?.id
  );

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* Top Header / Breadcrumbs */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Breadcrumb navigation */}
            <nav className="flex items-center gap-2 text-xs text-muted-foreground">
              {product.influencer && (
                <>
                  <Link
                    href={`/${product.influencer.username}`}
                    className="flex items-center gap-1.5 transition-colors hover:text-primary"
                  >
                    {product.influencer.avatar ? (
                      <img
                        src={product.influencer.avatar}
                        alt={product.influencer.name}
                        className="size-5 rounded-full object-cover"
                      />
                    ) : (
                      <LuUser className="size-3.5" />
                    )}
                    <span className="font-medium">{product.influencer.name}</span>
                  </Link>
                  <LuChevronRight className="size-3 opacity-50" />
                </>
              )}

              {product.category && (
                <>
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <LuTag className="size-3 text-secondary" />
                    {product.category.name}
                  </span>
                  <LuChevronRight className="size-3 opacity-50" />
                </>
              )}

              <span className="line-clamp-1 max-w-[200px] text-foreground font-medium sm:max-w-xs">
                {product.title}
              </span>
            </nav>

            {/* Back button */}
            {product.influencer && (
              <Link
                href={`/${product.influencer.username}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <LuArrowLeft className="size-3.5" />
                Back to Storefront
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          
          {/* Left Column: Image Gallery (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Main Preview with Navigation Arrows */}
            <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-sm sm:aspect-[1/1]">
              {/* Badges Overlay */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                {hasDiscount && (
                  <span className="inline-flex items-center rounded-full bg-destructive px-3 py-1 text-xs font-bold text-destructive-foreground shadow-md">
                    -{discountPercent}% OFF
                  </span>
                )}
                {product.is_trending && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground shadow-md">
                    <LuFlame className="size-3.5" />
                    Trending
                  </span>
                )}
                {product.is_featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground shadow-md">
                    <LuStar className="size-3.5" />
                    Featured
                  </span>
                )}
              </div>

              {/* Image Counter Pill */}
              {validImages.length > 1 && (
                <div className="absolute top-4 right-4 z-10 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white backdrop-blur-md shadow-sm">
                  {selectedImageIndex + 1} / {validImages.length}
                </div>
              )}

              {/* Main Image */}
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={`${product.title} - Image ${selectedImageIndex + 1}`}
                  className="h-full w-full object-cover transition-all duration-500"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <LuShoppingCart className="size-16 text-muted-foreground/30" />
                </div>
              )}

              {/* Left / Right Slider Navigation Buttons */}
              {validImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImageIndex((prev) =>
                        prev === 0 ? validImages.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-all hover:bg-black/80 hover:scale-110 active:scale-95 shadow-lg cursor-pointer"
                    aria-label="Previous Image"
                  >
                    <LuChevronLeft className="size-5 font-bold" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImageIndex((prev) =>
                        prev === validImages.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute right-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-all hover:bg-black/80 hover:scale-110 active:scale-95 shadow-lg cursor-pointer"
                    aria-label="Next Image"
                  >
                    <LuChevronRight className="size-5 font-bold" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Navigation Strip */}
            {validImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {validImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative size-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      selectedImageIndex === idx
                        ? "border-primary ring-2 ring-primary/40 scale-105 shadow-md"
                        : "border-border opacity-70 hover:border-muted-foreground hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.title} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Product Info & Affiliate Actions (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            
            {/* Category & Title */}
            <div>
              {product.category && (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary/10 px-2.5 py-1 text-xs font-semibold text-secondary">
                  <LuTag className="size-3" />
                  {product.category.name}
                </span>
              )}
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {product.title}
              </h1>
            </div>

            {/* Price Card */}
            <div className="flex items-baseline gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">Price</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-primary">
                    ${displayPrice.toFixed(2)}
                  </span>
                  {hasDiscount && (
                    <span className="text-base text-muted-foreground line-through">
                      ${price.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              {hasDiscount && (
                <span className="ml-auto rounded-lg bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive">
                  Save ${(price - discountPrice!).toFixed(2)}
                </span>
              )}
            </div>

            {/* Short Description */}
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.short_description}
            </p>

            {/* Coupon Code Section */}
            {product.coupon_code && (
              <div className="rounded-2xl border border-dashed border-primary/40 bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Exclusive Promo Code
                    </span>
                    <p className="font-mono text-lg font-bold tracking-widest text-primary">
                      {product.coupon_code}
                    </p>
                  </div>
                  <button
                    onClick={handleCopyCoupon}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-transform active:scale-95 hover:bg-primary/90"
                  >
                    {copiedCoupon ? (
                      <>
                        <LuCheck className="size-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <LuCopy className="size-4" />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Affiliate Buy Links Section */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-bold text-foreground">
                Where to Buy
              </h3>

              {primaryAffiliate && (
                <a
                  href={getClickTrackingUrl(primaryAffiliate.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex w-full items-center justify-between rounded-xl bg-primary px-5 py-3.5 font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.99]"
                >
                  <div className="flex items-center gap-2.5">
                    {primaryAffiliate.store_logo && (
                      <img
                        src={primaryAffiliate.store_logo}
                        alt={primaryAffiliate.store_name}
                        className="size-6 rounded-md object-contain"
                      />
                    )}
                    <span>Buy Now on {primaryAffiliate.store_name}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {primaryAffiliate.clicks_count > 0 && (
                      <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-xs text-white">
                        <LuMousePointerClick className="size-3" />
                        {primaryAffiliate.clicks_count}
                      </span>
                    )}
                    <LuExternalLink className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </a>
              )}

              {secondaryAffiliates.length > 0 && (
                <div className="mt-2 flex flex-col gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Or buy on:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {secondaryAffiliates.map((link) => (
                      <a
                        key={link.id}
                        href={getClickTrackingUrl(link.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground shadow-sm transition-all hover:border-primary hover:text-primary"
                      >
                        {link.store_logo && (
                          <img
                            src={link.store_logo}
                            alt={link.store_name}
                            className="size-4 object-contain"
                          />
                        )}
                        <span>{link.store_name}</span>
                        <LuExternalLink className="size-3.5 text-muted-foreground" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Lower Details: Review & Full Description */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          
          {/* Influencer Review (6 cols) */}
          {product.review && (
            <div className="lg:col-span-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <LuQuote className="size-6 text-primary" />
                <h3 className="text-lg font-bold text-foreground">
                  Influencer's Honest Review
                </h3>
              </div>

              {product.influencer && (
                <div className="flex items-center gap-3 mb-4 rounded-xl bg-muted/50 p-3">
                  <div className="size-10 overflow-hidden rounded-full border border-border bg-muted">
                    {product.influencer.avatar ? (
                      <img
                        src={product.influencer.avatar}
                        alt={product.influencer.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <LuUser className="size-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      {product.influencer.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      @{product.influencer.username}
                    </p>
                  </div>
                </div>
              )}

              <p className="italic text-sm leading-relaxed text-muted-foreground">
                "{product.review}"
              </p>
            </div>
          )}

          {/* Full Description (6 cols) */}
          {product.full_description && (
            <div className={`rounded-2xl border border-border bg-card p-6 shadow-sm ${product.review ? "lg:col-span-6" : "lg:col-span-12"}`}>
              <h3 className="text-lg font-bold text-foreground mb-4">
                Product Description
              </h3>
              <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-line">
                {product.full_description}
              </div>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 animate-pulse">
      <div className="h-4 w-64 rounded bg-muted mb-8" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full rounded-2xl bg-muted" />
        </div>
        <div className="lg:col-span-6 space-y-4">
          <div className="h-8 w-3/4 rounded bg-muted" />
          <div className="h-12 w-full rounded-xl bg-muted" />
          <div className="h-20 w-full rounded-2xl bg-muted" />
          <div className="h-14 w-full rounded-2xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default SingleProductPage;
