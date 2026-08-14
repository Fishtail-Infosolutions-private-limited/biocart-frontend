import { axiosInstance } from "../config";

export interface Banner {
  id: number;
  title: string;
  image_url: string;
  link_url?: string | null;
  position?: string | null;
  display_order?: number;
  is_active: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface BannersResponse {
  success: boolean;
  message: string;
  data: Banner[];
}

export interface CreateBannerData {
  title: string;
  image_url: string;
  link_url?: string | null;
  position?: string | null;
  display_order?: number;
  is_active?: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface UpdateBannerData {
  title?: string;
  image_url?: string;
  link_url?: string | null;
  position?: string | null;
  display_order?: number;
  is_active?: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}

export const getBanners = async (): Promise<BannersResponse> => {
  try {
    const response = await axiosInstance.get<BannersResponse>("/admin/banners");
    return response.data;
  } catch {
    const response = await axiosInstance.get<BannersResponse>("/banners");
    return response.data;
  }
};

export const createBanner = async (
  data: CreateBannerData
): Promise<{ success: boolean; message: string; data: Banner }> => {
  try {
    const response = await axiosInstance.post("/admin/banners", data);
    return response.data;
  } catch {
    const response = await axiosInstance.post("/banners", data);
    return response.data;
  }
};

export const updateBanner = async (
  id: number,
  data: UpdateBannerData
): Promise<{ success: boolean; message: string; data: Banner }> => {
  try {
    const response = await axiosInstance.put(`/admin/banners/${id}`, data);
    return response.data;
  } catch {
    const response = await axiosInstance.put(`/banners/${id}`, data);
    return response.data;
  }
};

export const deleteBanner = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await axiosInstance.delete(`/admin/banners/${id}`);
    return response.data;
  } catch {
    const response = await axiosInstance.delete(`/banners/${id}`);
    return response.data;
  }
};
