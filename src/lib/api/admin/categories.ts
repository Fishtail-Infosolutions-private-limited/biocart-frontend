import { axiosInstance } from "../config";

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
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

// ─── Admin Categories API Functions ────────────────────────────────────────

/**
 * 1. LIST CATEGORIES
 * GET /api/admin/categories
 */
export const getCategories = async (): Promise<CategoryListResponse> => {
  const response = await axiosInstance.get<CategoryListResponse>("/admin/categories");
  return response.data;
};

/**
 * 3. VIEW CATEGORY
 * GET /api/admin/categories/{id}
 */
export const getCategory = async (id: number): Promise<SingleCategoryResponse> => {
  const response = await axiosInstance.get<SingleCategoryResponse>(`/admin/categories/${id}`);
  return response.data;
};

/**
 * 2. CREATE CATEGORY
 * POST /api/admin/categories
 */
export const createCategory = async (
  data: CreateCategoryData
): Promise<SingleCategoryResponse> => {
  const response = await axiosInstance.post<SingleCategoryResponse>("/admin/categories", data);
  return response.data;
};

/**
 * 4. UPDATE CATEGORY
 * PUT /api/admin/categories/{id}
 */
export const updateCategory = async (
  id: number,
  data: UpdateCategoryData
): Promise<SingleCategoryResponse> => {
  const response = await axiosInstance.put<SingleCategoryResponse>(`/admin/categories/${id}`, data);
  return response.data;
};

/**
 * 5. DELETE CATEGORY
 * DELETE /api/admin/categories/{id}
 */
export const deleteCategory = async (
  id: number
): Promise<{ success: boolean; message: string; data?: null }> => {
  const response = await axiosInstance.delete<{ success: boolean; message: string; data?: null }>(
    `/admin/categories/${id}`
  );
  return response.data;
};
