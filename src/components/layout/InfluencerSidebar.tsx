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
  LuPackage,
  LuFolderKanban,
  LuLink,
  LuTrendingUp,
  LuUser,
  LuSettings,
  LuLogOut,
  LuSparkles,
  LuX,
} from "react-icons/lu";

interface InfluencerSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function InfluencerSidebar({ isOpen, onClose }: InfluencerSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LuLayoutDashboard },
    { name: "Products", href: "/dashboard/products", icon: LuPackage },
    { name: "Collections", href: "/dashboard/collections", icon: LuFolderKanban },
    { name: "Affiliate Links", href: "/dashboard/links", icon: LuLink },
    { name: "Analytics", href: "/dashboard/analytics", icon: LuTrendingUp },
    { name: "Profile", href: "/dashboard/profile", icon: LuUser },
    { name: "Settings", href: "/dashboard/settings", icon: LuSettings },
  ];

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutApi();
    } catch {
      /* ignore api error on logout */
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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-foreground">
            <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-[#E1306C] to-[#0095F6] text-white font-black text-sm shadow">
              B
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-none">Bio-Cart</span>
              <span className="text-[10px] text-primary font-bold uppercase tracking-wider mt-0.5">
                Creator Hub
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
          >
            <LuX className="size-5" />
          </button>
        </div>

        {/* User Info Card */}
        <div className="p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-muted/50 p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#E1306C] to-[#0095F6] font-bold text-white text-xs shadow-sm">
              {user?.name?.charAt(0)?.toUpperCase() || "C"}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="truncate text-xs font-bold text-foreground">{user?.name || "Creator"}</span>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-primary">
                <LuSparkles className="size-3" /> @{user?.username || "influencer"}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 py-2.5 text-xs font-bold text-destructive transition-colors hover:bg-destructive/20 active:scale-95"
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
        description="Are you sure you want to log out of your creator account?"
        confirmText="Log Out"
        variant="destructive"
        isLoading={isLoggingOut}
      />
    </>
  );
}

export default InfluencerSidebar;
