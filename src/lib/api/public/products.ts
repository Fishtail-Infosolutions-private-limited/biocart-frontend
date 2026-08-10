import { axiosInstance } from "../config";
import { Product, Category } from "@/lib/types";

export interface PublicProductsResponse {
  success: boolean;
  message: string;
  data: {
    current_page: number;
    data: Product[];
    last_page: number;
    per_page: number;
    total: number;
  };
}

export const getPublicProducts = async (params?: {
  search?: string;
  category_id?: number | string;
  page?: number;
  per_page?: number;
}): Promise<PublicProductsResponse> => {
  const response = await axiosInstance.get<PublicProductsResponse>("/products", {
    params,
  });
  return response.data;
};

export interface PublicCategoriesResponse {
  success: boolean;
  message: string;
  data: Category[];
}

export interface PublicSingleCategoryResponse {
  success: boolean;
  message: string;
  data: Category;
}

export const getPublicCategories = async (): Promise<PublicCategoriesResponse> => {
  const response = await axiosInstance.get<PublicCategoriesResponse>("/categories");
  return response.data;
};

export const getPublicCategory = async (
  idOrSlug: string | number
): Promise<PublicSingleCategoryResponse> => {
  const response = await axiosInstance.get<PublicSingleCategoryResponse>(
    `/categories/${idOrSlug}`
  );
  return response.data;
};
