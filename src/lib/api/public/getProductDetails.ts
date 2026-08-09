import { SingleProductResponse } from "@/lib/types";
import { axiosInstance } from "../config";

export const getProductDetails = async (
  idOrSlug: string | number
): Promise<SingleProductResponse> => {
  const response = await axiosInstance.get<SingleProductResponse>(
    `/products/${idOrSlug}`
  );
  return response.data;
};
