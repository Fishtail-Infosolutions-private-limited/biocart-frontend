import { axiosInstance } from "../config";

// ─── Types ────────────────────────────────────────────────────────

export interface AdminProduct {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  price: string;
  images: (string | null)[];
  store_name: string | null;
  store_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  is_trending: boolean;
  created_at: string;
  influencer?: {
    id: number;
    name: string;
    username: string;
    avatar: string | null;
  };
  category?: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface AdminProductsResponse {
  success: boolean;
  message: string;
  data: AdminProduct[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

// ─── API ──────────────────────────────────────────────────────────

export interface GetAdminProductsParams {
  page?: number;
  per_page?: number;
  search?: string;
  is_active?: boolean;
  influencer_id?: number;
}

export const getAdminProducts = async (params?: GetAdminProductsParams): Promise<AdminProductsResponse> => {
  const response = await axiosInstance.get("/admin/products", { params });
  return response.data;
};

export const deleteAdminProduct = async (id: number): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/admin/products/${id}`);
  return response.data;
};
