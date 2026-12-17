import { axiosInstance } from "../config";

// ─── Types ────────────────────────────────────────────────────────

export interface AdminProduct {
  id: number;
  title: string;
  slug: string;
  short_description?: string | null;
  full_description?: string | null;
  description?: string | null;
  review?: string | null;
  price: string;
  discount_price?: string | null;
  coupon_code?: string | null;
  images: (string | null)[];
  store_name?: string | null;
  store_url?: string | null;
  display_order?: number;
  is_active: boolean;
  is_featured: boolean;
  is_trending: boolean;
  created_at: string;
  category_id?: number | null;
  influencer_id?: number;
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

export interface AdminAffiliateLink {
  id: number;
  store_name: string;
  store_logo?: string | null;
  affiliate_url: string;
  is_primary: boolean;
  clicks_count: number;
}

export interface AdminCollection {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  avatar?: string | null;
  cover_image?: string | null;
  display_order: number;
  is_active: boolean;
  products_count?: number;
  products?: AdminProduct[];
  created_at: string;
}

export interface AdminProductsResponse {
  success: boolean;
  message: string;
  data: AdminProduct[] | {
    data: AdminProduct[];
    links?: Record<string, string | null>;
    meta?: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
  };
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface GetAdminProductsParams {
  page?: number;
  per_page?: number;
  search?: string;
  is_active?: boolean;
  is_featured?: boolean;
  is_trending?: boolean;
  influencer_id?: number;
}

// ─── API ──────────────────────────────────────────────────────────

export const getAdminProducts = async (params?: GetAdminProductsParams): Promise<AdminProductsResponse> => {
  const response = await axiosInstance.get("/admin/products", { params });
  return response.data;
};

export const getAdminUserProducts = async (
  userId: number,
  params?: GetAdminProductsParams
): Promise<AdminProductsResponse> => {
  const response = await axiosInstance.get(`/admin/users/${userId}/products`, { params });
  return response.data;
};

export const createAdminUserProduct = async (
  userId: number,
  data: Partial<AdminProduct>
): Promise<{ success: boolean; message: string; data: AdminProduct }> => {
  const response = await axiosInstance.post(`/admin/users/${userId}/products`, data);
  return response.data;
};

export const updateAdminProduct = async (
  productId: number,
  data: Partial<AdminProduct>
): Promise<{ success: boolean; message: string; data: AdminProduct }> => {
  const response = await axiosInstance.put(`/admin/products/${productId}`, data);
  return response.data;
};

export const deleteAdminProduct = async (id: number): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/admin/products/${id}`);
  return response.data;
};

export const bulkDeleteAdminProducts = async (
  ids: number[]
): Promise<{ success: boolean; message: string; data: { deleted_count: number } }> => {
  const response = await axiosInstance.post("/admin/products/bulk-delete", { ids });
  return response.data;
};

export const deleteAllAdminProducts = async (
  influencerId?: number
): Promise<{ success: boolean; message: string; data: { deleted_count: number } }> => {
  const response = await axiosInstance.post("/admin/products/delete-all", {
    ...(influencerId ? { influencer_id: influencerId } : {}),
  });
  return response.data;
};

export const toggleProductFeatured = async (
  productId: number
): Promise<{ success: boolean; message: string; data: AdminProduct }> => {
  const response = await axiosInstance.post(`/admin/products/${productId}/toggle-featured`);
  return response.data;
};

export const toggleProductTrending = async (
  productId: number
): Promise<{ success: boolean; message: string; data: AdminProduct }> => {
  const response = await axiosInstance.post(`/admin/products/${productId}/toggle-trending`);
  return response.data;
};

export const toggleProductActive = async (
  productId: number
): Promise<{ success: boolean; message: string; data: AdminProduct }> => {
  const response = await axiosInstance.post(`/admin/products/${productId}/toggle-active`);
  return response.data;
};

export const getProductAffiliateLinks = async (
  productId: number
): Promise<{ success: boolean; message: string; data: AdminAffiliateLink[] }> => {
  const response = await axiosInstance.get(`/admin/products/${productId}/affiliate-links`);
  return response.data;
};

export const updateAffiliateLink = async (
  linkId: number,
  data: Partial<AdminAffiliateLink>
): Promise<{ success: boolean; message: string; data: AdminAffiliateLink }> => {
  const response = await axiosInstance.put(`/admin/affiliate-links/${linkId}`, data);
  return response.data;
};

export const deleteAffiliateLink = async (
  linkId: number
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/admin/affiliate-links/${linkId}`);
  return response.data;
};

