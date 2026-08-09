"use client";

import { Product } from "@/lib/types";
import { LuFlame, LuStar, LuCopy, LuCheck, LuShoppingCart } from "react-icons/lu";
import { useState } from "react";
import Link from "next/link";

interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const price = parseFloat(product.price);
  const discountPrice = product.discount_price
    ? parseFloat(product.discount_price)
    : null;

  const hasDiscount = discountPrice !== null && discountPrice < price;
  const discountPercent = hasDiscount
    ? Math.round(((price - discountPrice!) / price) * 100)
    : 0;

  const displayPrice = hasDiscount ? discountPrice! : price;

  const primaryImage = product.images.find((img) => img !== null) || null;
  const productUrl = `/products/${product.id}`;

  const handleCopyCoupon = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.coupon_code) return;
    try {
      await navigator.clipboard.writeText(product.coupon_code);
      setCopiedCoupon(true);
      setTimeout(() => setCopiedCoupon(false), 2000);
    } catch {
      /* clipboard not available */
    }
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      {/* Link Overlay */}
      <Link href={productUrl} className="absolute inset-0 z-0" aria-label={product.title} />

      {/* Badges */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {hasDiscount && (
          <span className="inline-flex items-center rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-destructive-foreground shadow-sm">
            -{discountPercent}%
          </span>
        )}
        {product.is_trending && (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground shadow-sm">
            <LuFlame className="size-3" />
            Trending
          </span>
        )}
        {product.is_featured && !product.is_trending && (
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground shadow-sm">
            <LuStar className="size-3" />
            Featured
          </span>
        )}
      </div>

      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <LuShoppingCart className="size-12 text-muted-foreground/40" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-card-foreground group-hover:text-primary transition-colors">
          {product.title}
        </h3>

        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {product.short_description}
        </p>

        {/* Price */}
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-lg font-bold text-primary">
            ${displayPrice.toFixed(2)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-muted-foreground line-through">
              ${price.toFixed(2)}
            </span>
          )}
        </div>

        {/* Coupon Code */}
        {product.coupon_code && (
          <button
            onClick={handleCopyCoupon}
            className="relative z-10 mt-1 flex items-center justify-between gap-2 rounded-lg border border-dashed border-primary/30 bg-primary/5 px-3 py-2 text-xs transition-colors hover:bg-primary/10"
          >
            <span className="font-mono font-semibold tracking-wider text-primary">
              {product.coupon_code}
            </span>
            {copiedCoupon ? (
              <LuCheck className="size-3.5 text-success" />
            ) : (
              <LuCopy className="size-3.5 text-muted-foreground" />
            )}
          </button>
        )}
      </div>
    </article>
  );
}

export default ProductCard;
