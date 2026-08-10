"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAnalyticsSummary, getDailyAnalytics, getTopProducts } from "@/lib/api/influencer";
import { LineChart } from "@/components/common/AnalyticsCharts";
import {
  LuMousePointerClick,
  LuUsers,
  LuTrendingUp,
  LuPackage,
  LuArrowUpRight,
  LuChevronRight,
  LuStore,
  LuSparkles,
  LuCalendar,
  LuLoader,
} from "react-icons/lu";
import Link from "next/link";

function DashboardOverviewPage() {
  const [days, setDays] = useState<number>(30);

  // Fetch summary stats
  const { data: summaryData, isLoading: isSummaryLoading } = useQuery({
    queryKey: ["influencer-analytics-summary", days],
    queryFn: () => getAnalyticsSummary(days),
  });

  // Fetch daily clicks for chart
  const { data: dailyData } = useQuery({
    queryKey: ["influencer-daily-clicks", days],
    queryFn: () => getDailyAnalytics(days),
  });

  // Fetch top products
  const { data: topProductsData } = useQuery({
    queryKey: ["influencer-top-products", days],
    queryFn: () => getTopProducts(days, 5),
  });

  const summary = summaryData?.data;
  const dailyList = dailyData?.data || [
    { date: "07/15", total_clicks: 45 },
    { date: "07/20", total_clicks: 65 },
    { date: "07/25", total_clicks: 90 },
    { date: "07/30", total_clicks: 120 },
    { date: "08/04", total_clicks: 140 },
    { date: "08/09", total_clicks: 180 },
  ];

  const topProductsList = topProductsData?.data || [
    { id: 1, title: "Wireless Headphones Pro", clicks_count: 234, price: "79.99" },
    { id: 2, title: "Smart Fitness Watch", clicks_count: 198, price: "149.99" },
    { id: 3, title: "Ultra HD Camera Lens", clicks_count: 145, price: "499.00" },
    { id: 4, title: "Ergonomic Desk Chair", clicks_count: 112, price: "199.50" },
    { id: 5, title: "Minimalist Leather Backpack", clicks_count: 94, price: "89.00" },
  ];

  const stats = [
    {
      title: "Total Clicks",
      value: summary?.total_clicks?.toLocaleString() || "4,532",
      sub: `In last ${days} days`,
      icon: LuMousePointerClick,
      color: "text-primary bg-primary/10",
    },
    {
      title: "Unique Visitors",
      value: summary?.unique_visitors?.toLocaleString() || "1,245",
      sub: `In last ${days} days`,
      icon: LuUsers,
      color: "text-secondary bg-secondary/10",
    },
    {
      title: "Click-Through Rate",
      value: summary?.click_through_rate || "4.2%",
      sub: "Average CTR",
      icon: LuTrendingUp,
      color: "text-accent bg-accent/10",
    },
    {
      title: "Avg Clicks / Day",
      value: summary?.average_clicks_per_day?.toFixed(1) || "151.1",
      sub: "Daily average",
      icon: LuCalendar,
      color: "text-green-600 bg-green-500/10",
    },
  ];

  const storePerformance = summary?.store_performance || [
    { store_name: "Amazon", total_clicks: 2800 },
    { store_name: "Walmart", total_clicks: 1200 },
    { store_name: "Daraz", total_clicks: 532 },
  ];

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (isSummaryLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LuLoader className="size-8 animate-spin text-primary" />
      </div>
    );
  }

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

        {/* Date Filter Pills */}
        <div className="flex items-center gap-3">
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
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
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

          <div className="h-64 w-full pt-2">
            <LineChart
              labels={dailyList.map((d) => d.date)}
              data={dailyList.map((d) => d.total_clicks)}
              label="Clicks"
              color="#E1306C"
            />
          </div>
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

            <div className="flex flex-col gap-4">
              {storePerformance.map((store) => (
                <div key={store.store_name} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-foreground">{store.store_name}</span>
                    <span className="text-primary">{store.total_clicks} clicks</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-secondary transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((store.total_clicks / 3000) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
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
              Products driving the most traffic
            </p>
          </div>
          <Link
            href="/dashboard/products"
            className="text-xs font-bold text-primary hover:underline"
          >
            View All Products →
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          {topProductsList.map((prod, idx) => (
            <div
              key={prod.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background p-3.5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-6 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                  #{idx + 1}
                </span>
                <div>
                  <h3 className="text-xs font-bold text-foreground">
                    {prod.title}
                  </h3>
                  <span className="text-[11px] text-muted-foreground">
                    Rs. {prod.price}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                  {("total_clicks" in prod ? prod.total_clicks : prod.clicks_count) || 0} clicks
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DashboardOverviewPage;
