import { InfluencerProfile } from "./Influencer";

export type UserRole = "admin" | "influencer";

export interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  avatar: string | null;
  role: UserRole | string;
  profile?: InfluencerProfile;
  email_verified_at: string | null;
  created_at: string;
}
