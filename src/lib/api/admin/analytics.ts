import { axiosInstance } from "../config";

// ─── Types ────────────────────────────────────────────────────────

export interface AdminAnalyticsData {
  users: {
    total: number;
    influencers: number;
    admins: number;
    new_in_last_days: number;
  };
  products: {
    total: number;
    active: number;
    featured: number;
    new_in_last_days: number;
  };
  clicks: {
    total: number;
    recent: number;
    unique_visitors: number;
    average_daily: number;
    click_through_rate: string;
  };
  top_stores: { store_name: string; total_clicks: number }[];
  top_countries: { country: string; total_clicks: number }[];
  daily_trends: { date: string; type: string; count: number }[];
  date_range: { start: string; end: string; days: number };
}

export interface AdminAnalyticsResponse {
  success: boolean;
  message: string;
  data: AdminAnalyticsData;
}

export interface ActivityLogsData {
  registrations: { date: string; count: number }[];
  daily_clicks: { date: string; count: number }[];
  new_products: { date: string; count: number }[];
  date_range: { start: string; end: string; days: number };
}

export interface ActivityLogsResponse {
  success: boolean;
  message: string;
  data: ActivityLogsData;
}

// ─── API ──────────────────────────────────────────────────────────

export const getAdminAnalytics = async (days = 30): Promise<AdminAnalyticsResponse> => {
  const response = await axiosInstance.get<AdminAnalyticsResponse>(`/admin/analytics?days=${days}`);
  return response.data;
};

export const getActivityLogs = async (days = 7): Promise<ActivityLogsResponse> => {
  const response = await axiosInstance.get<ActivityLogsResponse>(`/admin/activity-logs?days=${days}`);
  return response.data;
};
