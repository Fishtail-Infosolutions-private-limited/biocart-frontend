/**
 * Normalizes and sanitizes image URLs coming from the backend or user uploads.
 * Handles:
 * - Backslash-escaped URLs (e.g. "\/user-uploads\/1788...webp")
 * - Relative paths without leading slash (e.g. "user-uploads/1788...webp")
 * - External URLs (e.g. "https://res.cloudinary.com/...")
 */
export function getImageUrl(src?: string | null): string | null {
  if (!src || typeof src !== "string") return null;

  // Unescape any JSON-escaped slashes (e.g. "\/user-uploads\/...")
  let cleaned = src.replace(/\\/g, "").trim();

  if (!cleaned) return null;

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
