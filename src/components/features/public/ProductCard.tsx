"use client";

import { Product } from "@/lib/types";
import { LuCheck, LuShare2, LuShoppingCart } from "react-icons/lu";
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

  const categoryName = product.category?.name || "Product";
  const brandName = product.influencer?.name || "Official";

  return (
    <article className="group relative flex flex-col justify-between border-r border-b border-border bg-card p-3.5 sm:p-4 transition-colors hover:bg-muted/30">
      {/* Link Overlay */}
      <Link href={productUrl} className="absolute inset-0 z-0" aria-label={product.title} />

      {/* Top Bar: Share Button */}
      <div className="relative z-10 flex items-center justify-end mb-2">
        <button
          onClick={handleShareProduct}
          className="flex size-7 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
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

      {/* Image Container with Shadow */}
      <div className="relative aspect-square w-full overflow-hidden flex items-center justify-center p-2">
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

      {/* Content: Category - Brand, Title, Price */}
      <div className="mt-3 flex flex-col gap-0.5">
        <span className="text-[10px] sm:text-[11px] font-medium text-muted-foreground truncate">
          {categoryName} – {brandName}
        </span>
        <h3 className="line-clamp-2 text-xs sm:text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
          {product.title}
        </h3>
        <div className="flex items-baseline gap-1.5 pt-1">
          <span className="text-xs sm:text-sm font-extrabold text-foreground">
            ${displayPrice.toFixed(2)}
          </span>
          {hasDiscount && (
            <span className="text-[10px] text-muted-foreground line-through">
              ${price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
