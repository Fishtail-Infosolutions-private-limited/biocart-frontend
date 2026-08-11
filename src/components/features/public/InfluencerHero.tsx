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

  const hasCover = Boolean(influencer.profile.cover_image);

  return (
    <section className="relative overflow-hidden">
      {/* Cover Image or Gradient Background */}
      {hasCover ? (
        <>
          <img
            src={influencer.profile.cover_image!}
            alt={`${influencer.name}'s cover`}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/70" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(225,48,108,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(0,149,246,0.08),transparent_50%)]" />
        </>
      )}

      <div className="relative mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <div className="flex flex-col items-center text-center">
          {/* Avatar */}
          <div className="relative mb-5">
            <div className={`size-24 overflow-hidden rounded-full border-[3px] shadow-lg sm:size-28 ${
              hasCover ? "border-white/30 bg-white/10" : "border-primary/20 bg-muted"
            }`}>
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
            <div className={`absolute bottom-1 right-1 size-4 rounded-full border-2 bg-success ${
              hasCover ? "border-black/30" : "border-card"
            }`} />
          </div>

          {/* Name & Username */}
          <h1 className={`text-2xl font-bold tracking-tight sm:text-3xl ${
            hasCover ? "text-white" : "text-foreground"
          }`}>
            {influencer.name}
          </h1>
          <p className={`mt-1 text-sm ${hasCover ? "text-white/70" : "text-muted-foreground"}`}>
            @{influencer.username}
          </p>

          {/* Bio */}
          {influencer.profile.bio && (
            <p className={`mt-4 max-w-lg text-sm leading-relaxed ${
              hasCover ? "text-white/80" : "text-muted-foreground"
            }`}>
              {influencer.profile.bio}
            </p>
          )}

          {/* Category Badge */}
          {influencer.profile.category && (
            <span className={`mt-4 inline-block rounded-full px-4 py-1.5 text-xs font-medium shadow-sm ${
              hasCover
                ? "border border-white/20 bg-white/10 text-white backdrop-blur-md"
                : "border border-border bg-card text-muted-foreground"
            }`}>
              {influencer.profile.category}
            </span>
          )}

          {/* Meta Info */}
          <div className={`mt-5 flex items-center gap-5 text-xs ${
            hasCover ? "text-white/70" : "text-muted-foreground"
          }`}>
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
                      className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize shadow-sm transition-colors ${
                        hasCover
                          ? "border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
                          : "border border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary"
                      }`}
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
