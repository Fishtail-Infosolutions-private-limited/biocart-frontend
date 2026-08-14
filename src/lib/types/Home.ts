export interface Banner {
  id: number;
  title: string;
  image_url: string;
  link_url: string | null;
  position?: string;
  display_order?: number;
  is_active?: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface TopInfluencer {
  id: number;
  name: string;
  username: string;
  avatar: string | null;
  clicks_count: number;
  bio?: string | null;
  category?: string | null;
}

export interface HomeProduct {
  id: number;
  title: string;
  slug: string;
  price: string;
  images: (string | null)[];
  clicks_count?: number;
  category?: {
    id: number;
    name: string;
    slug: string;
  } | null;
  influencer?: {
    id: number;
    name: string;
    username: string;
    avatar: string | null;
  } | null;
}

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  icon?: string | null;
}

export interface HomepageStats {
  total_influencers: number;
  total_products: number;
  total_clicks: number;
  total_users: number;
}

export interface HomepageData {
  banners: Banner[];
  top_influencers: TopInfluencer[];
  trending_products: HomeProduct[];
  featured_products: HomeProduct[];
  categories?: CategoryItem[];
  stats?: HomepageStats;
}

export interface HomepageResponse {
  success: boolean;
  message: string;
  data: HomepageData;
}
