"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import {
  getAnalyticsSummary,
  getDailyAnalytics,
  getProductAnalytics,
  getStoreAnalytics,
  getCountryAnalytics,
  getDeviceAnalytics,
} from "@/lib/api/influencer";
import { LineChart, BarChart, DoughnutChart } from "@/components/common/AnalyticsCharts";
import {
  LuMousePointerClick,
  LuUsers,
  LuTrendingUp,
  LuCalendar,
  LuStore,
  LuGlobe,
  LuSmartphone,
  LuDownload,
} from "react-icons/lu";

function AnalyticsPage() {
  const [days, setDays] = useState<number>(30);

  const { data: summaryData } = useQuery({
    queryKey: ["analytics-summary", days],
    queryFn: () => getAnalyticsSummary(days),
  });

  const { data: dailyData } = useQuery({
    queryKey: ["analytics-daily", days],
    queryFn: () => getDailyAnalytics(days),
  });

  const { data: productsData } = useQuery({
    queryKey: ["analytics-products", days],
    queryFn: () => getProductAnalytics(days, 5),
  });

  const { data: storesData } = useQuery({
    queryKey: ["analytics-stores", days],
    queryFn: () => getStoreAnalytics(days),
  });

  const { data: countriesData } = useQuery({
    queryKey: ["analytics-countries", days],
    queryFn: () => getCountryAnalytics(days),
  });

  const { data: devicesData } = useQuery({
    queryKey: ["analytics-devices", days],
    queryFn: () => getDeviceAnalytics(days),
  });

  const summary = summaryData?.data;

  const stats = [
    {
      title: "Total Clicks",
      value: summary?.total_clicks?.toLocaleString() || "4,532",
      icon: LuMousePointerClick,
      color: "text-primary bg-primary/10",
    },
    {
      title: "Unique Visitors",
      value: summary?.unique_visitors?.toLocaleString() || "1,245",
      icon: LuUsers,
      color: "text-secondary bg-secondary/10",
    },
    {
      title: "Click-Through Rate",
      value: summary?.click_through_rate || "4.2%",
      icon: LuTrendingUp,
      color: "text-accent bg-accent/10",
    },
    {
      title: "Avg Clicks / Day",
      value: summary?.average_clicks_per_day?.toFixed(1) || "151.1",
      icon: LuCalendar,
      color: "text-green-600 bg-green-500/10",
    },
  ];

  const dailyList = dailyData?.data || [
    { date: "07/15", total_clicks: 45 },
    { date: "07/20", total_clicks: 65 },
    { date: "07/25", total_clicks: 90 },
    { date: "07/30", total_clicks: 120 },
    { date: "08/04", total_clicks: 140 },
    { date: "08/09", total_clicks: 180 },
  ];

  const topProducts = productsData?.data || [
    { id: 1, title: "Wireless Headphones", total_clicks: 234 },
    { id: 2, title: "Smart Watch", total_clicks: 198 },
    { id: 3, title: "Camera Lens", total_clicks: 145 },
    { id: 4, title: "Gaming Keyboard", total_clicks: 98 },
    { id: 5, title: "USB-C Hub", total_clicks: 64 },
  ];

  const storeList = storesData?.data || [
    { store_name: "Amazon", total_clicks: 2800 },
    { store_name: "Walmart", total_clicks: 1200 },
    { store_name: "Daraz", total_clicks: 532 },
  ];

  const countriesList = countriesData?.data || [
    { country: "United States", total_clicks: 2345 },
    { country: "India", total_clicks: 890 },
    { country: "United Kingdom", total_clicks: 456 },
    { country: "Canada", total_clicks: 321 },
  ];

  const devicesList = devicesData?.data || [
    { device: "iPhone (iOS)", total_clicks: 2345 },
    { device: "Android Phone", total_clicks: 1220 },
    { device: "Desktop (Windows/Mac)", total_clicks: 890 },
  ];

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header & Date Range Picker */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Analytics Overview
          </h1>
          <p className="text-xs text-muted-foreground">
            Track storefront engagement, clicks by store, devices, and top products
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>

          <button
            onClick={() => toast.info("Exporting analytics report...")}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm hover:bg-muted"
          >
            <LuDownload className="size-4" />
            <span className="hidden sm:inline">Export Report</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <div className={`flex size-12 items-center justify-center rounded-2xl ${s.color}`}>
                <Icon className="size-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-muted-foreground">
                  {s.title}
                </span>
                <span className="text-xl font-bold text-foreground">
                  {s.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart 1: Chart.js Daily Clicks Line Chart */}
      <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-foreground">Daily Click Performance</h2>
            <p className="text-xs text-muted-foreground">Interactive Chart.js tracking of visitor clicks over time</p>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            {days} Days Trend
          </span>
        </div>

        <div className="h-64 w-full pt-2">
          <LineChart
            labels={dailyList.map((d) => d.date)}
            data={dailyList.map((d) => d.total_clicks)}
            label="Total Clicks"
            color="#E1306C"
          />
        </div>
      </div>

      {/* Grid: Store Performance & Top Products */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Chart 2: Store Breakdown Doughnut Chart */}
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <LuStore className="size-5 text-secondary" />
            <h2 className="text-base font-bold text-foreground">Store Click Distribution</h2>
          </div>
          <div className="h-64 w-full">
            <DoughnutChart
              labels={storeList.map((s) => s.store_name)}
              data={storeList.map((s) => s.total_clicks)}
              colors={["#FF9900", "#0071DC", "#F7941E", "#0046BE", "#CC0000"]}
            />
          </div>
        </div>

        {/* Chart 3: Top Products Bar Chart */}
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <LuMousePointerClick className="size-5 text-primary" />
            <h2 className="text-base font-bold text-foreground">Top Products by Clicks</h2>
          </div>
          <div className="h-64 w-full">
            <BarChart
              labels={topProducts.map((p) => p.title.length > 15 ? p.title.substring(0, 15) + "..." : p.title)}
              data={topProducts.map((p) => p.total_clicks)}
              label="Clicks"
              colors={["#E1306C", "#0095F6", "#FCAF45", "#22c55e", "#a855f7"]}
            />
          </div>
        </div>
      </div>

      {/* Grid: Country & Device Breakdown */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Country Breakdown */}
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <LuGlobe className="size-5 text-blue-500" />
            <h2 className="text-base font-bold text-foreground">Visitors by Country</h2>
          </div>
          <div className="flex flex-col gap-3">
            {countriesList.map((c) => (
              <div key={c.country} className="flex items-center justify-between text-xs border-b border-border pb-2.5 last:border-0">
                <span className="font-semibold text-foreground">{c.country}</span>
                <span className="font-mono text-muted-foreground">{c.total_clicks} clicks</span>
              </div>
            ))}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <LuSmartphone className="size-5 text-green-600" />
            <h2 className="text-base font-bold text-foreground">Device & Platform</h2>
          </div>
          <div className="flex flex-col gap-3">
            {devicesList.map((d) => (
              <div key={d.device} className="flex items-center justify-between text-xs border-b border-border pb-2.5 last:border-0">
                <span className="font-semibold text-foreground">{d.device}</span>
                <span className="font-mono text-muted-foreground">{d.total_clicks} clicks</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;
