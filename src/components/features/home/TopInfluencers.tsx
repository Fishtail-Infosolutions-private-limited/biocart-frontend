"use client";

import Link from "next/link";
import { TopInfluencer } from "@/lib/types";
import { LuArrowRight, LuMousePointer } from "react-icons/lu";

interface TopInfluencersProps {
  influencers: TopInfluencer[];
}

export function TopInfluencers({ influencers }: TopInfluencersProps) {
  if (!influencers || influencers.length === 0) return null;

  const formatClicks = (count: number) => {
    if (count >= 1000) {
      return (count / 1000).toFixed(1) + "k";
    }
    return count.toString();
  };

  return (
    <section className="py-12 bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl flex items-center gap-2">
              <span>🔥 Top Influencers</span>
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                This Week
              </span>
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Top performing creators by total storefront clicks
            </p>
          </div>
          <Link
            href="/search"
            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline group"
          >
            <span>View All</span>
            <LuArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Influencers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {influencers.map((influencer) => (
            <Link
              key={influencer.id}
              href={`/${influencer.username}`}
              className="group flex flex-col items-center rounded-2xl border border-border/60 bg-card p-4 text-center shadow-xs transition-all hover:border-primary/40 hover:shadow-md hover:-translate-y-1"
            >
              {/* Instagram-inspired Avatar Ring */}
              <div className="relative size-16 sm:size-20 mb-3 p-[2.5px] rounded-full bg-gradient-to-tr from-[#E1306C] via-[#FCAF45] to-[#0095F6] shadow-sm transition-transform group-hover:scale-105">
                <div className="size-full rounded-full bg-background p-0.5">
                  <div className="size-full rounded-full bg-muted overflow-hidden flex items-center justify-center">
                    {influencer.avatar ? (
                      <img
                        src={influencer.avatar}
                        alt={influencer.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-extrabold text-foreground">
                        {influencer.name?.charAt(0)?.toUpperCase() || "I"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Name & Handle */}
              <h3 className="w-full truncate text-xs font-bold text-foreground group-hover:text-primary">
                {influencer.name}
              </h3>
              <p className="w-full truncate text-[11px] text-muted-foreground">
                @{influencer.username}
              </p>

              {/* Clicks Badge */}
              <div className="mt-3 flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
                <LuMousePointer className="size-3" />
                <span>{formatClicks(influencer.clicks_count)} clicks</span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}

export default TopInfluencers;
