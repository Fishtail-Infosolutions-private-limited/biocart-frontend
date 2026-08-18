"use client";

import { useTheme } from "next-themes";
import { useAuthStore } from "@/lib/store";
import Link from "next/link";
import { LuMenu, LuSun, LuMoon, LuBell, LuUser } from "react-icons/lu";

interface InfluencerHeaderProps {
  onToggleSidebar: () => void;
  pageTitle?: string;
}

function InfluencerHeader({
  onToggleSidebar,
  pageTitle = "Dashboard",
}: InfluencerHeaderProps) {
  const { theme, setTheme } = useTheme();
  const user = useAuthStore((state) => state.user);

  return (
    <header className="sticky top-0 z-30 flex h-14 sm:h-16 w-full items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-md transition-colors sm:px-6">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted active:scale-95 lg:hidden"
          aria-label="Toggle Sidebar"
        >
          <LuMenu className="size-5" />
        </button>

        <h1 className="text-base font-semibold text-foreground sm:text-lg">
          {pageTitle}
        </h1>
      </div>

      {/* Right: Notifications, Theme & Profile */}
      <div className="flex items-center gap-2.5">
        {/* Notifications */}
        <button
          className="relative flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Notifications"
        >
          <LuBell className="size-4" />
          <span className="absolute top-2 right-2 size-2 rounded-full bg-primary" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Toggle theme"
        >
          <LuSun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <LuMoon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </button>

        {/* User Avatar Link */}
        <Link
          href="/dashboard/profile"
          className="flex size-9 items-center justify-center overflow-hidden rounded-full border border-border bg-card transition-all hover:border-primary"
          title={user?.name || "Profile Settings"}
        >
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <LuUser className="size-4.5 text-muted-foreground" />
          )}
        </Link>
      </div>
    </header>
  );
}

export default InfluencerHeader;
