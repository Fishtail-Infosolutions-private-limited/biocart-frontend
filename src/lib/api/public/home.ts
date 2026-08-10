import { HomepageResponse } from "@/lib/types";
import { axiosInstance } from "../config";

export const getHomepageData = async (): Promise<HomepageResponse> => {
  const response = await axiosInstance.get<HomepageResponse>("/home");
  return response.data;
};
