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

// ─── API Functions ────────────────────────────────────────────────

export const getCategories = async (): Promise<CategoryListResponse> => {
  const response = await axiosInstance.get<CategoryListResponse>("/categories");
  return response.data;
};

export const getCategory = async (id: number): Promise<SingleCategoryResponse> => {
  const response = await axiosInstance.get<SingleCategoryResponse>(`/categories/${id}`);
  return response.data;
};

export const createCategory = async (
  data: CreateCategoryData
): Promise<SingleCategoryResponse> => {
  const response = await axiosInstance.post<SingleCategoryResponse>("/categories", data);
  return response.data;
};

export const updateCategory = async (
  id: number,
  data: UpdateCategoryData
): Promise<SingleCategoryResponse> => {
  const response = await axiosInstance.put<SingleCategoryResponse>(`/categories/${id}`, data);
  return response.data;
};

export const deleteCategory = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/categories/${id}`);
  return response.data;
};
