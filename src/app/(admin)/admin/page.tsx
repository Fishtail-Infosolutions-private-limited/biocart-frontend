"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAdminDashboard } from "@/lib/api/admin";
import {
  LuUsers,
  LuPackage,
  LuMousePointerClick,
  LuUserPlus,
  LuTrendingUp,
  LuArrowUpRight,
  LuStar,
  LuLoader,
  LuEye,
} from "react-icons/lu";
import Link from "next/link";
import { DashboardSkeleton } from "@/components/loaders";

export default function AdminOverviewPage() {
  const [days, setDays] = useState(30);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard", days],
    queryFn: () => getAdminDashboard(days),
  });

  const overview = data?.data?.overview;
  const topInfluencers = data?.data?.top_influencers || [];
  const topProducts = data?.data?.top_products || [];
  const dateRange = data?.data?.date_range;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const stats = [
    {
      title: "Total Users",
      value: overview?.total_users?.toLocaleString() || "0",
      sub: `${overview?.total_influencers || 0} influencers · ${overview?.total_admins || 0} admins`,
      icon: LuUsers,
      color: "text-blue-600 bg-blue-500/10",
      href: "/admin/users",
    },
    {
      title: "Total Products",
      value: overview?.total_products?.toLocaleString() || "0",
      sub: `${overview?.active_products || 0} active · ${overview?.featured_products || 0} featured`,
      icon: LuPackage,
      color: "text-emerald-600 bg-emerald-500/10",
      href: "/admin/products",
    },
    {
      title: "Total Clicks",
      value: overview?.total_clicks?.toLocaleString() || "0",
      sub: `${overview?.recent_clicks?.toLocaleString() || 0} in last ${days} days`,
      icon: LuMousePointerClick,
      color: "text-purple-600 bg-purple-500/10",
      href: "/admin/analytics",
    },
    {
      title: "New Registrations",
      value: overview?.recent_registrations?.toLocaleString() || "0",
      sub: `In the last ${days} days`,
      icon: LuUserPlus,
      color: "text-amber-600 bg-amber-500/10",
      href: "/admin/users",
    },
  ];

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            Dashboard Overview
          </h1>
          <p className="text-xs text-muted-foreground">
            Platform statistics & system metrics over the last {days} days
          </p>
        </div>

        {/* Date Range Selector Pill */}
        <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-1">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                days === d
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              href={stat.href}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:border-primary/30"
            >
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon className="size-5" />
              </div>
              <div className="flex flex-col gap-0.5 overflow-hidden">
                <span className="text-xs font-medium text-muted-foreground">
                  {stat.title}
                </span>
                <span className="text-xl font-semibold text-foreground">
                  {stat.value}
                </span>
                <span className="truncate text-[10px] text-muted-foreground">
                  {stat.sub}
                </span>
              </div>
              <LuArrowUpRight className="ml-auto size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          );
        })}
      </div>

      {/* Two-Column: Top Influencers + Top Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Influencers */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <LuTrendingUp className="size-4 text-primary" />
              Top Influencers
            </h2>
            <Link
              href="/admin/users?role=influencer"
              className="text-[10px] font-semibold text-primary hover:underline"
            >
              View All →
            </Link>
          </div>

          {topInfluencers.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No influencer data yet.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {topInfluencers.map((inf, i) => (
                <Link
                  key={inf.id}
                  href={`/admin/users/${inf.id}`}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {i + 1}
                  </span>
                  <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                    {inf.avatar ? (
                      <img
                        src={inf.avatar}
                        alt={inf.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <LuUsers className="size-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {inf.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      @{inf.username}
                    </span>
                  </div>
                  <div className="ml-auto flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                    <LuMousePointerClick className="size-3" />
                    <span>{inf.clicks_count?.toLocaleString() || 0}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <LuStar className="size-4 text-amber-500" />
              Top Products
            </h2>
            <Link
              href="/admin/products"
              className="text-[10px] font-semibold text-primary hover:underline"
            >
              View All →
            </Link>
          </div>

          {topProducts.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No product data yet.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {topProducts.map((product, i) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-xs font-semibold text-amber-600">
                    {i + 1}
                  </span>
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <LuPackage className="size-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {product.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      ${product.price}
                    </span>
                  </div>
                  <div className="ml-auto flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                    <LuEye className="size-3" />
                    <span>{product.clicks_count?.toLocaleString() || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
