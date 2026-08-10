import { User } from "@/lib/types";

export type UserRole = "admin" | "influencer";

/**
 * Returns the dashboard path for a given role.
 */
export function getDashboardPath(role?: string): string {
  return role === "admin" ? "/admin" : "/dashboard";
}

/**
 * Checks if a user has a specific role.
 */
export function hasRole(user: User | null, role: UserRole): boolean {
  return user?.role === role;
}

/**
 * Returns true if user has admin privileges.
 */
export function isAdmin(user: User | null): boolean {
  return hasRole(user, "admin");
}

/**
 * Returns true if user has influencer role.
 */
export function isInfluencer(user: User | null): boolean {
  return hasRole(user, "influencer");
}

/**
 * Returns true if user can manage other users (admin only).
 */
export function canManageUsers(user: User | null): boolean {
  return isAdmin(user);
}

/**
 * Returns true if user can manage platform settings (admin only).
 */
export function canManagePlatform(user: User | null): boolean {
  return isAdmin(user);
}
