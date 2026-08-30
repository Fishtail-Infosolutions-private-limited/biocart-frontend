export interface Product {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  review: string;
  images: (string | null)[];
  price: string;
  discount_price: string | null;
  coupon_code: string | null;
  category_id?: number | null;
  category?: ProductCategory | null;
  category_name?: string | null;
  display_order: number;
  is_featured: boolean;
  is_trending: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  affiliate_links?: AffiliateLink[];
  influencer?: {
    id: number;
    name: string;
    username: string;
    avatar: string | null;
  } | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
}

export interface AffiliateLink {
  id: number;
  store_name: string;
  store_logo: string | null;
  affiliate_url: string;
  is_primary: boolean;
  clicks_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  icon?: string | null;
  logo?: string | null;
}

export interface SingleProduct extends Product {
  affiliate_links?: AffiliateLink[];
  category?: ProductCategory | null;
  influencer?: {
    id: number;
    name: string;
    username: string;
    avatar: string | null;
  } | null;
}

export interface SingleProductResponse {
  success: boolean;
  message: string;
  data: SingleProduct;
}
