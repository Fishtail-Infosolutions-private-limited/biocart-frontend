import { axiosInstance } from "../config";

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
  products_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryListResponse {
  success: boolean;
  message: string;
  data: Category[];
}

export interface SingleCategoryResponse {
  success: boolean;
  message: string;
  data: Category;
}

export interface CreateCategoryData {
  name: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
}

export interface UpdateCategoryData {
  name?: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
}

// ─── Category API Functions ────────────────────────────────────────

/**
 * 1. LIST CATEGORIES
 * GET /api/categories
 */
export const getCategories = async (): Promise<CategoryListResponse> => {
  try {
    const response = await axiosInstance.get<CategoryListResponse>("/categories");
    return response.data;
  } catch (error: any) {
    // Fallback to /admin/categories if /categories errors
    if (error.response?.status === 404) {
      const fallback = await axiosInstance.get<CategoryListResponse>("/admin/categories");
      return fallback.data;
    }
    throw error;
  }
};

/**
 * 2. VIEW CATEGORY
 * GET /api/categories/{id}
 */
export const getCategory = async (id: number): Promise<SingleCategoryResponse> => {
  try {
    const response = await axiosInstance.get<SingleCategoryResponse>(`/categories/${id}`);
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      const fallback = await axiosInstance.get<SingleCategoryResponse>(`/admin/categories/${id}`);
      return fallback.data;
    }
    throw error;
  }
};

/**
 * 3. CREATE CATEGORY
 * POST /api/categories or POST /api/admin/categories
 */
export const createCategory = async (
  data: CreateCategoryData
): Promise<SingleCategoryResponse> => {
  try {
    const response = await axiosInstance.post<SingleCategoryResponse>("/categories", data);
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404 || error.response?.status === 405) {
      const fallback = await axiosInstance.post<SingleCategoryResponse>("/admin/categories", data);
      return fallback.data;
    }
    throw error;
  }
};

/**
 * 4. UPDATE CATEGORY
 * PUT /api/categories/{id} or PUT /api/admin/categories/{id}
 */
export const updateCategory = async (
  id: number,
  data: UpdateCategoryData
): Promise<SingleCategoryResponse> => {
  try {
    const response = await axiosInstance.put<SingleCategoryResponse>(`/categories/${id}`, data);
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404 || error.response?.status === 405) {
      const fallback = await axiosInstance.put<SingleCategoryResponse>(`/admin/categories/${id}`, data);
      return fallback.data;
    }
    throw error;
  }
};

/**
 * 5. DELETE CATEGORY
 * DELETE /api/categories/{id} or DELETE /api/admin/categories/{id}
 */
export const deleteCategory = async (
  id: number
): Promise<{ success: boolean; message: string; data?: null }> => {
  try {
    const response = await axiosInstance.delete<{ success: boolean; message: string; data?: null }>(
      `/categories/${id}`
    );
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404 || error.response?.status === 405) {
      const fallback = await axiosInstance.delete<{ success: boolean; message: string; data?: null }>(
        `/admin/categories/${id}`
      );
      return fallback.data;
    }
    throw error;
  }
};
