"use client";

import Link from "next/link";
import { TopInfluencer } from "@/lib/types";
import { LuArrowRight } from "react-icons/lu";
import { getImageUrl, handleImageError } from "@/lib/utils";

interface TopInfluencersProps {
  influencers: TopInfluencer[];
}

export function TopInfluencers({ influencers }: TopInfluencersProps) {
  if (!influencers || influencers.length === 0) return null;

  return (
    <section className="py-14 bg-muted/30 border-y border-border/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Top Influencers
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Discover featured creators and explore their curated storefronts
            </p>
          </div>
          <Link
            href="/search?type=influencer"
            className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors group shrink-0"
          >
            <span>Browse All Creators</span>
            <LuArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Influencers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
          {influencers.map((influencer) => {
            const avatarUrl = getImageUrl(influencer.avatar);
            return (
              <Link
                key={influencer.id}
                href={`/${influencer.username}`}
                className="group flex flex-col items-center rounded-2xl border border-border bg-card p-5 text-center shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md hover:-translate-y-1"
              >
                {/* Avatar Ring */}
                <div className="relative size-16 sm:size-20 mb-3.5 p-0.5 rounded-full bg-gradient-to-tr from-primary via-accent to-secondary shadow-xs transition-transform group-hover:scale-105">
                  <div className="size-full rounded-full bg-background p-0.5">
                    <div className="size-full rounded-full bg-muted overflow-hidden flex items-center justify-center">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={influencer.name}
                          className="size-full object-cover"
                          onError={handleImageError}
                        />
                      ) : (
                        <span className="text-base font-extrabold text-foreground">
                          {influencer.name?.charAt(0)?.toUpperCase() || "I"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

              {/* Name & Handle */}
              <h3 className="w-full truncate text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                {influencer.name}
              </h3>
              <p className="w-full truncate text-[11px] text-muted-foreground mt-0.5">
                @{influencer.username}
              </p>
            </Link>
          );
        })}
        </div>
      </div>
    </section>
  );
}

export default TopInfluencers;
