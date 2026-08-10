import { axiosInstance } from "../config";
import { AffiliateLink } from "@/lib/types";

export interface AffiliateLinksResponse {
  success: boolean;
  message: string;
  data: AffiliateLink[];
}

export interface SingleAffiliateLinkResponse {
  success: boolean;
  message: string;
  data: AffiliateLink;
}

export const getAffiliateLinks = async (
  productId: number
): Promise<AffiliateLinksResponse> => {
  const response = await axiosInstance.get<AffiliateLinksResponse>(
    `/products/${productId}/affiliate-links`
  );
  return response.data;
};

export const createAffiliateLink = async (
  productId: number,
  data: Record<string, unknown>
): Promise<SingleAffiliateLinkResponse> => {
  const response = await axiosInstance.post<SingleAffiliateLinkResponse>(
    `/products/${productId}/affiliate-links`,
    data
  );
  return response.data;
};

export const updateAffiliateLink = async (
  id: number,
  data: Record<string, unknown>
): Promise<SingleAffiliateLinkResponse> => {
  const response = await axiosInstance.put<SingleAffiliateLinkResponse>(
    `/affiliate-links/${id}`,
    data
  );
  return response.data;
};

export const deleteAffiliateLink = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/affiliate-links/${id}`);
  return response.data;
};
