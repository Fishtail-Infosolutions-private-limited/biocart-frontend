import { axiosInstance } from "../config";
import { AdminProduct } from "./products";

// ─── Types ────────────────────────────────────────────────────────

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  username: string;
  avatar: string | null;
  role: string;
  is_active: boolean;
  email_verified_at: string | null;
  created_at: string;
  profile?: {
    bio: string | null;
    category: string | null;
    contact_email: string | null;
    social_links: Record<string, string> | null;
    cover_image: string | null;
  };
  products?: AdminProduct[];
  products_count?: number;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface AdminUsersResponse {
  success: boolean;
  message: string;
  data: AdminUser[];
  meta?: PaginationMeta;
}

export interface AdminUserDetailResponse {
  success: boolean;
  message: string;
  data: AdminUser;
}

export interface CreateInfluencerData {
  name: string;
  email: string;
  username: string;
  password?: string;
  bio?: string;
  category?: string;
  social_links?: Record<string, string>;
  is_active?: boolean;
}

// ─── API ──────────────────────────────────────────────────────────

export interface GetUsersParams {
  page?: number;
  per_page?: number;
  search?: string;
  role?: string;
  is_active?: boolean;
}

export const getUsers = async (params?: GetUsersParams): Promise<AdminUsersResponse> => {
  const response = await axiosInstance.get("/admin/users", { params });
  return response.data;
};

export const getUser = async (id: number): Promise<AdminUserDetailResponse> => {
  const response = await axiosInstance.get(`/admin/users/${id}`);
  return response.data;
};

export const createInfluencer = async (data: CreateInfluencerData): Promise<AdminUserDetailResponse> => {
  const response = await axiosInstance.post("/admin/users/influencer", data);
  return response.data;
};

export const suspendUser = async (id: number, isActive: boolean): Promise<AdminUserDetailResponse> => {
  const response = await axiosInstance.put(`/admin/users/${id}/suspend`, { is_active: isActive });
  return response.data;
};

export const deleteUser = async (id: number): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/admin/users/${id}`);
  return response.data;
};

export const updateUser = async (
  id: number,
  data: Partial<CreateInfluencerData & { avatar?: string; cover_image?: string; contact_email?: string }>
): Promise<AdminUserDetailResponse> => {
  const response = await axiosInstance.put(`/admin/users/${id}`, data);
  return response.data;
};

export const updateUserRole = async (
  id: number,
  role: "admin" | "influencer"
): Promise<AdminUserDetailResponse> => {
  const response = await axiosInstance.put(`/admin/users/${id}/role`, { role });
  return response.data;
};
