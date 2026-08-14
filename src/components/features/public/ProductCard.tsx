"use client";

import { Product } from "@/lib/types";
import { LuCheck, LuShoppingCart, LuShare2 } from "react-icons/lu";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  const [copiedShare, setCopiedShare] = useState(false);

  const price = parseFloat(product.price || "0");
  const discountPrice = product.discount_price
    ? parseFloat(product.discount_price)
    : null;

  const hasDiscount = discountPrice !== null && discountPrice < price;
  const displayPrice = hasDiscount ? discountPrice! : price;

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

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
      {/* Link Overlay */}
      <Link href={productUrl} className="absolute inset-0 z-0" aria-label={product.title} />

      {/* Image Container with Share Button */}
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
            <LuShoppingCart className="size-10 text-muted-foreground/40" />
          </div>
        )}

        {/* Share Button (Top Right of Image) */}
        <button
          onClick={handleShareProduct}
          className="absolute top-2.5 right-2.5 z-10 flex size-7 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-xs border border-border/50 shadow-2xs hover:bg-background transition-transform active:scale-90 cursor-pointer"
          aria-label="Share Product"
          title="Share Product"
        >
          {copiedShare ? (
            <LuCheck className="size-3.5 text-success" />
          ) : (
            <LuShare2 className="size-3.5" />
          )}
        </button>
      </div>

      {/* Content: Title / Short Desc & Price */}
      <div className="flex flex-1 flex-col justify-between gap-2 p-3 sm:p-4">
        <div>
          <h3 className="line-clamp-1 text-xs sm:text-sm font-bold text-card-foreground group-hover:text-primary transition-colors">
            {product.title}
          </h3>
          {product.short_description && (
            <p className="line-clamp-2 mt-0.5 text-[11px] sm:text-xs leading-relaxed text-muted-foreground">
              {product.short_description}
            </p>
          )}
        </div>

        {/* Price Only */}
        <div className="flex items-baseline gap-1.5 pt-1">
          <span className="text-sm sm:text-base font-extrabold text-foreground">
            ${displayPrice.toFixed(2)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              ${price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
