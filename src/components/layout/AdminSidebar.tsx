"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { logout as logoutApi } from "@/lib/api/auth";
import ConfirmModal from "@/components/common/ConfirmModal";
import { toast } from "sonner";
import {
  LuLayoutDashboard,
  LuUsers,
  LuPackage,
  LuLayers,
  LuImage,
  LuTrendingUp,
  LuUser,
  LuLogOut,
  LuX,
  LuFolderKanban,
} from "react-icons/lu";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const menuItems = [
    { name: "Overview", href: "/admin", icon: LuLayoutDashboard },
    { name: "Users", href: "/admin/users", icon: LuUsers },
    { name: "Products", href: "/admin/products", icon: LuPackage },
    { name: "Collections", href: "/admin/collections", icon: LuFolderKanban },
    { name: "Categories", href: "/admin/categories", icon: LuLayers },
    { name: "Banners", href: "/admin/banners", icon: LuImage },
    { name: "Analytics", href: "/admin/analytics", icon: LuTrendingUp },
    { name: "Profile", href: "/admin/profile", icon: LuUser },
  ];

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutApi();
    } catch {
      /* ignore api error */
    } finally {
      logout();
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
      toast.success("Logged out successfully");
      router.replace("/login");
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card/95 backdrop-blur-md transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <Link href="/admin" className="flex items-center gap-2.5 group">
            <img
              src="/images/logo.png"
              alt="Bio-Cart Logo"
              className="h-8 w-auto object-contain transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="text-sm font-extrabold tracking-tight text-foreground">
                Bio-Cart
              </span>
              <span className="text-[10px] text-muted-foreground font-semibold">
                Control Center
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted lg:hidden"
          >
            <LuX className="size-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Logout Action */}
        <div className="border-t border-border p-4">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 py-2.5 text-xs font-semibold text-destructive transition-all hover:bg-destructive/20 active:scale-95"
          >
            <LuLogOut className="size-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        title="Log Out of Bio-Cart?"
        description="Are you sure you want to log out of the control center?"
        confirmText="Log Out"
        variant="destructive"
        isLoading={isLoggingOut}
      />
    </>
  );
}

export default AdminSidebar;
