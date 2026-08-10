import { axiosInstance } from "../config";

// ─── Types ────────────────────────────────────────────────────────

export interface AdminOverview {
  total_users: number;
  total_influencers: number;
  total_admins: number;
  total_products: number;
  active_products: number;
  featured_products: number;
  total_clicks: number;
  recent_clicks: number;
  unique_visitors: number;
  recent_registrations: number;
}

export interface TopInfluencer {
  id: number;
  name: string;
  username: string;
  avatar: string | null;
  clicks_count: number;
}

export interface TopProduct {
  id: number;
  title: string;
  price: string;
  images: (string | null)[];
  clicks_count: number;
}

export interface RecentActivity {
  id: number;
  ip_address: string;
  country: string | null;
  created_at: string;
  user: { id: number; name: string; username: string } | null;
  product: { id: number; title: string } | null;
}

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  data: {
    overview: AdminOverview;
    top_influencers: TopInfluencer[];
    top_products: TopProduct[];
    recent_activity: RecentActivity[];
    date_range: { start: string; end: string; days: number };
  };
}

// ─── API ──────────────────────────────────────────────────────────

export const getAdminDashboard = async (days = 30): Promise<AdminDashboardResponse> => {
  const response = await axiosInstance.get<AdminDashboardResponse>(`/admin/dashboard?days=${days}`);
  return response.data;
};
