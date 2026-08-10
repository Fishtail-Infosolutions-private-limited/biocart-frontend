"use client";

import { useAuthStore } from "@/lib/store";
import type { UserRole } from "@/lib/rbac";

interface RoleGuardProps {
  /** Role(s) that are allowed to see the children. */
  roles: UserRole | UserRole[];
  /** Content to render if user has the correct role. */
  children: React.ReactNode;
  /** Optional fallback if role does not match. Defaults to null (nothing). */
  fallback?: React.ReactNode;
}

/**
 * Conditionally renders children based on the current user's role.
 * Usage: <RoleGuard roles="admin">Admin-only content</RoleGuard>
 *        <RoleGuard roles={["admin", "influencer"]}>Both roles</RoleGuard>
 */
export function RoleGuard({ roles, children, fallback = null }: RoleGuardProps) {
  const user = useAuthStore((state) => state.user);
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  if (!user || !allowedRoles.includes(user.role as UserRole)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

export default RoleGuard;
