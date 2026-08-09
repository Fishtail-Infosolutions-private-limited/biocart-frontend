"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LuLayoutDashboard,
  LuPackage,
  LuFolderKanban,
  LuLink,
  LuTrendingUp,
  LuUser,
  LuSettings,
  LuLogOut,
  LuX,
  LuSparkles,
} from "react-icons/lu";

interface InfluencerSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function InfluencerSidebar({ isOpen, onClose }: InfluencerSidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LuLayoutDashboard },
    { name: "Products", href: "/dashboard/products", icon: LuPackage },
    { name: "Collections", href: "/dashboard/collections", icon: LuFolderKanban },
    { name: "Affiliate Links", href: "/dashboard/links", icon: LuLink },
    { name: "Analytics", href: "/dashboard/analytics", icon: LuTrendingUp },
    { name: "Profile", href: "/dashboard/profile", icon: LuUser },
    { name: "Settings", href: "/dashboard/settings", icon: LuSettings },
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
            <Link href="/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
              <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#E1306C] via-[#FCAF45] to-[#0095F6] text-white font-bold text-base shadow-sm">
                B
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold leading-tight text-foreground">
                  Bio-Cart
                </span>
                <span className="text-[10px] font-medium text-muted-foreground">
                  Influencer Dashboard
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
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4.5 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Profile & Logout (Bottom) */}
        <div className="border-t border-border p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-muted/50 p-2.5">
            <div className="size-9 overflow-hidden rounded-full border border-border bg-card flex items-center justify-center">
              <LuUser className="size-5 text-muted-foreground" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="truncate text-xs font-bold text-foreground">
                Influencer Account
              </span>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-primary">
                <LuSparkles className="size-2.5" /> Pro Creator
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

export default InfluencerSidebar;
