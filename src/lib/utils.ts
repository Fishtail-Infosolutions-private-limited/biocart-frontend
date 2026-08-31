import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export * from "./utils/clipboard";
export * from "./utils/image";

/**
 * Generates SEO-friendly product URLs using the product slug.
 * Example: `/products/sit-qui-dolores-6a741ce0c22de`
 */
export function getProductUrl(product: {
  id: number | string;
  slug?: string | null;
}): string {
  if (product.slug) {
    return `/products/${product.slug}`;
  }
  return `/products/${product.id}`;
}
