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

  // Filter out dead/unreachable 3rd party placeholder services and fake example domains to prevent Next.js image 500
  const lower = cleaned.toLowerCase();
  if (
    lower.includes("via.placeholder.com") ||
    lower.includes("placeholder.com") ||
    lower.includes("placehold.it") ||
    lower.includes("placehold.co") ||
    lower.includes("example.com") ||
    lower.includes("example.org") ||
    lower.includes("example.net")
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

/**
 * Validates whether a given URL points to a valid image file.
 * Requires valid image extensions (.png, .jpg, .jpeg, .webp, .svg, .gif, .avif, .bmp, .ico)
 * and explicitly rejects PDFs and document/media links.
 */
export async function validateImageUrl(
  url: string
): Promise<{ valid: boolean; reason?: string }> {
  if (!url || typeof url !== "string") {
    return { valid: false, reason: "Please provide a valid image URL." };
  }

  const trimmed = url.trim();

  // 1. Basic protocol / format check
  if (
    !trimmed.startsWith("http://") &&
    !trimmed.startsWith("https://") &&
    !trimmed.startsWith("data:image/") &&
    !trimmed.startsWith("/user-uploads/")
  ) {
    return {
      valid: false,
      reason:
        "URL must start with https://, http://, or be a valid image path.",
    };
  }

  // 2. Parse pathname to check extension
  try {
    const urlObj = new URL(
      trimmed.startsWith("/") ? `http://localhost${trimmed}` : trimmed
    );
    const pathname = urlObj.pathname.toLowerCase();

    // Explicitly reject PDFs and other non-image document/media files
    const invalidExtensions = [
      ".pdf",
      ".doc",
      ".docx",
      ".xls",
      ".xlsx",
      ".ppt",
      ".pptx",
      ".txt",
      ".zip",
      ".rar",
      ".tar",
      ".gz",
      ".7z",
      ".mp3",
      ".wav",
      ".ogg",
      ".mp4",
      ".mov",
      ".avi",
      ".mkv",
      ".webm",
      ".exe",
      ".apk",
      ".dmg",
      ".json",
      ".xml",
      ".csv",
      ".html",
      ".htm",
      ".php",
      ".js",
      ".css",
      ".ts",
      ".tsx",
    ];

    if (invalidExtensions.some((ext) => pathname.endsWith(ext))) {
      return {
        valid: false,
        reason:
          "This URL is not an image (PDF or document file detected). Only image formats (.png, .jpg, .jpeg, .webp, .svg, .gif, .avif) are allowed.",
      };
    }

    // Validate that it ends with a recognized image extension
    const validImageExtensions = [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".svg",
      ".gif",
      ".avif",
      ".bmp",
      ".ico",
    ];

    const hasValidExtension = validImageExtensions.some((ext) =>
      pathname.endsWith(ext)
    );

    // If it's a data URI, verify it's an image
    if (trimmed.startsWith("data:")) {
      if (!trimmed.startsWith("data:image/")) {
        return {
          valid: false,
          reason: "Data URI must be an image format (data:image/...).",
        };
      }
      return { valid: true };
    }

    // If no standard image extension at the end of pathname, check if from known image CDN or reject
    if (!hasValidExtension) {
      const isKnownImageCdn =
        urlObj.hostname.includes("cloudinary.com") ||
        urlObj.hostname.includes("unsplash.com") ||
        urlObj.hostname.includes("imgur.com") ||
        urlObj.pathname.includes("/image/") ||
        urlObj.pathname.includes("/images/") ||
        urlObj.pathname.includes("/photos/");

      if (!isKnownImageCdn) {
        return {
          valid: false,
          reason:
            "Image URL must end with a valid image format such as .png, .jpg, .jpeg, .webp, .svg, or .gif.",
        };
      }
    }
  } catch {
    return { valid: false, reason: "Invalid URL format." };
  }

  // 3. Pre-test image loading in browser environment to ensure it loads
  if (typeof window !== "undefined") {
    return new Promise((resolve) => {
      const img = new window.Image();
      let timer: ReturnType<typeof setTimeout> | null = null;

      img.onload = () => {
        if (timer) clearTimeout(timer);
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          resolve({ valid: true });
        } else {
          resolve({
            valid: false,
            reason:
              "The image at this URL could not be rendered or has 0 dimensions.",
          });
        }
      };

      img.onerror = () => {
        if (timer) clearTimeout(timer);
        resolve({
          valid: false,
          reason:
            "This URL is not a reachable image link or failed to load. Please check the URL.",
        });
      };

      timer = setTimeout(() => {
        img.src = "";
        const hasValidExt =
          /\.(jpg|jpeg|png|webp|svg|gif|avif|bmp|ico)(\?.*)?$/i.test(trimmed);
        if (hasValidExt) {
          resolve({ valid: true });
        } else {
          resolve({
            valid: false,
            reason:
              "Image load timed out. Please ensure the link is a direct image URL.",
          });
        }
      }, 4000);

      img.src = trimmed;
    });
  }

  return { valid: true };
}
