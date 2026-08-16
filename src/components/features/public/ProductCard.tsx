"use client";

import { Product } from "@/lib/types";
import { LuCheck, LuShare2, LuShoppingCart, LuStar, LuFlame } from "react-icons/lu";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [copiedShare, setCopiedShare] = useState(false);

  const price = parseFloat(product.price || "0");
  const discountPrice = product.discount_price
    ? parseFloat(product.discount_price)
    : null;

  const hasDiscount = discountPrice !== null && discountPrice < price;
  const displayPrice = hasDiscount ? discountPrice! : price;
  const discountPercent = hasDiscount
    ? Math.round(((price - discountPrice!) / price) * 100)
    : 0;

  const imagesList = Array.isArray(product.images) ? product.images : [];
  const primaryImage = imagesList.find((img) => Boolean(img)) || null;
  const productUrl = `/products/${product.id}`;

  const handleShareProduct = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const fullUrl = `${window.location.origin}${productUrl}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          text: product.short_description || product.title,
          url: fullUrl,
        });
      } else {
        await navigator.clipboard.writeText(fullUrl);
        setCopiedShare(true);
        toast.success("Product link copied!");
        setTimeout(() => setCopiedShare(false), 2000);
      }
    } catch {
      /* ignore */
    }
  };

  const categoryName = product.category?.name || "Product";
  const brandName = product.influencer?.name || "";
  const subtitle = brandName ? `${categoryName} – ${brandName}` : categoryName;

  return (
    <article className="group relative flex flex-col justify-between border-r border-b sm:border border-border/80 bg-card p-3.5 sm:p-4 transition-all duration-200 sm:rounded-2xl sm:hover:border-primary/40 sm:hover:shadow-md sm:hover:-translate-y-1">
      {/* Clickable Card Link Overlay */}
      <Link
        href={productUrl}
        className="absolute inset-0 z-0"
        aria-label={product.title}
      />

      {/* Top Header: Badges + Share Button */}
      <div className="relative z-10 flex items-center justify-between mb-1">
        <div className="flex items-center gap-1">
          {product.is_trending && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 px-2 py-0.5 text-[9px] font-bold">
              <LuFlame className="size-2.5" /> Trending
            </span>
          )}
          {product.is_featured && !product.is_trending && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 text-[9px] font-bold">
              <LuStar className="size-2.5 fill-amber-500 text-amber-500" /> Featured
            </span>
          )}
        </div>

        {/* Share Button (Top Right) */}
        <button
          onClick={handleShareProduct}
          className="flex size-7 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-muted hover:text-foreground cursor-pointer shrink-0 ml-auto"
          aria-label="Share Product"
          title="Share Product"
        >
          {copiedShare ? (
            <LuCheck className="size-3.5 text-green-600" />
          ) : (
            <LuShare2 className="size-3.5" />
          )}
        </button>
      </div>

      {/* Centered Image Container with Drop Shadow */}
      <div className="relative aspect-square w-full overflow-hidden flex items-center justify-center p-2 sm:p-3">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={product.title}
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105 filter drop-shadow-md"
            loading="lazy"
          />
        ) : (
          <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-muted-foreground/40">
            <LuShoppingCart className="size-8" />
          </div>
        )}
      </div>

      {/* Content: Subtitle, Title, Short Description, Price */}
      <div className="mt-2 flex flex-col gap-0.5">
        <span className="text-[10px] sm:text-[11px] font-medium text-muted-foreground truncate">
          {subtitle}
        </span>

        <h3 className="line-clamp-2 text-xs sm:text-sm font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
          {product.title}
        </h3>

        {product.short_description && (
          <p className="hidden sm:block text-[11px] text-muted-foreground line-clamp-1 mt-0.5 leading-normal">
            {product.short_description}
          </p>
        )}

        {/* Price Row (With Discount & Percentage if applicable) */}
        <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs sm:text-sm font-bold text-foreground">
            ${displayPrice.toFixed(2)}
          </span>

          {hasDiscount && (
            <>
              <span className="text-[11px] text-red-500/80 line-through">
                ${price.toFixed(2)}
              </span>
              <span className="rounded-full bg-red-600 px-1.5 py-0.2 text-[9px] font-extrabold text-white">
                {discountPercent}% OFF
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
