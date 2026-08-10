import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const role = request.cookies.get("user_role")?.value;
  const { pathname } = request.nextUrl;

  // Google callback & Email verification — always allow through
  if (
    pathname.startsWith("/auth/google/callback") ||
    pathname.startsWith("/email/verify")
  ) {
    return NextResponse.next();
  }

  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAdminRoute = pathname.startsWith("/admin");

  // 1. Unauthenticated users trying to access protected routes
  if (!token) {
    if (isDashboardRoute || isAdminRoute) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 2. Authenticated users trying to access login/register (redirect to their dashboard)
  if (pathname === "/login" || pathname === "/register") {
    const destination = role === "admin" ? "/admin" : "/dashboard";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  // 3. Non-admin users (influencer/user) trying to access /admin/*
  if (isAdminRoute && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 4. Admin users trying to access /dashboard/* — redirect to /admin
  if (isDashboardRoute && role === "admin") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/auth/google/callback",
    "/email/verify/:path*",
  ],
};
