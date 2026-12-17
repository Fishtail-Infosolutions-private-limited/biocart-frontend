import { Product } from "./Product";

export interface StorefrontResponse {
  success: boolean;
  message: string;
  data: StorefrontData;
}

export interface StorefrontCollection {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
}

export interface StorefrontData {
  influencer: Influencer;
  featured_products: Product[];
  trending_products?: Product[];
  products:
    | Product[]
    | {
        data: Product[];
        links?: {
          first?: string;
          last?: string;
          prev?: string | null;
          next?: string | null;
        };
        meta?: {
          current_page: number;
          from?: number;
          last_page: number;
          per_page: number;
          total: number;
        };
      };
  collections?: StorefrontCollection[];
}

export interface Influencer {
  id: number;
  name: string;
  email: string;
  username: string;
  avatar: string | null;
  role: string;
  profile: InfluencerProfile;
  email_verified_at: string | null;
  created_at: string;
}

export interface InfluencerProfile {
  bio: string | null;
  category: string | null;
  contact_email: string | null;
  social_links: Record<string, string> | null;
  cover_image: string | null;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  avatar?: string | null;
  cover_image?: string | null;
  display_order: number;
  is_active: boolean;
  products?: Product[];
  created_at: string;
  updated_at?: string;
}

export interface AnalyticsSummary {
  total_clicks: number;
  unique_visitors: number;
  click_through_rate: string;
  average_clicks_per_day: number;
  store_performance: { store_name: string; total_clicks: number }[];
  date_range: { start: string; end: string; days: number };
}

export interface DailyAnalytics {
  date: string;
  total_clicks: number;
}

export interface ProductAnalytics {
  id: number;
  title: string;
  slug: string;
  price: string;
  images: (string | null)[];
  total_clicks: number;
}

export interface StoreAnalytics {
  store_name: string;
  total_clicks: number;
  unique_visitors: number;
}

export interface CountryAnalytics {
  country: string;
  total_clicks: number;
}

export interface DeviceAnalytics {
  device: string;
  browser: string;
  os: string;
  platform: string;
  total_clicks: number;
}
