import { axiosInstance } from "../config";
import { Product } from "@/lib/types";

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: {
    current_page: number;
    data: T[];
    links: Record<string, string | null>;
    meta: {
      current_page: number;
      from: number;
      last_page: number;
      per_page: number;
      total: number;
    };
  } | T[];
}

export interface SingleResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface GetMyProductsParams {
  page?: number;
  per_page?: number;
  active?: boolean;
  featured?: boolean;
  trending?: boolean;
}

export const getMyProducts = async (
  params?: GetMyProductsParams | number,
  per_page = 50
): Promise<PaginatedResponse<Product>> => {
  if (typeof params === "number") {
    const response = await axiosInstance.get<PaginatedResponse<Product>>("/my-products", {
      params: { page: params, per_page },
    });
    return response.data;
  }

  const response = await axiosInstance.get<PaginatedResponse<Product>>("/my-products", {
    params: {
      page: 1,
      per_page: 50,
      ...params,
    },
  });
  return response.data;
};

export const createProduct = async (
  data: Record<string, unknown>
): Promise<SingleResponse<Product>> => {
  const response = await axiosInstance.post<SingleResponse<Product>>(
    "/products",
    data
  );
  return response.data;
};

export const updateProduct = async (
  id: number,
  data: Record<string, unknown>
): Promise<SingleResponse<Product>> => {
  const response = await axiosInstance.put<SingleResponse<Product>>(
    `/products/${id}`,
    data
  );
  return response.data;
};

export const deleteProduct = async (
  id: number
): Promise<SingleResponse<null>> => {
  const response = await axiosInstance.delete<SingleResponse<null>>(
    `/products/${id}`
  );
  return response.data;
};

export const bulkDeleteProducts = async (
  ids: number[]
): Promise<SingleResponse<{ deleted_count: number }>> => {
  const response = await axiosInstance.post<SingleResponse<{ deleted_count: number }>>(
    "/products/bulk-delete",
    { ids }
  );
  return response.data;
};

export const deleteAllProducts = async (): Promise<
  SingleResponse<{ deleted_count: number }>
> => {
  const response = await axiosInstance.post<SingleResponse<{ deleted_count: number }>>(
    "/products/delete-all"
  );
  return response.data;
};

export const reorderProducts = async (
  orders: { id: number; display_order: number }[]
): Promise<SingleResponse<null>> => {
  const response = await axiosInstance.post<SingleResponse<null>>(
    "/products/reorder",
    { orders }
  );
  return response.data;
};

export const toggleFeatured = async (
  id: number
): Promise<SingleResponse<Product>> => {
  const response = await axiosInstance.post<SingleResponse<Product>>(
    `/products/${id}/toggle-featured`
  );
  return response.data;
};

export const toggleTrending = async (
  id: number
): Promise<SingleResponse<Product>> => {
  const response = await axiosInstance.post<SingleResponse<Product>>(
    `/products/${id}/toggle-trending`
  );
  return response.data;
};

export const toggleActive = async (
  id: number
): Promise<SingleResponse<Product>> => {
  const response = await axiosInstance.post<SingleResponse<Product>>(
    `/products/${id}/toggle-active`
  );
  return response.data;
};
