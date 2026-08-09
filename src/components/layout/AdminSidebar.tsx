"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LuLayoutDashboard,
  LuUsers,
  LuPackage,
  LuLayers,
  LuImage,
  LuTrendingUp,
  LuSettings,
  LuLogOut,
  LuX,
  LuShieldCheck,
} from "react-icons/lu";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    { name: "Overview", href: "/admin", icon: LuLayoutDashboard },
    { name: "Users", href: "/admin/users", icon: LuUsers, badge: "134" },
    { name: "Products", href: "/admin/products", icon: LuPackage, badge: "48" },
    { name: "Categories", href: "/admin/categories", icon: LuLayers },
    { name: "Banners", href: "/admin/banners", icon: LuImage },
    { name: "Analytics", href: "/admin/analytics", icon: LuTrendingUp },
    { name: "Settings", href: "/admin/settings", icon: LuSettings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-border bg-card transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-6 p-4">
          {/* Logo Area (Top) */}
          <div className="flex items-center justify-between border-b border-border pb-4">
            <Link href="/admin" className="flex items-center gap-2.5" onClick={onClose}>
              <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#E1306C] via-[#FCAF45] to-[#0095F6] text-white font-bold text-base shadow-sm">
                B
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold leading-tight text-foreground">
                    Bio-Cart
                  </span>
                  <span className="rounded bg-secondary/10 px-1.5 py-0.5 text-[9px] font-bold text-secondary">
                    v1.0
                  </span>
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">
                  Admin Panel
                </span>
              </div>
            </Link>

            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
              aria-label="Close sidebar"
            >
              <LuX className="size-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="size-4.5 shrink-0" />
                    <span>{item.name}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-secondary/10 text-secondary"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Admin Profile & Status (Bottom) */}
        <div className="border-t border-border p-4">
          {/* System Status Indicator */}
          <div className="mb-3 flex items-center justify-between px-1 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="size-2 rounded-full bg-success animate-pulse" />
              System Active
            </span>
            <span className="font-mono text-[10px]">99.9% Up</span>
          </div>

          <div className="mb-3 flex items-center gap-3 rounded-xl bg-muted/50 p-2.5">
            <div className="size-9 overflow-hidden rounded-full border border-border bg-card flex items-center justify-center">
              <LuShieldCheck className="size-5 text-secondary" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="truncate text-xs font-bold text-foreground">
                Super Admin
              </span>
              <span className="text-[10px] font-medium text-muted-foreground">
                admin@biocart.com
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              onClose();
              /* Handle Logout */
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LuLogOut className="size-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
