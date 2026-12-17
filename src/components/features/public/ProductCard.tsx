"use client";

import { Product } from "@/lib/types";
import Image from "next/image";
import { LuCheck, LuShare2, LuShoppingCart, LuTag } from "react-icons/lu";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { shareOrCopyUrl, getProductUrl, getImageUrl } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  collectionSlug?: string;
}

export function ProductCard({ product, priority = false, collectionSlug }: ProductCardProps) {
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
  const rawPrimary = imagesList.find((img) => Boolean(img)) || null;
  const primaryImage = getImageUrl(rawPrimary);

  const baseProductUrl = getProductUrl(product);
  const productUrl = collectionSlug
    ? `${baseProductUrl}${baseProductUrl.includes("?") ? "&" : "?"}collection=${encodeURIComponent(collectionSlug)}`
    : baseProductUrl;

  const categoryName =
    product.category?.name ||
    product.category_name ||
    (typeof product.category === "string" ? product.category : null);

  const rawCatIcon =
    product.category?.icon ||
    (product as any).category_icon ||
    (product as any).category_logo ||
    product.category?.logo ||
    null;
  const categoryIcon = getImageUrl(rawCatIcon);

  const handleShareProduct = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const success = await shareOrCopyUrl({
      title: product.title,
      text:
        product.short_description ||
        `Check out ${product.title} on ${product.influencer?.name || "our"}'s storefront!`,
      url: productUrl,
    });

    if (success) {
      setCopiedShare(true);
      toast.success("Product link copied!");
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  return (
    <article className="group relative flex flex-col justify-between rounded-none sm:rounded-2xl border border-border bg-card p-3 sm:p-3.5 shadow-2xs transition-all duration-300 hover:border-primary/50 hover:shadow-md cursor-pointer">
      {/* Clickable Overlay covering the entire card */}
      <Link
        href={productUrl}
        className="absolute inset-0 z-10 rounded-none sm:rounded-2xl"
        aria-label={product.title}
      />

      {/* Top Header: Share Button (Top Right, z-20 to stay above link overlay) */}
      <div className="relative z-20 flex items-center justify-end mb-1">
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

      {/* Centered Image Container */}
      <div className="relative aspect-square w-full overflow-hidden flex items-center justify-center p-2 sm:p-2.5">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={product.title}
            fill
            priority={priority}
            quality={75}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 240px"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-muted-foreground/40">
            <LuShoppingCart className="size-8" />
          </div>
        )}
      </div>

      {/* Content: Title, Category (with Logo/Icon), Price */}
      <div className="mt-2 flex flex-col gap-0.5">
        <h3 className="line-clamp-2 text-xs sm:text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
          {product.title}
        </h3>

        {/* Category with Logo / Icon */}
        {categoryName && (
          <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
            {categoryIcon ? (
              <div className="relative size-3.5 shrink-0 overflow-hidden rounded-xs">
                <Image
                  src={categoryIcon}
                  alt={categoryName}
                  width={14}
                  height={14}
                  className="size-3.5 object-contain"
                />
              </div>
            ) : (
              <LuTag className="size-3 text-muted-foreground/70 shrink-0" />
            )}
            <span className="text-[11px] font-medium text-muted-foreground line-clamp-1 leading-normal truncate">
              {categoryName}
            </span>
          </div>
        )}

        {/* Price Row (With Discount & Percentage if applicable) */}
        <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs sm:text-sm font-semibold text-foreground">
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
