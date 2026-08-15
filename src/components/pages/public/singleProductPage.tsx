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
  LuStar,
  LuShoppingCart,
  LuCheck,
  LuCopy,
  LuExternalLink,
  LuArrowLeft,
  LuTriangleAlert,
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
        <h2 className="text-xl font-bold text-foreground">
          Product Not Found
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error?.message || "The product you are looking for does not exist or has been removed."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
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
      toast.success("Promo code copied!");
      setTimeout(() => setCopiedCoupon(false), 2200);
    } catch {
      /* clipboard write failed */
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          text: product.short_description || product.title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedShare(true);
        toast.success("Link copied to clipboard!");
        setTimeout(() => setCopiedShare(false), 2000);
      }
    } catch {}
  };

  const affiliateLinks = product.affiliate_links || [];
  const primaryAffiliate = affiliateLinks.find((link) => link.is_primary) || affiliateLinks[0];
  const secondaryAffiliates = affiliateLinks.filter(
    (link) => link.id !== primaryAffiliate?.id
  );

  const brandName = product.category?.name || product.influencer?.name || "SONY";
  const storefrontUrl = product.influencer ? `/${product.influencer.username}` : "/";

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER BAR: Back Button, Brand Name, Share Button
         ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md px-4 sm:px-6 py-3.5">
        <div className="mx-auto max-w-lg md:max-w-2xl lg:max-w-4xl flex items-center justify-between">
          {/* Back Button */}
          <Link
            href={storefrontUrl}
            className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground transition-transform active:scale-90"
            aria-label="Back"
          >
            <LuChevronLeft className="size-5" />
          </Link>

          {/* Brand Name Logo Header */}
          <h1 className="text-xl sm:text-2xl font-black tracking-widest text-foreground uppercase truncate max-w-[220px] text-center">
            {brandName}
          </h1>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex size-9 items-center justify-center rounded-full text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label="Share"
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
          2. MAIN CONTENT (Ditto matching Screenshot 1)
         ───────────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-lg md:max-w-2xl lg:max-w-4xl px-4 sm:px-6 pt-2 flex flex-col gap-5">
        
        {/* Main Image Gallery: Left Big Preview + Right Vertical Thumbnails */}
        <div className="grid grid-cols-12 gap-3 sm:gap-4 items-start">
          {/* Left / Main Image Container (~78% on mobile, large on laptop) */}
          <div className="col-span-9 sm:col-span-9 relative aspect-square w-full overflow-hidden flex items-center justify-center p-2 sm:p-4 bg-transparent">
            {currentImage ? (
              <img
                src={currentImage}
                alt={product.title}
                className="max-h-full max-w-full object-contain filter drop-shadow-xl transition-all duration-300"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground/30">
                <LuShoppingCart className="size-16" />
              </div>
            )}
          </div>

          {/* Right Column: Vertical Thumbnails Stack (~22% on mobile) */}
          <div className="col-span-3 sm:col-span-3 flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-0.5 scrollbar-hide">
            {validImages.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIndex(idx)}
                className={`relative aspect-square w-full overflow-hidden rounded-md border p-1 transition-all cursor-pointer bg-white dark:bg-neutral-900 flex items-center justify-center ${
                  selectedImageIndex === idx
                    ? "border-foreground shadow-xs ring-1 ring-foreground"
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

        {/* Product Title */}
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground leading-tight mt-1">
          {product.title}
        </h2>

        {/* Short Description */}
        {product.short_description && (
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {product.short_description}
          </p>
        )}

        {/* Influencers Review Row (Ditto matching Screenshot 1) */}
        <div className="flex items-center justify-between py-1">
          <span className="text-xs sm:text-sm font-bold text-foreground">
            Influencers Review
          </span>
          <div className="flex items-center gap-1 text-amber-400">
            {[...Array(5)].map((_, i) => (
              <LuStar key={i} className="size-3.5 sm:size-4 fill-amber-400 text-amber-400" />
            ))}
          </div>
        </div>

        {/* Price & Discount Badge Row (Ditto matching Screenshot 1) */}
        <div className="flex items-center gap-3">
          <span className="text-3xl sm:text-4xl font-black text-foreground">
            ${displayPrice.toFixed(2)}
          </span>
          {hasDiscount && (
            <>
              <span className="text-sm sm:text-base font-bold text-red-500 line-through">
                ${price.toFixed(2)}
              </span>
              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-extrabold text-white uppercase tracking-wide">
                {discountPercent}% OFF
              </span>
            </>
          )}
        </div>

        {/* Primary CTA Button (Ditto matching Screenshot 1) */}
        {primaryAffiliate ? (
          <a
            href={getClickTrackingUrl(primaryAffiliate.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full rounded-lg bg-[#1a66ff] hover:bg-[#1555d4] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-4 text-center shadow-md active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>SHOP NOW AT {primaryAffiliate.store_name.toUpperCase()}</span>
          </a>
        ) : (
          <button
            disabled
            className="w-full rounded-lg bg-[#1a66ff]/60 text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-4 text-center cursor-not-allowed opacity-70"
          >
            SHOP NOW AT OFFICIAL WEBSITE
          </button>
        )}

        {/* Read More ∨ Toggle Button (Ditto matching Screenshot 1) */}
        <div className="flex flex-col items-center justify-center pt-1">
          <button
            onClick={() => setIsReadMoreOpen(!isReadMoreOpen)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
          >
            <span>{isReadMoreOpen ? "Show Less" : "Read More"}</span>
            <LuChevronDown
              className={`size-3.5 transition-transform duration-300 ${
                isReadMoreOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Expandable Collapsible Details Panel */}
        {isReadMoreOpen && (
          <div className="flex flex-col gap-4 border-t border-border pt-4 transition-all">
            {/* Promo Code Box */}
            {product.coupon_code && (
              <div className="rounded-xl border border-dashed border-primary/40 bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5 p-3.5">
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-2xs hover:bg-primary/90 cursor-pointer"
                  >
                    {copiedCoupon ? (
                      <>
                        <LuCheck className="size-3.5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <LuCopy className="size-3.5" />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Alternative Retailers / Stores */}
            {secondaryAffiliates.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Available at other stores:
                </span>
                <div className="flex flex-wrap gap-2">
                  {secondaryAffiliates.map((link) => (
                    <a
                      key={link.id}
                      href={getClickTrackingUrl(link.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground shadow-2xs hover:border-blue-600 hover:text-blue-600 transition-colors"
                    >
                      {link.store_logo && (
                        <img src={link.store_logo} alt={link.store_name} className="size-4 object-contain" />
                      )}
                      <span>{link.store_name}</span>
                      <LuExternalLink className="size-3 text-muted-foreground" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Honest Review & Full Description */}
            {(product.review || product.full_description) && (
              <div className="rounded-xl border border-border bg-card p-4 sm:p-5 flex flex-col gap-3">
                {product.review && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Honest Review
                    </h3>
                    <p className="text-xs sm:text-sm italic text-foreground leading-relaxed">
                      "{product.review}"
                    </p>
                  </div>
                )}
                {product.full_description && (
                  <div className={product.review ? "border-t border-border pt-3" : ""}>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Full Details
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {product.full_description}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </main>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-lg md:max-w-2xl px-4 py-8 animate-pulse">
      <div className="h-6 w-32 mx-auto rounded bg-muted mb-6" />
      <div className="aspect-square w-full rounded-xl bg-muted mb-4" />
      <div className="h-8 w-3/4 rounded bg-muted mb-2" />
      <div className="h-16 w-full rounded bg-muted mb-4" />
      <div className="h-12 w-full rounded-lg bg-muted" />
    </div>
  );
}

export default SingleProductPage;
