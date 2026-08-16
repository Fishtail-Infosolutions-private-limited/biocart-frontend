import { StorefrontResponse, Product } from "@/lib/types";
import { axiosInstance } from "../config";

export interface PublicCollectionItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  display_order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  influencer?: {
    id: number;
    name: string;
    username: string;
    avatar: string | null;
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
  const response = await axiosInstance.get<StorefrontResponse>(
    `/influencers/${data.username}`,
    {
      params: { page: data.page || 1 },
    }
  );
  return response.data;
};

/**
 * Public: Get collections for an influencer
 * GET /api/public/collections?username={username}
 */
export const getPublicCollections = async (
  username: string
): Promise<PublicCollectionsResponse> => {
  const response = await axiosInstance.get<PublicCollectionsResponse>(
    "/public/collections",
    {
      params: { username },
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
