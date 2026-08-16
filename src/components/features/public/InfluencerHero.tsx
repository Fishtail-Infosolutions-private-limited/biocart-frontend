"use client";

import { Influencer } from "@/lib/types";
import {
  LuUser,
  LuShare2,
  LuCheck,
  LuMail,
  LuBadgeCheck,
  LuSparkles,
} from "react-icons/lu";
import {
  FaInstagram,
  FaYoutube,
  FaTwitter,
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";
import { useState } from "react";
import { toast } from "sonner";

interface InfluencerHeroProps {
  influencer: Influencer;
}

export function InfluencerHero({ influencer }: InfluencerHeroProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      if (typeof window !== "undefined") {
        if (navigator.share) {
          await navigator.share({
            title: influencer.name,
            text:
              influencer.profile?.bio ||
              `Check out ${influencer.name}'s official storefront on BioCart!`,
            url: window.location.href,
          });
        } else {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          toast.success("Storefront link copied to clipboard!");
          setTimeout(() => setCopied(false), 2000);
        }
      }
    } catch {
      /* ignore share dismissal */
    }
  };

  const profile = influencer.profile;
  const coverImage = profile?.cover_image;
  const socialLinks = profile?.social_links || {};
  const hasSocials = Object.values(socialLinks).some((v) => Boolean(v));

  return (
    <section className="relative w-full bg-background border-b border-border/40">
      {/* ─── DESKTOP COVER IMAGE BANNER (Hidden on mobile) ─── */}
      {coverImage && (
        <div className="hidden sm:block relative h-40 md:h-52 lg:h-60 w-full overflow-hidden bg-muted">
          <img
            src={coverImage}
            alt={`${influencer.name} cover`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ─── MOBILE VIEW (Exact Match to Prototype Image 1) ─── */}
        <div className="sm:hidden pt-4 pb-3 flex items-start justify-between gap-3">
          {/* Avatar + Info */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-16 shrink-0 overflow-hidden rounded-full border-2 border-border bg-muted shadow-xs">
              {influencer.avatar ? (
                <img
                  src={influencer.avatar}
                  alt={influencer.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground font-bold text-lg">
                  {influencer.name?.charAt(0)?.toUpperCase() || <LuUser className="size-8" />}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-bold tracking-tight text-foreground truncate">
                  {influencer.name}
                </h1>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                {profile?.bio || "Tech, gadgets, and gear I actually use and recommend."}
              </p>
            </div>
          </div>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex size-9 items-center justify-center rounded-full text-foreground hover:bg-muted active:scale-95 transition-all cursor-pointer shrink-0"
            aria-label="Share Storefront"
            title="Share Storefront"
          >
            {copied ? (
              <LuCheck className="size-4.5 text-green-600" />
            ) : (
              <LuShare2 className="size-4.5" />
            )}
          </button>
        </div>

        {/* ─── DESKTOP / LAPTOP VIEW (Rich, spacious, modern creator header) ─── */}
        <div className="hidden sm:flex flex-col md:flex-row md:items-end justify-between gap-6 py-6 relative">
          <div className="flex items-start md:items-end gap-5 min-w-0">
            {/* Creator Avatar (Overlapping cover if cover exists) */}
            <div
              className={`relative size-24 md:size-28 lg:size-32 shrink-0 overflow-hidden rounded-full border-4 border-background bg-card shadow-md ${
                coverImage ? "-mt-12 md:-mt-14" : ""
              }`}
            >
              {influencer.avatar ? (
                <img
                  src={influencer.avatar}
                  alt={influencer.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground font-bold text-2xl">
                  {influencer.name?.charAt(0)?.toUpperCase() || "C"}
                </div>
              )}
            </div>

            {/* Creator Text Info */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl md:text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                  {influencer.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                  <LuBadgeCheck className="size-3.5" /> Verified Creator
                </span>
                {profile?.category && (
                  <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                    {profile.category}
                  </span>
                )}
              </div>

              <p className="text-xs font-mono text-muted-foreground mt-0.5">
                @{influencer.username}
              </p>

              <p className="text-xs md:text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed">
                {profile?.bio || "Tech, gadgets, and gear I actually use and recommend."}
              </p>

              {/* Creator Meta: Email & Social Links */}
              <div className="flex flex-wrap items-center gap-4 mt-3 pt-2 border-t border-border/40">
                {profile?.contact_email && (
                  <a
                    href={`mailto:${profile.contact_email}`}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                  >
                    <LuMail className="size-3.5" />
                    <span>{profile.contact_email}</span>
                  </a>
                )}

                {/* Social Media Links */}
                {hasSocials && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {socialLinks.instagram && (
                      <a
                        href={socialLinks.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-7 items-center justify-center rounded-lg border border-border bg-card hover:text-pink-600 hover:border-pink-600/40 transition-colors"
                        title="Instagram"
                      >
                        <FaInstagram className="size-3.5" />
                      </a>
                    )}
                    {socialLinks.youtube && (
                      <a
                        href={socialLinks.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-7 items-center justify-center rounded-lg border border-border bg-card hover:text-red-600 hover:border-red-600/40 transition-colors"
                        title="YouTube"
                      >
                        <FaYoutube className="size-3.5" />
                      </a>
                    )}
                    {socialLinks.twitter && (
                      <a
                        href={socialLinks.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-7 items-center justify-center rounded-lg border border-border bg-card hover:text-sky-500 hover:border-sky-500/40 transition-colors"
                        title="Twitter / X"
                      >
                        <FaTwitter className="size-3.5" />
                      </a>
                    )}
                    {socialLinks.tiktok && (
                      <a
                        href={socialLinks.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-7 items-center justify-center rounded-lg border border-border bg-card hover:text-foreground hover:border-foreground transition-colors"
                        title="TikTok"
                      >
                        <FaTiktok className="size-3.5" />
                      </a>
                    )}
                    {socialLinks.facebook && (
                      <a
                        href={socialLinks.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-7 items-center justify-center rounded-lg border border-border bg-card hover:text-blue-600 hover:border-blue-600/40 transition-colors"
                        title="Facebook"
                      >
                        <FaFacebookF className="size-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Right Action: Share Storefront */}
          <div className="flex items-center gap-3 shrink-0 pb-1">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-xs hover:border-primary/40 hover:bg-muted/40 active:scale-95 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <LuCheck className="size-4 text-green-600" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <LuShare2 className="size-4 text-primary" />
                  <span>Share Storefront</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default InfluencerHero;
