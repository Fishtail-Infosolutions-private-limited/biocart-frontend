"use client";

import { useState } from "react";
import { useQueries, keepPreviousData } from "@tanstack/react-query";
import { getAnalyticsSummary, getDailyAnalytics, getTopProducts } from "@/lib/api/influencer";
import { LineChart } from "@/components/common/AnalyticsCharts";
import { DashboardSkeleton } from "@/components/loaders";
import {
  LuMousePointerClick,
  LuUsers,
  LuTrendingUp,
  LuPackage,
  LuChevronRight,
  LuStore,
  LuSparkles,
  LuCalendar,
  LuInbox,
  LuPlus,
} from "react-icons/lu";
import Link from "next/link";

function DashboardOverviewPage() {
  const [days, setDays] = useState<number>(30);

  // Execute all 3 dashboard queries concurrently in parallel
  const [summaryQuery, dailyQuery, topProductsQuery] = useQueries({
    queries: [
      {
        queryKey: ["influencer-analytics-summary", days],
        queryFn: () => getAnalyticsSummary(days),
        staleTime: 1000 * 60 * 5, // 5 minute cache
        placeholderData: keepPreviousData,
      },
      {
        queryKey: ["influencer-daily-clicks", days],
        queryFn: () => getDailyAnalytics(days),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
      {
        queryKey: ["influencer-top-products", days],
        queryFn: () => getTopProducts(days, 5),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
    ],
  });

  const isLoading =
    summaryQuery.isLoading &&
    dailyQuery.isLoading &&
    topProductsQuery.isLoading;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const summary = summaryQuery.data?.data;
  const dailyList = dailyQuery.data?.data || [];
  const topProductsList = topProductsQuery.data?.data || [];
  const storePerformance = summary?.store_performance || [];

  const totalClicks = summary?.total_clicks ?? 0;
  const uniqueVisitors = summary?.unique_visitors ?? 0;
  const ctr = summary?.click_through_rate || "0.0%";
  const avgDaily = summary?.average_clicks_per_day
    ? Number(summary.average_clicks_per_day).toFixed(1)
    : "0.0";

  const stats = [
    {
      title: "Total Clicks",
      value: totalClicks.toLocaleString(),
      sub: `In last ${days} days`,
      icon: LuMousePointerClick,
      color: "text-primary bg-primary/10",
    },
    {
      title: "Unique Visitors",
      value: uniqueVisitors.toLocaleString(),
      sub: `In last ${days} days`,
      icon: LuUsers,
      color: "text-secondary bg-secondary/10",
    },
    {
      title: "Click-Through Rate",
      value: ctr,
      sub: "Average CTR",
      icon: LuTrendingUp,
      color: "text-accent bg-accent/10",
    },
    {
      title: "Avg Clicks / Day",
      value: avgDaily,
      sub: "Daily average",
      icon: LuCalendar,
      color: "text-green-600 bg-green-500/10",
    },
  ];

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const maxStoreClicks = Math.max(
    ...storePerformance.map((s) => s.total_clicks || 0),
    1
  );

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Top Banner & Days Filter */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-gradient-to-r from-primary/10 via-accent/5 to-secondary/10 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-foreground sm:text-2xl">
              Welcome back, Creator! 👋
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
              <LuSparkles className="size-3" /> Pro
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <LuCalendar className="size-3.5" /> {currentDate}
          </p>
        </div>

        {/* Date Filter Pills & Manage Button */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card p-1">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  days === d
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>
          <Link
            href="/dashboard/products"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all active:scale-95"
          >
            <LuPackage className="size-4" />
            <span>Manage Products</span>
          </Link>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {stat.title}
                </span>
                <div className={`flex size-9 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon className="size-4.5" />
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-foreground">
                  {stat.value}
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {stat.sub}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Chart & Store Performance Section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Daily Clicks Line Chart (8 cols) */}
        <div className="lg:col-span-8 flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Daily Click Performance
              </h2>
              <p className="text-xs text-muted-foreground">
                Outbound link clicks over the last {days} days
              </p>
            </div>
            <span className="rounded-lg bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              Last {days} Days
            </span>
          </div>

          {dailyList.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuInbox className="size-10 text-muted-foreground/50 mb-2" />
              <p className="text-sm font-semibold text-foreground">No click data yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Share your product links on social media to generate clicks
              </p>
            </div>
          ) : (
            <div className="h-64 w-full pt-2">
              <LineChart
                labels={dailyList.map((d) => d.date)}
                data={dailyList.map((d) => d.total_clicks)}
                label="Clicks"
                color="#E1306C"
              />
            </div>
          )}
        </div>

        {/* Store Breakdown (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <LuStore className="size-5 text-secondary" />
              <h2 className="text-base font-bold text-foreground">
                Clicks by Store
              </h2>
            </div>

            {storePerformance.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <LuStore className="size-8 text-muted-foreground/40 mb-2" />
                <p className="text-xs text-muted-foreground">No store clicks recorded</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {storePerformance.map((store) => {
                  const pct = Math.round((store.total_clicks / maxStoreClicks) * 100);
                  return (
                    <div key={store.store_name} className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-foreground">{store.store_name}</span>
                        <span className="text-primary">{store.total_clicks} clicks</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-secondary transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href="/dashboard/analytics"
            className="mt-6 flex items-center justify-center gap-1.5 rounded-xl border border-border py-2.5 text-xs font-bold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <span>View Full Analytics Suite</span>
            <LuChevronRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Top Performing Products */}
      <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Top Performing Products ({days} Days)
            </h2>
            <p className="text-xs text-muted-foreground">
              Products driving the most traffic to stores
            </p>
          </div>
          <Link
            href="/dashboard/products"
            className="text-xs font-bold text-primary hover:underline"
          >
            View All Products →
          </Link>
        </div>

        {topProductsList.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center">
            <LuPackage className="size-10 text-muted-foreground/50 mb-2" />
            <p className="text-sm font-semibold text-foreground">No top products yet</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              Add products and share your storefront link with your audience
            </p>
            <Link
              href="/dashboard/products"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              <LuPlus className="size-4" />
              <span>Add Your First Product</span>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {topProductsList.map((prod, idx) => {
              const clicks = prod.total_clicks || 0;
              return (
                <div
                  key={prod.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background p-3.5 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-6 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                      #{idx + 1}
                    </span>
                    <div>
                      <h3 className="text-xs font-bold text-foreground line-clamp-1">
                        {prod.title}
                      </h3>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        ${prod.price}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary font-mono">
                      {clicks} clicks
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardOverviewPage;
