import { SingleProductResponse } from "@/lib/types";
import { axiosInstance } from "../config";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/**
 * Generates the tracking URL for a specific affiliate link ID.
 * When clicked, the backend tracks the click and 302 redirects to the target store URL.
 */
export function getClickTrackingUrl(affiliateLinkId: number): string {
  return `${API_BASE}/click/${affiliateLinkId}`;
}

/**
 * Fetches product details by ID or by slug.
 * - Numeric ID: calls `GET /api/products/{id}`
 * - Slug string: calls `GET /api/products/slug/{slug}`
 */
export const getProductDetails = async (
  idOrSlug: string | number
): Promise<SingleProductResponse> => {
  const isNumeric = /^\d+$/.test(String(idOrSlug).trim());
  const endpoint = isNumeric
    ? `/products/${idOrSlug}`
    : `/products/slug/${idOrSlug}`;

  const response = await axiosInstance.get<SingleProductResponse>(endpoint);
  return response.data;
};
