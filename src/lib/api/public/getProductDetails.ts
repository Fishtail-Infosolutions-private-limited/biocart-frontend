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

export const getProductDetails = async (
  idOrSlug: string | number
): Promise<SingleProductResponse> => {
  const response = await axiosInstance.get<SingleProductResponse>(
    `/products/${idOrSlug}`
  );
  return response.data;
};
