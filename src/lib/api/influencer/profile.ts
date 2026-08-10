import { axiosInstance } from "../config";
import { Influencer } from "@/lib/types";

export interface InfluencerProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: Influencer;
  };
}

export const getInfluencerProfile = async (): Promise<InfluencerProfileResponse> => {
  const response = await axiosInstance.get<InfluencerProfileResponse>("/profile");
  return response.data;
};

// Also export getProfile as alias for backward compatibility
export const getProfile = getInfluencerProfile;

export const updateProfile = async (
  data: Record<string, unknown>
): Promise<InfluencerProfileResponse> => {
  const response = await axiosInstance.put<InfluencerProfileResponse>("/profile", data);
  return response.data;
};
