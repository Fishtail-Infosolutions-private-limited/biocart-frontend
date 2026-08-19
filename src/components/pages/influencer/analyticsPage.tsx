"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useQueries, keepPreviousData } from "@tanstack/react-query";
import {
  getAnalyticsSummary,
  getDailyAnalytics,
  getProductAnalytics,
  getStoreAnalytics,
  getCountryAnalytics,
  getDeviceAnalytics,
} from "@/lib/api/influencer";
import {
  LineChart,
  BarChart,
  DoughnutChart,
  CHART_COLOR_PALETTE,
} from "@/components/common/AnalyticsCharts";
import { AnalyticsSkeleton } from "@/components/loaders";
import {
  LuMousePointerClick,
  LuUsers,
  LuTrendingUp,
  LuCalendar,
  LuStore,
  LuGlobe,
  LuSmartphone,
  LuDownload,
  LuRefreshCw,
  LuInbox,
  LuMonitor,
  LuTablet,
} from "react-icons/lu";

function AnalyticsPage() {
  const [days, setDays] = useState<number>(30);

  // Parallel API queries execution using useQueries
  const [
    summaryQuery,
    dailyQuery,
    productsQuery,
    storesQuery,
    countriesQuery,
    devicesQuery,
  ] = useQueries({
    queries: [
      {
        queryKey: ["analytics-summary", days],
        queryFn: () => getAnalyticsSummary(days),
        staleTime: 1000 * 60 * 5, // 5 minutes cache
        placeholderData: keepPreviousData,
      },
      {
        queryKey: ["analytics-daily", days],
        queryFn: () => getDailyAnalytics(days),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
      {
        queryKey: ["analytics-products", days],
        queryFn: () => getProductAnalytics(days, 5),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
      {
        queryKey: ["analytics-stores", days],
        queryFn: () => getStoreAnalytics(days),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
      {
        queryKey: ["analytics-countries", days],
        queryFn: () => getCountryAnalytics(days),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
      {
        queryKey: ["analytics-devices", days],
        queryFn: () => getDeviceAnalytics(days),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
    ],
  });

  const isInitialLoading =
    summaryQuery.isLoading &&
    dailyQuery.isLoading &&
    productsQuery.isLoading &&
    storesQuery.isLoading;

  if (isInitialLoading) {
    return <AnalyticsSkeleton />;
  }

  const isRefreshing =
    summaryQuery.isFetching ||
    dailyQuery.isFetching ||
    productsQuery.isFetching ||
    storesQuery.isFetching ||
    countriesQuery.isFetching ||
    devicesQuery.isFetching;

  const summary = summaryQuery.data?.data;
  const dailyList = dailyQuery.data?.data || [];
  const topProducts = productsQuery.data?.data || [];
  const storeList = storesQuery.data?.data || [];
  const countriesList = countriesQuery.data?.data || [];
  const devicesList = devicesQuery.data?.data || [];

  const handleRefresh = () => {
    summaryQuery.refetch();
    dailyQuery.refetch();
    productsQuery.refetch();
    storesQuery.refetch();
    countriesQuery.refetch();
    devicesQuery.refetch();
    toast.success("Analytics refreshed");
  };

  const handleExport = () => {
    const reportData = {
      summary,
      daily_clicks: dailyList,
      top_products: topProducts,
      stores: storeList,
      countries: countriesList,
      devices: devicesList,
    };
    const jsonStr = JSON.stringify(reportData, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-report-${days}days.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported analytics report JSON");
  };

  const totalClicks = summary?.total_clicks ?? 0;
  const uniqueVisitors = summary?.unique_visitors ?? 0;
  const avgDaily = summary?.average_clicks_per_day
    ? Number(summary.average_clicks_per_day).toFixed(1)
    : "0.0";

  const stats = [
    {
      title: "Total Clicks",
      value: totalClicks.toLocaleString(),
      icon: LuMousePointerClick,
      color: "text-primary bg-primary/10",
    },
    {
      title: "Unique Visitors",
      value: uniqueVisitors.toLocaleString(),
      icon: LuUsers,
      color: "text-secondary bg-secondary/10",
    },
    {
      title: "Avg Clicks / Day",
      value: avgDaily,
      icon: LuCalendar,
      color: "text-green-600 bg-green-500/10",
    },
  ];

  const totalStoreClicks = storeList.reduce(
    (acc, s) => acc + (s.total_clicks || 0),
    0,
  );
  const totalCountryClicks = countriesList.reduce(
    (acc, c) => acc + (c.total_clicks || 0),
    0,
  );
  const totalDeviceClicks = devicesList.reduce(
    (acc, d) => acc + (d.total_clicks || 0),
    0,
  );

  const getPlatformIcon = (platform?: string) => {
    const p = platform?.toLowerCase();
    if (p === "desktop") return <LuMonitor className="size-4 text-blue-500" />;
    if (p === "tablet") return <LuTablet className="size-4 text-purple-500" />;
    return <LuSmartphone className="size-4 text-green-500" />;
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            Analytics Overview
          </h1>
          <p className="text-xs text-muted-foreground">
            Track engagement, store clicks, geographic reach, and device metrics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Days Filter Pills */}
          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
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

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
            title="Refresh Data"
          >
            <LuRefreshCw
              className={`size-4 ${isRefreshing ? "animate-spin text-primary" : ""}`}
            />
          </button>

          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm hover:bg-muted transition-colors"
          >
            <LuDownload className="size-4" />
            <span className="hidden sm:inline">Export Report</span>
          </button>
        </div>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md"
            >
              <div
                className={`flex size-12 items-center justify-center rounded-2xl ${s.color}`}
              >
                <Icon className="size-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-muted-foreground">
                  {s.title}
                </span>
                <span className="text-xl font-semibold text-foreground">
                  {s.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart 1: Daily Clicks Line Chart */}
      <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Daily Click Performance
            </h2>
            <p className="text-xs text-muted-foreground">
              Outbound affiliate link clicks over the last {days} days
            </p>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {days} Days Trend
          </span>
        </div>

        {dailyList.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
            <LuInbox className="size-10 text-muted-foreground/50 mb-2" />
            <p className="text-sm font-semibold text-foreground">
              No clicks recorded yet
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Clicks will appear here once visitors start clicking your links
            </p>
          </div>
        ) : (
          <div className="h-64 w-full pt-2">
            <LineChart
              labels={dailyList.map((d) => d.date)}
              data={dailyList.map((d) => d.total_clicks)}
              label="Total Clicks"
              color="#E1306C"
            />
          </div>
        )}
      </div>

      {/* Grid: Store Performance & Top Products */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Store Click Distribution */}
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <LuStore className="size-5 text-secondary" />
              <h2 className="text-base font-semibold text-foreground">
                Clicks by Retail Store
              </h2>
            </div>
            <span className="text-xs text-muted-foreground font-mono">
              {totalStoreClicks} clicks total
            </span>
          </div>

          {storeList.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuStore className="size-10 text-muted-foreground/50 mb-2" />
              <p className="text-sm font-semibold text-foreground">
                No store data yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Add affiliate links to see store breakdown
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div className="h-48 w-full">
                <DoughnutChart
                  labels={storeList.map((s) => s.store_name)}
                  data={storeList.map((s) => s.total_clicks)}
                  colors={CHART_COLOR_PALETTE}
                />
              </div>

              {/* Progress bars list with matching segment colors */}
              <div className="flex flex-col gap-3 pt-2 border-t border-border">
                {storeList.map((store, index) => {
                  const color = CHART_COLOR_PALETTE[index % CHART_COLOR_PALETTE.length];
                  const pct =
                    totalStoreClicks > 0
                      ? Math.round(
                          (store.total_clicks / totalStoreClicks) * 100,
                        )
                      : 0;
                  return (
                    <div key={store.store_name} className="flex flex-col gap-1">
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <div className="flex items-center gap-2">
                          <span
                            className="size-2.5 rounded-full shrink-0 shadow-2xs"
                            style={{ backgroundColor: color }}
                          />
                          <span className="text-foreground">
                            {store.store_name}
                          </span>
                        </div>
                        <span className="text-muted-foreground font-mono">
                          {store.total_clicks} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Top Products by Clicks */}
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <LuMousePointerClick className="size-5 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              Top Performing Products
            </h2>
          </div>

          {topProducts.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuInbox className="size-10 text-muted-foreground/50 mb-2" />
              <p className="text-sm font-semibold text-foreground">
                No product click data
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Your top clicked products will appear here
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="h-44 w-full">
                <BarChart
                  labels={topProducts.map((p) =>
                    p.title.length > 15
                      ? p.title.substring(0, 15) + "..."
                      : p.title,
                  )}
                  data={topProducts.map((p) => p.total_clicks)}
                  label="Clicks"
                  colors={[
                    "#E1306C",
                    "#0095F6",
                    "#FCAF45",
                    "#22c55e",
                    "#a855f7",
                  ]}
                />
              </div>

              {/* Product cards list */}
              <div className="flex flex-col gap-2.5 pt-2 border-t border-border">
                {topProducts.map((prod, idx) => (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-background p-3 shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-6 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
                        #{idx + 1}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-foreground line-clamp-1">
                          {prod.title}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          ${prod.price}
                        </span>
                      </div>
                    </div>
                    <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary font-mono">
                      {prod.total_clicks} clicks
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid: Country & Device Breakdown */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Visitors by Country */}
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <LuGlobe className="size-5 text-blue-500" />
              <h2 className="text-base font-semibold text-foreground">
                Geographic Audience
              </h2>
            </div>
            <span className="text-xs text-muted-foreground font-mono">
              {countriesList.length} countries
            </span>
          </div>

          {countriesList.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuGlobe className="size-10 text-muted-foreground/50 mb-2" />
              <p className="text-sm font-semibold text-foreground">
                No geographic data yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Country geolocation data will display here
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {countriesList.map((c) => {
                const pct =
                  totalCountryClicks > 0
                    ? Math.round((c.total_clicks / totalCountryClicks) * 100)
                    : 0;
                return (
                  <div
                    key={c.country}
                    className="flex flex-col gap-1.5 border-b border-border pb-2.5 last:border-0"
                  >
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="font-semibold text-foreground flex items-center gap-1.5">
                        <span>🌐</span>
                        <span>{c.country || "Unknown"}</span>
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {c.total_clicks} clicks ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Device & Platform Breakdown */}
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <LuSmartphone className="size-5 text-green-600" />
              <h2 className="text-base font-semibold text-foreground">
                Devices & Operating Systems
              </h2>
            </div>
            <span className="text-xs text-muted-foreground font-mono">
              {devicesList.length} device profiles
            </span>
          </div>

          {devicesList.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuSmartphone className="size-10 text-muted-foreground/50 mb-2" />
              <p className="text-sm font-semibold text-foreground">
                No device data yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Device and browser metrics will show here
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {devicesList.map((d, i) => {
                const pct =
                  totalDeviceClicks > 0
                    ? Math.round((d.total_clicks / totalDeviceClicks) * 100)
                    : 0;
                return (
                  <div
                    key={i}
                    className="flex flex-col gap-1.5 border-b border-border pb-2.5 last:border-0"
                  >
                    <div className="flex items-center justify-between text-xs font-medium">
                      <div className="flex items-center gap-2">
                        {getPlatformIcon(d.platform)}
                        <span className="font-semibold text-foreground">
                          {d.device || d.platform || "Device"}{" "}
                          <span className="text-[11px] font-normal text-muted-foreground">
                            ({d.browser || "Browser"} · {d.os || "OS"})
                          </span>
                        </span>
                      </div>
                      <span className="font-mono text-muted-foreground">
                        {d.total_clicks} clicks ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-green-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;
