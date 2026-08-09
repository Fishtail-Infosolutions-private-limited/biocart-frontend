import { Product } from "./Product";

export interface StorefrontResponse {
  success: boolean;
  message: string;
  data: StorefrontData;
}

export interface StorefrontData {
  influencer: Influencer;
  featured_products: Product[];
  products: Product[];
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
