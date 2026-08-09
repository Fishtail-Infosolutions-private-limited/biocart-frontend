import { StorefrontResponse } from "@/lib/types";
import { axiosInstance } from "../config";

export const influencerHome = async (data: {
  username: string;
}): Promise<StorefrontResponse> => {
  const response = await axiosInstance.get<StorefrontResponse>(
    "/influencers/" + data.username,
  );
  return response.data;
};
