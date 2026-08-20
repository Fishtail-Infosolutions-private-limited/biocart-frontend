import { axiosInstance } from "../config";
import { Product } from "@/lib/types";

export interface SearchInfluencerItem {
  id: number;
  name: string;
  username: string;
  avatar: string | null;
}

export interface SearchCategoryItem {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
}

export interface SearchInfluencerMeta {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from?: number;
  to?: number;
}

export interface SearchResponseData {
  influencers:
    | SearchInfluencerItem[]
    | {
        data: SearchInfluencerItem[];
        links?: Record<string, unknown>;
        meta?: Record<string, unknown>;
      };
  categories: SearchCategoryItem[];
  products:
    | Product[]
    | {
        data: Product[];
        links?: Record<string, unknown>;
        meta?: Record<string, unknown>;
      };
  meta?: {
    product_total: number;
    product_per_page: number;
    product_current_page: number;
    product_last_page: number;
  };
  influencer_meta?: SearchInfluencerMeta;
  filters?: Record<string, unknown>;
}

export interface SearchApiResponse {
  success: boolean;
  message: string;
  data: SearchResponseData;
}

export interface SearchParams {
  q?: string;
  type?: "all" | "influencer" | "product" | "category";
  limit?: number;
  per_page?: number;
  page?: number;
  category_id?: number | string;
  featured?: boolean;
  trending?: boolean;
  min_price?: number | string;
  max_price?: number | string;
  sort?: "relevance" | "trending" | "featured" | "price_asc" | "price_desc";
}

export const getSearchResults = async (
  params?: SearchParams
): Promise<SearchApiResponse> => {
  const response = await axiosInstance.get<SearchApiResponse>("/search", {
    params,
  });
  return response.data;
};
