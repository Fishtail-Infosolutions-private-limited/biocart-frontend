import { useAuthStore } from "@/lib/store";
import type { UserRole } from "@/lib/rbac";

/**
 * Returns true if the current user has the specified role.
 */
export function useHasRole(role: UserRole): boolean {
  const user = useAuthStore((state) => state.user);
  return user?.role === role;
}

/**
 * Returns the current user from the auth store.
 */
export function useCurrentUser() {
  return useAuthStore((state) => state.user);
}

/**
 * Returns true if the current user is authenticated.
 */
export function useIsAuthenticated() {
  return useAuthStore((state) => state.isAuthenticated);
}
