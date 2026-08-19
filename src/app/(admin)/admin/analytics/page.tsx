"use client";

import { useState } from "react";
import { useQueries, keepPreviousData } from "@tanstack/react-query";
import { getAdminAnalytics, getActivityLogs } from "@/lib/api/admin";
import {
  LineChart,
  BarChart,
  DoughnutChart,
  CHART_COLOR_PALETTE,
} from "@/components/common/AnalyticsCharts";
import { AnalyticsSkeleton } from "@/components/loaders";
import {
  LuTrendingUp,
  LuUsers,
  LuPackage,
  LuMousePointerClick,
  LuGlobe,
  LuStore,
  LuActivity,
  LuInbox,
} from "react-icons/lu";

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState(30);

  const [analyticsQuery, logsQuery] = useQueries({
    queries: [
      {
        queryKey: ["admin-analytics", days],
        queryFn: () => getAdminAnalytics(days),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
      {
        queryKey: ["admin-activity-logs", days],
        queryFn: () => getActivityLogs(days),
        staleTime: 1000 * 60 * 5,
        placeholderData: keepPreviousData,
      },
    ],
  });

  const isLoading = analyticsQuery.isLoading && logsQuery.isLoading;

  if (isLoading) {
    return <AnalyticsSkeleton />;
  }

  const analytics = analyticsQuery.data?.data;
  const activityLogs = logsQuery.data?.data;

  // Extract Clicks Trend from activity logs or daily_trends
  const clickTrends = activityLogs?.daily_clicks?.length
    ? activityLogs.daily_clicks
    : analytics?.daily_trends?.filter((t) => t.type === "click") || [];

  // Extract Registrations Trend from activity logs or daily_trends
  const registrationTrends = activityLogs?.registrations?.length
    ? activityLogs.registrations
    : analytics?.daily_trends?.filter((t) => t.type === "registration") || [];

  const topStores = analytics?.top_stores || [];
  const topCountries = analytics?.top_countries || [];

  return (
    <div className="flex flex-col gap-8 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            Platform Analytics & Charts
          </h1>
          <p className="text-xs text-muted-foreground">
            Comprehensive system metrics, traffic data, and engagement trends
          </p>
        </div>

        {/* Period Selector */}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Total Clicks
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuMousePointerClick className="size-4" />
            </div>
          </div>
          <span className="text-2xl font-semibold text-foreground">
            {(analytics?.clicks?.total ?? 0).toLocaleString()}
          </span>
          <span className="text-[11px] text-muted-foreground">
            CTR:{" "}
            <span className="font-semibold text-foreground">
              {analytics?.clicks?.click_through_rate || "0.0%"}
            </span>
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Unique Visitors
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
              <LuUsers className="size-4" />
            </div>
          </div>
          <span className="text-2xl font-semibold text-foreground">
            {(analytics?.clicks?.unique_visitors ?? 0).toLocaleString()}
          </span>
          <span className="text-[11px] text-muted-foreground">
            Avg Daily:{" "}
            <span className="font-semibold text-foreground">
              {analytics?.clicks?.average_daily || "0.0"}
            </span>
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              New Users
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600">
              <LuUsers className="size-4" />
            </div>
          </div>
          <span className="text-2xl font-semibold text-foreground">
            {(analytics?.users?.new_in_last_days ?? 0).toLocaleString()}
          </span>
          <span className="text-[11px] text-muted-foreground">
            Total Users:{" "}
            <span className="font-semibold text-foreground">
              {analytics?.users?.total ?? 0}
            </span>
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              New Products
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <LuPackage className="size-4" />
            </div>
          </div>
          <span className="text-2xl font-semibold text-foreground">
            {(analytics?.products?.new_in_last_days ?? 0).toLocaleString()}
          </span>
          <span className="text-[11px] text-muted-foreground">
            Active:{" "}
            <span className="font-semibold text-foreground">
              {analytics?.products?.active ?? 0}
            </span>
          </span>
        </div>
      </div>

      {/* Chart 1: System Traffic & Activity Trends Line Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <LuTrendingUp className="size-4 text-primary" />
                Daily Click Traffic
              </h2>
              <p className="text-xs text-muted-foreground">
                Total outbound affiliate link clicks
              </p>
            </div>
          </div>
          {clickTrends.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuInbox className="size-8 text-muted-foreground/40 mb-2" />
              <p className="text-xs text-muted-foreground">
                No click traffic recorded in this period
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <LineChart
                labels={clickTrends.map((d) => d.date)}
                data={clickTrends.map((d) => d.count)}
                label="Daily Clicks"
                color="#E1306C"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <LuActivity className="size-4 text-blue-500" />
                User Registrations
              </h2>
              <p className="text-xs text-muted-foreground">
                New creator & user signups
              </p>
            </div>
          </div>
          {registrationTrends.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuInbox className="size-8 text-muted-foreground/40 mb-2" />
              <p className="text-xs text-muted-foreground">
                No registrations in this period
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <LineChart
                labels={registrationTrends.map((d) => d.date)}
                data={registrationTrends.map((d) => d.count)}
                label="Registrations"
                color="#0095F6"
              />
            </div>
          )}
        </div>
      </div>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Stores List */}
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <LuStore className="size-5 text-amber-500" />
              Top Retail Stores Share
            </h2>
            <span className="text-[11px] font-mono text-muted-foreground">
              {topStores.length} stores
            </span>
          </div>
          {topStores.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuStore className="size-8 text-muted-foreground/40 mb-2" />
              <p className="text-xs text-muted-foreground">
                No store click distribution data
              </p>
            </div>
          ) : (
            <div className="max-h-64 overflow-y-auto pr-1 flex flex-col gap-3">
              {(() => {
                const totalStoreClicks = topStores.reduce(
                  (acc, s) => acc + (s.total_clicks || 0),
                  0,
                );
                return topStores.map((store, i) => {
                  const color = CHART_COLOR_PALETTE[i % CHART_COLOR_PALETTE.length];
                  const pct =
                    totalStoreClicks > 0
                      ? Math.round(
                          (store.total_clicks / totalStoreClicks) * 100,
                        )
                      : 0;
                  return (
                    <div
                      key={store.store_name || i}
                      className="flex flex-col gap-1.5 border-b border-border pb-2.5 last:border-0"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <div className="flex items-center gap-2">
                          <span className="flex size-5 items-center justify-center rounded bg-primary/10 text-[10px] font-semibold text-primary">
                            #{i + 1}
                          </span>
                          <span
                            className="size-2.5 rounded-full shrink-0 shadow-2xs"
                            style={{ backgroundColor: color }}
                          />
                          <span className="text-foreground">
                            {store.store_name}
                          </span>
                        </div>
                        <span className="text-muted-foreground font-mono text-xs">
                          {store.total_clicks} clicks ({pct}%)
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
                });
              })()}
            </div>
          )}
        </div>

        {/* Geographic Traffic Chart */}
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <LuGlobe className="size-5 text-blue-500" />
              Geographic Traffic
            </h2>
          </div>
          {topCountries.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-center p-6">
              <LuGlobe className="size-8 text-muted-foreground/40 mb-2" />
              <p className="text-xs text-muted-foreground">
                No geographic traffic recorded
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <BarChart
                labels={topCountries.map((c) => c.country)}
                data={topCountries.map((c) => c.total_clicks)}
                label="Clicks"
                colors={["#0095F6", "#E1306C", "#FCAF45", "#22c55e"]}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
