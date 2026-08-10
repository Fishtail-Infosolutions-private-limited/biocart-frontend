"use client";

import { HomepageStats } from "@/lib/types";
import { LuUsers, LuPackage, LuMousePointer, LuUserCheck } from "react-icons/lu";

interface StatsSectionProps {
  stats: HomepageStats;
}

export function StatsSection({ stats }: StatsSectionProps) {
  if (!stats) return null;

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num || 0);
  };

  const statItems = [
    {
      label: "Active Influencers",
      value: formatNumber(stats.total_influencers),
      icon: LuUsers,
      color: "from-[#E1306C] to-[#FCAF45]",
    },
    {
      label: "Total Products Listed",
      value: formatNumber(stats.total_products),
      icon: LuPackage,
      color: "from-[#FCAF45] to-green-500",
    },
    {
      label: "Total Tracked Clicks",
      value: formatNumber(stats.total_clicks),
      icon: LuMousePointer,
      color: "from-[#0095F6] to-[#E1306C]",
    },
    {
      label: "Registered Users",
      value: formatNumber(stats.total_users),
      icon: LuUserCheck,
      color: "from-purple-500 to-[#0095F6]",
    },
  ];

  return (
    <section className="py-12 bg-muted/20 border-y border-border/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            ⚡ Platform Impact & Reach
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Empowering thousands of content creators to monetize their influence
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {statItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-xs transition-all hover:shadow-md hover:-translate-y-0.5"
              >
                {/* Decorative background glow */}
                <div
                  className={`absolute -right-6 -top-6 size-24 rounded-full bg-gradient-to-br ${item.color} opacity-10 blur-xl`}
                />

                <div className="flex items-center justify-between">
                  <div className={`flex size-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} text-white shadow-xs`}>
                    <Icon className="size-5" />
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    {item.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default StatsSection;
