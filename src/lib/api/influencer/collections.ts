import { axiosInstance } from "../config";
import { Collection } from "@/lib/types";

export interface PaginatedCollectionResponse {
  success: boolean;
  message: string;
  data: Collection[];
  meta?: {
    current_page: number;
    total: number;
  };
}

export interface SingleCollectionResponse {
  success: boolean;
  message: string;
  data: Collection;
}

export const getMyCollections = async (
  page = 1,
  per_page = 20
): Promise<PaginatedCollectionResponse> => {
  const response = await axiosInstance.get<PaginatedCollectionResponse>(
    `/collections?page=${page}&per_page=${per_page}`
  );
  return response.data;
};

export const createCollection = async (
  data: Record<string, unknown>
): Promise<SingleCollectionResponse> => {
  const response = await axiosInstance.post<SingleCollectionResponse>(
    "/collections",
    data
  );
  return response.data;
};

export const getCollection = async (
  id: number
): Promise<SingleCollectionResponse> => {
  const response = await axiosInstance.get<SingleCollectionResponse>(
    `/collections/${id}`
  );
  return response.data;
};

export const updateCollection = async (
  id: number,
  data: Record<string, unknown>
): Promise<SingleCollectionResponse> => {
  const response = await axiosInstance.put<SingleCollectionResponse>(
    `/collections/${id}`,
    data
  );
  return response.data;
};

export const deleteCollection = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/collections/${id}`);
  return response.data;
};

export const addProductsToCollection = async (
  id: number,
  product_ids: number[]
): Promise<SingleCollectionResponse> => {
  const response = await axiosInstance.post<SingleCollectionResponse>(
    `/collections/${id}/products`,
    { product_ids }
  );
  return response.data;
};

export const removeProductFromCollection = async (
  collectionId: number,
  productId: number
): Promise<SingleCollectionResponse> => {
  const response = await axiosInstance.delete<SingleCollectionResponse>(
    `/collections/${collectionId}/products/${productId}`
  );
  return response.data;
};

export const reorderCollectionProducts = async (
  id: number,
  orders: { product_id: number; display_order: number }[]
): Promise<SingleCollectionResponse> => {
  const response = await axiosInstance.post<SingleCollectionResponse>(`/collections/${id}/reorder`, {
    orders,
  });
  return response.data;
};
