import { StorefrontResponse } from "@/lib/types";
import { axiosInstance } from "../config";

export const influencerHome = async (data: {
  username: string;
  page?: number;
}): Promise<StorefrontResponse> => {
  const response = await axiosInstance.get<StorefrontResponse>(
    `/influencers/${data.username}`,
    {
      params: { page: data.page || 1 },
    }
  );
  return response.data;
};

export const getInfluencerPublicCollections = async (username: string) => {
  try {
    const response = await axiosInstance.get(`/influencers/${username}/collections`);
    return response.data;
  } catch {
    return { success: false, data: [] };
  }
};
