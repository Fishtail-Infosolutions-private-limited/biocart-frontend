"use client";

import { Influencer } from "@/lib/types";
import { LuUser, LuMail, LuCalendar } from "react-icons/lu";

interface InfluencerHeroProps {
  influencer: Influencer;
}

function InfluencerHero({ influencer }: InfluencerHeroProps) {
  const joinedDate = new Date(influencer.created_at).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" },
  );

  return (
    <section className="relative overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(225,48,108,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(0,149,246,0.08),transparent_50%)]" />

      <div className="relative mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <div className="flex flex-col items-center text-center">
          {/* Avatar */}
          <div className="relative mb-5">
            <div className="size-24 overflow-hidden rounded-full border-[3px] border-primary/20 bg-muted shadow-lg sm:size-28">
              {influencer.avatar ? (
                <img
                  src={influencer.avatar}
                  alt={influencer.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                  <LuUser className="size-10 text-muted-foreground sm:size-12" />
                </div>
              )}
            </div>
            {/* Online indicator */}
            <div className="absolute bottom-1 right-1 size-4 rounded-full border-2 border-card bg-success" />
          </div>

          {/* Name & Username */}
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {influencer.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            @{influencer.username}
          </p>

          {/* Bio */}
          {influencer.profile.bio && (
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
              {influencer.profile.bio}
            </p>
          )}

          {/* Category Badge */}
          {influencer.profile.category && (
            <span className="mt-4 inline-block rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
              {influencer.profile.category}
            </span>
          )}

          {/* Meta Info */}
          <div className="mt-5 flex items-center gap-5 text-xs text-muted-foreground">
            {influencer.profile.contact_email && (
              <span className="flex items-center gap-1.5">
                <LuMail className="size-3.5" />
                {influencer.profile.contact_email}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <LuCalendar className="size-3.5" />
              Joined {joinedDate}
            </span>
          </div>

          {/* Social Links */}
          {influencer.profile.social_links &&
            Object.keys(influencer.profile.social_links).length > 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {Object.entries(influencer.profile.social_links).map(
                  ([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium capitalize text-muted-foreground shadow-sm transition-colors hover:border-primary/30 hover:text-primary"
                    >
                      {platform}
                    </a>
                  ),
                )}
              </div>
            )}
        </div>
      </div>
    </section>
  );
}

export default InfluencerHero;
