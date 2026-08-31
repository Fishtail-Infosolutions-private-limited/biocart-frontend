import type { SyntheticEvent } from "react";

/**
 * Fallback SVG Data URI that works 100% offline with zero external network requests.
 * Prevents ERR_CONNECTION_TIMED_OUT and ECONNRESET from dead placeholder services.
 */
export const FALLBACK_IMAGE_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f1f5f9'/%3E%3Cpath d='M160 180a20 20 0 1 0 0-40 20 20 0 0 0 0 40zm-40 80h160l-50-65-35 45-25-30-50 50z' fill='%2394a3b8'/%3E%3Ctext x='50%25' y='75%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui, sans-serif' font-size='14' font-weight='500' fill='%2394a3b8'%3EImage Not Available%3C/text%3E%3C/svg%3E";

/**
 * Image error handler that replaces broken image URLs with the local SVG data URI
 * and guards against infinite retry loops.
 */
export function handleImageError(
  e: SyntheticEvent<HTMLImageElement, Event>,
  fallbackSrc: string = FALLBACK_IMAGE_DATA_URI
) {
  const target = e.currentTarget;
  if (!target || target.src === fallbackSrc) return;
  target.src = fallbackSrc;
}

/**
 * Normalizes and sanitizes image URLs coming from the backend, seed data, or user uploads.
 * Handles:
 * - Eliminates dead placeholder URLs (e.g. "via.placeholder.com") that trigger ECONNRESET in next/image
 * - Unescapes JSON-escaped slashes (e.g. "\/user-uploads\/1788...webp")
 * - Ensures relative paths start with leading slash (e.g. "/user-uploads/1788...webp")
 * - Preserves valid external URLs (e.g. "https://res.cloudinary.com/...")
 */
export function getImageUrl(src?: string | null): string | null {
  if (!src || typeof src !== "string") return null;

  // Unescape any JSON-escaped slashes (e.g. "\/user-uploads\/...")
  let cleaned = src.replace(/\\/g, "").trim();

  if (!cleaned) return null;

  // Filter out dead/unreachable 3rd party placeholder services to prevent Next.js image 500 ECONNRESET
  const lower = cleaned.toLowerCase();
  if (
    lower.includes("via.placeholder.com") ||
    lower.includes("placeholder.com") ||
    lower.includes("placehold.it") ||
    lower.includes("placehold.co") ||
    lower.includes("example.com/avatar") ||
    lower.includes("example.com/cover") ||
    lower.includes("example.com/logo")
  ) {
    return null;
  }

  // If it's already an absolute URL (http, https, data URL, or blob), return as is
  if (
    cleaned.startsWith("http://") ||
    cleaned.startsWith("https://") ||
    cleaned.startsWith("data:") ||
    cleaned.startsWith("blob:")
  ) {
    return cleaned;
  }

  // Ensure relative URLs start with a leading slash
  if (!cleaned.startsWith("/")) {
    cleaned = `/${cleaned}`;
  }

  return cleaned;
}
