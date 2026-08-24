"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuthStore } from "@/lib/store";
import { logout as logoutApi } from "@/lib/api/auth";
import ConfirmModal from "@/components/common/ConfirmModal";
import { toast } from "sonner";
import {
  LuMenu,
  LuX,
  LuSun,
  LuMoon,
  LuArrowRight,
  LuSparkles,
  LuLogOut,
  LuLayoutDashboard,
  LuUser,
} from "react-icons/lu";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [mounted, setMounted] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const { user, isAuthenticated, logout: clearAuth } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutApi();
    } catch {
      /* logout may fail if token already invalid */
    } finally {
      clearAuth();
      setLoggingOut(false);
      setShowLogoutConfirm(false);
      toast.success("Logged out successfully");
      router.replace("/");
    }
  };

  // Public nav links (non-authenticated)
  const publicLinks = [
    { name: "Home", href: "/" },
    // { name: "Browse", href: "/search" },
  ];

  // Authenticated nav links
  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";

  // Prevent hydration mismatch between server and client
  const isUserAuthenticated = mounted && isAuthenticated;

  return (
    <>
      <header className="sticky top-0 z-40 h-14 sm:h-16 w-full border-b border-border bg-background/95 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo (Left) */}
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex size-8.5 sm:size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25 transition-transform group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4.5 sm:size-5 text-primary-foreground"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <div className="flex items-center">
              <span className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                Bio<span className="text-primary">Cart</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (Center) */}
          <nav className="hidden items-center gap-1 md:flex">
            {publicLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative px-3.5 py-2 text-sm font-medium transition-colors rounded-lg hover:bg-muted ${
                    isActive
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            })}

            {!isUserAuthenticated && (
              <Link
                href="/login"
                className={`relative px-3.5 py-2 text-sm font-medium transition-colors rounded-lg hover:bg-muted ${
                  pathname === "/login"
                    ? "text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Login
                {pathname === "/login" && (
                  <span className="absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full bg-primary" />
                )}
              </Link>
            )}

            {isUserAuthenticated && (
              <Link
                href={dashboardHref}
                className={`relative px-3.5 py-2 text-sm font-medium transition-colors rounded-lg hover:bg-muted ${
                  pathname.startsWith("/dashboard") ||
                  pathname.startsWith("/admin")
                    ? "text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Dashboard
                {(pathname.startsWith("/dashboard") ||
                  pathname.startsWith("/admin")) && (
                  <span className="absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full bg-primary" />
                )}
              </Link>
            )}
          </nav>

          {/* Desktop Actions (Right) */}
          <div className="hidden items-center gap-3 md:flex">
            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Toggle theme"
            >
              <LuSun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <LuMoon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </button>

            {!mounted ? (
              <div className="h-9 w-24 rounded-xl bg-muted/40 animate-pulse" />
            ) : isUserAuthenticated ? (
              <>
                {/* User Avatar / Name */}
                <Link
                  href={dashboardHref}
                  className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <div className="flex size-6 items-center justify-center rounded-full bg-gradient-to-tr from-[#E1306C] to-[#0095F6] text-[10px] font-semibold text-white">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <span className="max-w-[100px] truncate text-xs">
                    {user?.name || "Account"}
                  </span>
                </Link>

                {/* Logout Button with Confirmation Popup */}
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                  aria-label="Logout"
                  title="Log Out"
                >
                  <LuLogOut className="size-4" />
                </button>
              </>
            ) : null}
            {/*
            : (
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow active:scale-95"
              >
                <span>Get Started</span>
                <LuArrowRight className="size-4" />
              </Link>
            )
            */}
          </div>

          {/* Mobile Hamburger & Theme Toggle (Right) */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Toggle theme"
            >
              <LuSun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <LuMoon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </button>

            <button
              onClick={toggleMenu}
              className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted active:scale-95"
              aria-label="Toggle Menu"
            >
              {isOpen ? (
                <LuX className="size-5" />
              ) : (
                <LuMenu className="size-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity md:hidden"
          onClick={toggleMenu}
        />
      )}

      {/* Mobile Drawer Menu */}
      <div
        className={`fixed inset-y-0 right-0 z-50 flex w-72 flex-col justify-between border-l border-border bg-background p-6 shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
          isOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        <div className="flex flex-col gap-6">
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 text-primary-foreground"
                >
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <span className="text-base font-bold text-foreground">
                Bio<span className="text-primary">Cart</span>
              </span>
            </div>
            <button
              onClick={toggleMenu}
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <LuX className="size-5" />
            </button>
          </div>

          {/* Drawer user info (if authenticated) */}
          {isUserAuthenticated && user && (
            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#E1306C] to-[#0095F6] text-xs font-semibold text-white">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  @{user.username}
                </p>
              </div>
            </div>
          )}

          {/* Drawer Links */}
          <nav className="flex flex-col gap-2">
            {publicLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={toggleMenu}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <span>{link.name}</span>
                  {isActive && <LuSparkles className="size-4 text-primary" />}
                </Link>
              );
            })}

            {isUserAuthenticated && (
              <Link
                href={dashboardHref}
                onClick={toggleMenu}
                className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  pathname.startsWith("/dashboard") ||
                  pathname.startsWith("/admin")
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <LuLayoutDashboard className="size-4" />
                <span>Dashboard</span>
              </Link>
            )}

            {isUserAuthenticated && (
              <Link
                href={`${dashboardHref}/profile`}
                onClick={toggleMenu}
                className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <LuUser className="size-4" />
                <span>Profile</span>
              </Link>
            )}

            {!isUserAuthenticated && (
              <Link
                href="/login"
                onClick={toggleMenu}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  pathname === "/login"
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span>Login</span>
              </Link>
            )}
            {/*
            {!isUserAuthenticated && (
              <Link
                href="/register"
                onClick={toggleMenu}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  pathname === "/register"
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span>Register</span>
              </Link>
            )}
            */}
          </nav>
        </div>

        {/* Drawer Bottom Action */}
        <div className="border-t border-border pt-4">
          {isUserAuthenticated ? (
            <button
              onClick={() => {
                toggleMenu();
                setShowLogoutConfirm(true);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 py-3 text-sm font-semibold text-destructive transition-all active:scale-95"
            >
              <LuLogOut className="size-4" />
              <span>Logout</span>
            </button>
          ) : (
            <Link
              href="/login"
              onClick={toggleMenu}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-md transition-all active:scale-95"
            >
              <span>Login</span>
              <LuArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        title="Log Out of Bio-Cart?"
        description="Are you sure you want to log out of your account? You will need to log back in to access your dashboard."
        confirmText="Log Out"
        variant="destructive"
        isLoading={loggingOut}
      />
    </>
  );
}

export default Navbar;
