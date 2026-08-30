"use client";

import { useState } from "react";
import {
  LuX,
  LuChevronLeft,
  LuShare2,
  LuShoppingCart,
  LuCheck,
  LuCopy,
  LuExternalLink,
  LuTag,
  LuQuote,
  LuInfo,
  LuUser,
  LuEye,
  LuMonitor,
  LuSmartphone,
} from "react-icons/lu";
import { toast } from "sonner";
import { copyToClipboard } from "@/lib/utils";

export interface ProductPreviewData {
  title: string;
  categoryName?: string | null;
  price: string | number;
  discount_price?: string | number | null;
  coupon_code?: string | null;
  short_description?: string | null;
  full_description?: string | null;
  review?: string | null;
  images?: (string | null)[];
  influencer?: {
    name?: string;
    username?: string;
    avatar?: string | null;
  } | null;
}

interface ProductDetailPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductPreviewData;
}

export default function ProductDetailPreviewModal({
  isOpen,
  onClose,
  product,
}: ProductDetailPreviewModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [copiedCoupon, setCopiedCoupon] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");

  if (!isOpen) return null;

  const isMobile = viewMode === "mobile";

  const rawImages = Array.isArray(product.images) ? product.images : [];
  const validImages = rawImages.filter(
    (img): img is string => Boolean(img && img.trim() !== "")
  );
  const currentImage = validImages[selectedImageIndex] || validImages[0] || null;

  const price = parseFloat(String(product.price || "0")) || 0;
  const discountPrice =
    product.discount_price && String(product.discount_price).trim() !== ""
      ? parseFloat(String(product.discount_price))
      : null;

  const hasDiscount = discountPrice !== null && discountPrice < price;
  const discountPercent =
    hasDiscount && price > 0
      ? Math.round(((price - discountPrice!) / price) * 100)
      : 0;

  const displayPrice = hasDiscount ? discountPrice! : price;

  const handleCopyCoupon = async () => {
    if (!product.coupon_code) return;
    const success = await copyToClipboard(product.coupon_code);
    if (success) {
      setCopiedCoupon(true);
      toast.success("Promo code copied!");
      setTimeout(() => setCopiedCoupon(false), 2000);
    }
  };

  const handleShare = () => {
    setCopiedShare(true);
    toast.success("Product link copied (preview)!");
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const brandName =
    product.categoryName || product.influencer?.name || "PRODUCT";
  const influencerName = product.influencer?.name || "Influencer";
  const influencerUsername = product.influencer?.username || "creator";

  // Reusable Creator Review Render
  const renderCreatorReview = () => {
    if (!product.review?.trim()) return null;

    return (
      <div className="flex flex-col gap-2 rounded-xl bg-muted/30 dark:bg-muted/20 p-3.5 sm:p-4 border border-border/50">
        <div className="flex items-center gap-2.5">
          {product.influencer?.avatar ? (
            <img
              src={product.influencer.avatar}
              alt={influencerName}
              className="size-8 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs shrink-0">
              {influencerName.charAt(0) || <LuUser className="size-3.5" />}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-foreground truncate block">
              {influencerName}
            </span>
            <span className="text-[11px] font-medium text-primary truncate block">
              @{influencerUsername}
            </span>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div
        className={`relative w-full ${
          isMobile
            ? "max-w-[420px] rounded-[2.5rem] border-2 border-border/90"
            : "max-w-5xl rounded-2xl border border-border"
        } bg-card shadow-2xl my-4 overflow-hidden flex flex-col max-h-[92vh] transition-all duration-300`}
      >
        {/* ─── Top Control Header (Admin Control Strip) ─── */}
        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5 shrink-0 z-30">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuEye className="size-4" />
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-foreground">
                Product Preview
              </h3>
            </div>
          </div>

          {/* View mode toggle + Close Button */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg bg-background p-0.5 border border-border shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("desktop")}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                  !isMobile
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Desktop View"
              >
                <LuMonitor className="size-3.5" />
                <span className="hidden sm:inline">Laptop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("mobile")}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                  isMobile
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title="Mobile View"
              >
                <LuSmartphone className="size-3.5" />
                <span className="hidden sm:inline">Mobile</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              title="Close Preview"
            >
              <LuX className="size-4" />
            </button>
          </div>
        </div>

        {/* Smartphone Speaker / Notch when in mobile view */}
        {isMobile && (
          <div className="mx-auto mt-2 h-4 w-28 rounded-full bg-muted/80 flex items-center justify-center shrink-0">
            <div className="size-2 rounded-full bg-foreground/20 mr-2" />
            <div className="h-1.5 w-10 rounded-full bg-foreground/20" />
          </div>
        )}

        {/* ─── Scrollable Preview Container matching singleProductPage ─── */}
        <div className="flex-1 overflow-y-auto bg-background text-foreground pb-12">
          {/* 1. Header Bar matching original singleProductPage */}
          <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border/40 px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="mx-auto max-w-7xl flex items-center justify-between">
              {/* Back to Creator Storefront */}
              <div className="flex items-center gap-1.5 rounded-full bg-muted/80 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted active:scale-95 transition-all cursor-pointer">
                <LuChevronLeft className="size-4 text-muted-foreground" />
                <span className={isMobile ? "inline text-[11px]" : "hidden sm:inline"}>
                  Back
                </span>
              </div>

              {/* Product Name Header */}
              <h1 className="text-xs sm:text-sm font-semibold tracking-normal text-foreground truncate max-w-[200px] sm:max-w-[400px] text-center">
                {product.title || "Product Details"}
              </h1>

              {/* Share Button */}
              <button
                type="button"
                onClick={handleShare}
                className="flex size-8 sm:size-9 items-center justify-center rounded-full bg-muted/80 text-foreground hover:bg-muted active:scale-95 transition-all cursor-pointer"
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

          {/* 2. Main Layout matching singleProductPage */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
            <div
              className={`grid ${
                isMobile
                  ? "grid-cols-1 gap-6"
                  : "grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
              }`}
            >
              {/* ═════════════════════════════════════════════════════════
                  LEFT COLUMN: Gallery + Creator Review (Desktop)
                 ═════════════════════════════════════════════════════════ */}
              <div
                className={`${
                  isMobile ? "w-full" : "lg:col-span-5"
                } flex flex-col items-center lg:items-start w-full`}
              >
                {/* Gallery Wrapper:
                    - Mobile: Side-by-side vertical thumbnails strip + main square image
                    - Laptop: Main square image + Horizontal thumbnails row below */}
                <div
                  className={`w-full flex ${
                    validImages.length > 1
                      ? isMobile
                        ? "flex-row items-start justify-center gap-2.5"
                        : "flex-row items-start justify-center gap-2.5 sm:gap-3 lg:flex-col lg:items-start"
                      : "flex-col items-center lg:items-start"
                  }`}
                >
                  {/* Main Product Image Box */}
                  <div
                    className={`relative aspect-square w-full ${
                      validImages.length > 1
                        ? isMobile
                          ? "flex-1 min-w-0 max-w-[280px]"
                          : "flex-1 min-w-0 max-w-[340px] lg:max-w-[440px]"
                        : isMobile
                          ? "max-w-[340px]"
                          : "max-w-[460px]"
                    } overflow-hidden rounded-2xl bg-muted/20 dark:bg-muted/10 p-3 sm:p-6 flex items-center justify-center`}
                  >
                    {currentImage ? (
                      <img
                        src={currentImage}
                        alt={product.title || "Product preview"}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground/30">
                        <LuShoppingCart className="size-12" />
                      </div>
                    )}
                  </div>

                  {/* Thumbnails */}
                  {validImages.length > 1 && (
                    <div
                      className={`flex ${
                        isMobile
                          ? "flex-col items-center justify-start gap-2 overflow-y-auto max-h-[280px] w-auto shrink-0"
                          : "flex-col lg:flex-row items-center justify-start gap-2 overflow-y-auto lg:overflow-x-auto max-h-[340px] lg:max-h-none lg:max-w-[440px] w-auto lg:w-full shrink-0 lg:mt-3"
                      } scrollbar-thin`}
                    >
                      {validImages.map((imgUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedImageIndex(idx)}
                          className={`relative ${
                            isMobile ? "size-13" : "size-14 sm:size-16"
                          } shrink-0 overflow-hidden rounded-xl p-1 transition-all cursor-pointer bg-muted/20 dark:bg-muted/10 flex items-center justify-center border ${
                            selectedImageIndex === idx
                              ? "border-primary opacity-100 shadow-2xs"
                              : "border-border/70 dark:border-border/50 opacity-60 hover:opacity-100 hover:border-foreground/40"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`Thumb ${idx + 1}`}
                            className="h-full w-full object-contain"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Creator Review Testimonial (Desktop only on Left Column) */}
                {!isMobile && Boolean(product.review?.trim()) && (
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
                  RIGHT COLUMN: Product Info, Pricing, Buttons, Promo Code,
                  About This Product & Creator Review (Mobile only)
                 ═════════════════════════════════════════════════════════ */}
              <div
                className={`${
                  isMobile ? "w-full" : "lg:col-span-7"
                } flex flex-col gap-4 sm:gap-5`}
              >
                {/* Title */}
                <h2
                  className={`${
                    isMobile ? "text-2xl" : "text-2xl sm:text-3xl"
                  } font-extrabold tracking-tight text-foreground leading-tight`}
                >
                  {product.title || "Product Title"}
                </h2>

                {/* Short Description */}
                {product.short_description && (
                  <p className="text-xs sm:text-sm text-foreground/80 dark:text-foreground/85 leading-relaxed">
                    {product.short_description}
                  </p>
                )}

                {/* Price & Discount Row */}
                <div className="flex items-baseline gap-3 py-1">
                  <span
                    className={`${
                      isMobile ? "text-3xl" : "text-3xl sm:text-4xl"
                    } font-extrabold text-foreground tracking-tight`}
                  >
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

                {/* Primary Buy Button */}
                <div className="w-full rounded-xl bg-gradient-to-br from-[#2563eb] via-[#1d4ed8] to-[#1e40af] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-3.5 sm:py-4 text-center shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer">
                  <span>SHOP NOW AT OFFICIAL WEBSITE</span>
                  <LuExternalLink className="size-4" />
                </div>

                {/* Promo Code Box */}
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
                      type="button"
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

                {/* About This Product with Rich Text HTML rendering */}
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

                {/* Creator Review on Mobile at the bottom */}
                {isMobile && Boolean(product.review?.trim()) && (
                  <div className="pt-4 mt-2 border-t border-border/60">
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
        </div>

        {/* ─── Footer Action Bar ─── */}
        <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-3 shrink-0">
          <span className="text-[11px] text-muted-foreground">
            {isMobile ? "Mobile layout preview" : "Laptop layout preview"}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-background px-4 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            Back to Editor
          </button>
        </div>
      </div>
    </div>
  );
}