export const createAffiliateLink = async (
  productId: number,
  data: { store_name: string; store_logo?: string; affiliate_url: string; is_primary?: boolean }
): Promise<{ success: boolean; message: string; data: AdminAffiliateLink }> => {
  const response = await axiosInstance.post(`/admin/products/${productId}/affiliate-links`, data);
  return response.data;
};

export const getAdminUserCollections = async (
  userId: number
): Promise<{ success: boolean; message: string; data: AdminCollection[] }> => {
  const response = await axiosInstance.get(`/admin/users/${userId}/collections`);
  return response.data;
};

export const createAdminUserCollection = async (
  userId: number,
  data: { name: string; slug?: string; description?: string; avatar?: string | null; cover_image?: string | null; is_active?: boolean }
): Promise<{ success: boolean; message: string; data: AdminCollection }> => {
  const response = await axiosInstance.post(`/admin/users/${userId}/collections`, data);
  return response.data;
};

export const updateAdminCollection = async (
  collectionId: number,
  data: { name?: string; slug?: string; description?: string; avatar?: string | null; cover_image?: string | null; is_active?: boolean; display_order?: number }
): Promise<{ success: boolean; message: string; data: AdminCollection }> => {
  const response = await axiosInstance.put(`/admin/collections/${collectionId}`, data);
  return response.data;
};

export const deleteAdminCollection = async (
  collectionId: number
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/admin/collections/${collectionId}`);
  return response.data;
};

export const addProductsToCollection = async (
  collectionId: number,
  productIds: number[]
): Promise<{ success: boolean; message: string; data: AdminCollection }> => {
  const response = await axiosInstance.post(`/admin/collections/${collectionId}/products`, {
    product_ids: productIds,
  });
  return response.data;
};

export const removeProductFromCollection = async (
  collectionId: number,
  productId: number
): Promise<{ success: boolean; message: string; data: AdminCollection }> => {
  const response = await axiosInstance.delete(
    `/admin/collections/${collectionId}/products/${productId}`
  );
  return response.data;
};

export const reorderCollectionProducts = async (
  collectionId: number,
  orders: { product_id: number; display_order: number }[]
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.post(`/admin/collections/${collectionId}/reorder`, {
    orders,
  });
  return response.data;
};

export const getAdminCollectionDetail = async (
  collectionId: number
): Promise<{ success: boolean; message: string; data: AdminCollection }> => {
  const response = await axiosInstance.get(`/public/collections/${collectionId}`);
  return response.data;
};

export const reorderAdminUserProducts = async (
  userId: number,
  orders: { id: number; display_order: number }[]
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.post(`/admin/users/${userId}/products/reorder`, {
    orders,
  });
  return response.data;
};

export const reorderAdminProducts = async (
  orders: { id: number; display_order: number }[]
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.post("/admin/products/reorder", {
    orders,
  });
  return response.data;
};

export interface AdminCollectionsResponse {
  success: boolean;
  message: string;
  data:
    | AdminCollection[]
    | {
        data: AdminCollection[];
        meta?: {
          current_page: number;
          last_page: number;
          per_page: number;
          total: number;
        };
      };
}

export const getAdminCollections = async (params?: {
  page?: number;
  per_page?: number;
  search?: string;
  influencer_id?: number;
}): Promise<AdminCollectionsResponse> => {
  const response = await axiosInstance.get("/admin/collections", { params });
  return response.data;
};

export const getAdminCollection = async (
  collectionId: number
): Promise<{ success: boolean; message: string; data: AdminCollection & { influencer?: { id: number; name: string; username: string; avatar: string | null } } }> => {
  const response = await axiosInstance.get(`/admin/collections/${collectionId}`);
  return response.data;
};
