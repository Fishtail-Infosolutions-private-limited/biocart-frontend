import { StorefrontResponse, Product } from "@/lib/types";
import { axiosInstance } from "../config";

export interface PublicCollectionItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  avatar?: string | null;
  cover_image?: string | null;
  display_order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  influencer?: {
    id: number;
    name: string;
    username: string;
    avatar: string | null;
    profile?: {
      bio?: string | null;
      category?: string | null;
      contact_email?: string | null;
      social_links?: Record<string, string> | null;
      cover_image?: string | null;
    };
  };
  products?: Product[];
}

export interface PublicCollectionsResponse {
  success: boolean;
  message: string;
  data: PublicCollectionItem[] | { data: PublicCollectionItem[] };
}

export interface SinglePublicCollectionResponse {
  success: boolean;
  message: string;
  data: PublicCollectionItem;
}

export const influencerHome = async (data: {
  username: string;
  page?: number;
}): Promise<StorefrontResponse> => {
  try {
    const response = await axiosInstance.get<StorefrontResponse>(
      `/influencers/${data.username}/profile`,
      {
        params: { page: data.page || 1 },
      }
    );
    return response.data;
  } catch (err: any) {
    // Fallback if backend does not use /profile sub-path
    if (err?.response?.status === 404) {
      const fallback = await axiosInstance.get<StorefrontResponse>(
        `/influencers/${data.username}`,
        {
          params: { page: data.page || 1 },
        }
      );
      return fallback.data;
    }
    throw err;
  }
};

/**
 * Public: Get featured products for an influencer
 * GET /api/influencers/{username}/featured
 */
export const getInfluencerFeatured = async (
  username: string
): Promise<StorefrontResponse> => {
  const response = await axiosInstance.get<StorefrontResponse>(
    `/influencers/${username}/featured`
  );
  return response.data;
};

/**
 * Public: Get trending products for an influencer
 * GET /api/influencers/{username}/trending
 */
export const getInfluencerTrending = async (
  username: string
): Promise<StorefrontResponse> => {
  const response = await axiosInstance.get<StorefrontResponse>(
    `/influencers/${username}/trending`
  );
  return response.data;
};

/**
 * Public: Get collections for an influencer
 * GET /api/public/collections?username={username} or /api/influencers/{username}/collections
 */
export const getPublicCollections = async (
  username: string
): Promise<PublicCollectionsResponse> => {
  try {
    const response = await axiosInstance.get<PublicCollectionsResponse>(
      "/public/collections",
      {
        params: { username },
      }
    );
    return response.data;
  } catch {
    const fallback = await axiosInstance.get<PublicCollectionsResponse>(
      `/influencers/${username}/collections`
    );
    return fallback.data;
  }
};

/**
 * Public: Search products for an influencer
 * GET /api/influencers/{username}/search?q={q}&page={page}&per_page={per_page}
 */
export const searchInfluencerProducts = async (params: {
  username: string;
  q: string;
  page?: number;
  per_page?: number;
}): Promise<StorefrontResponse> => {
  const response = await axiosInstance.get<StorefrontResponse>(
    `/influencers/${params.username}/search`,
    {
      params: {
        q: params.q,
        page: params.page || 1,
        per_page: params.per_page || 12,
      },
    }
  );
  return response.data;
};

/**
 * Public: Get single collection with its products
 * GET /api/public/collections/{id}
 */
export const getPublicCollection = async (
  id: number | string
): Promise<SinglePublicCollectionResponse> => {
  const response = await axiosInstance.get<SinglePublicCollectionResponse>(
    `/public/collections/${id}`
  );
  return response.data;
};

/**
 * Public: Get single collection by slug with its products
 * GET /api/public/collections/slug/{slug}
 */
export const getPublicCollectionBySlug = async (
  slug: string
): Promise<SinglePublicCollectionResponse> => {
  const response = await axiosInstance.get<SinglePublicCollectionResponse>(
    `/public/collections/slug/${encodeURIComponent(slug)}`
  );
  return response.data;
};
