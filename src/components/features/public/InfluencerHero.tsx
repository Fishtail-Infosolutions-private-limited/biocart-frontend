"use client";

import { Influencer } from "@/lib/types";
import { LuUser, LuShare2, LuCheck } from "react-icons/lu";
import { useState } from "react";
import { toast } from "sonner";

interface InfluencerHeroProps {
  influencer: Influencer;
}

function InfluencerHero({ influencer }: InfluencerHeroProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: influencer.name,
          text: influencer.profile?.bio || `Check out ${influencer.name}'s storefront!`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        toast.success("Link copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* ignore share errors */
    }
  };

  return (
    <section className="relative overflow-hidden bg-background py-5 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="size-16 sm:size-20 overflow-hidden rounded-full border border-border bg-muted">
              {influencer.avatar ? (
                <img
                  src={influencer.avatar}
                  alt={influencer.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
                  <LuUser className="size-8 sm:size-10" />
                </div>
              )}
            </div>
          </div>

          {/* Name & Bio */}
          <div className="min-w-0 flex-1">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
              {influencer.name}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
              {influencer.profile?.bio || `@${influencer.username}`}
            </p>
          </div>
        </div>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted active:scale-95 shrink-0 cursor-pointer"
          aria-label="Share Storefront"
          title="Share Storefront"
        >
          {copied ? <LuCheck className="size-4 text-success" /> : <LuShare2 className="size-4" />}
        </button>
      </div>
    </section>
  );
}

export default InfluencerHero;
