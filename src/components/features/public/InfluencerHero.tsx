"use client";

import { Influencer } from "@/lib/types";
import Image from "next/image";
import { LuUser, LuShare2, LuCheck, LuBadgeCheck, LuSun, LuMoon } from "react-icons/lu";
import {
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/utils";

interface InfluencerHeroProps {
  influencer: Influencer;
}

export function InfluencerHero({ influencer }: InfluencerHeroProps) {
  const [copied, setCopied] = useState(false);
  const { theme, setTheme } = useTheme();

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
  const coverImage = getImageUrl(profile?.cover_image);
  const avatarImage = getImageUrl(influencer.avatar);
  const socialLinks = profile?.social_links || {};
  const hasSocials = Object.values(socialLinks).some((v) => Boolean(v));

  return (
    <section className="relative w-full bg-background border-b border-border/40">
      {/* ─── MOBILE VIEW (100% Exact Match to Prototype Image 1 - UNTOUCHED) ─── */}
      <div className="sm:hidden pt-4 pb-3 px-4 flex items-start justify-between gap-3">
        {/* Avatar + Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-full border-2 border-border bg-muted shadow-xs">
            {avatarImage ? (
              <Image
                src={avatarImage}
                alt={influencer.name}
                width={64}
                height={64}
                className="h-full w-full object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground font-semibold text-lg">
                {influencer.name?.charAt(0)?.toUpperCase() || (
                  <LuUser className="size-8" />
                )}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold tracking-tight text-foreground truncate">
              {influencer.name}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
              {profile?.bio ||
                "Tech, gadgets, and gear I actually use and recommend."}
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

      {/* ─── DESKTOP / LAPTOP VIEW (Spacious & Clean Layout with Proper Breathing Margins) ─── */}
      <div className="hidden sm:block">
        {/* Cover Banner */}
        <div className="relative h-32 md:h-40 lg:h-44 w-full overflow-hidden bg-gradient-to-r from-primary/15 via-accent/15 to-secondary/15">
          {coverImage ? (
            <Image
              src={coverImage}
              alt={`${influencer.name} cover`}
              fill
              sizes="100vw"
              className="h-full w-full object-cover"
              priority
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-primary/10 via-card to-secondary/10" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
        </div>

        {/* Creator Info Container with Generous Spacing & No Clutter */}
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="relative flex flex-col md:flex-row md:items-start justify-between gap-6 pt-3 pb-6">
            {/* Left: Overlapping Avatar + Text Details */}
            <div className="flex items-start gap-5 lg:gap-6 min-w-0 flex-1">
              {/* Overlapping Avatar */}
              <div className="relative -mt-14 md:-mt-16 lg:-mt-8 size-24 md:size-28 lg:size-32 shrink-0 overflow-hidden rounded-full border-4 border-background bg-card shadow-xl ring-1 ring-border/40 z-10">
                {avatarImage ? (
                  <Image
                    src={avatarImage}
                    alt={influencer.name}
                    width={128}
                    height={128}
                    className="h-full w-full object-cover"
                    priority
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground font-semibold text-2xl">
                    {influencer.name?.charAt(0)?.toUpperCase() || "C"}
                  </div>
                )}
              </div>

              {/* Creator Text Info with Proper Top & Bottom Breathing Room */}
              <div className="min-w-0 flex-1 pt-2 sm:pt-2.5">
                {/* Name + Badges */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl md:text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                    {influencer.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    <LuBadgeCheck className="size-3.5" /> Verified
                  </span>
                  {profile?.category && (
                    <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      {profile.category}
                    </span>
                  )}
                </div>

                {/* Username handle */}
                <p className="text-xs font-mono text-muted-foreground mt-1">
                  @{influencer.username}
                </p>

                {/* Bio text with clean margin */}
                {profile?.bio && (
                  <p className="text-xs md:text-sm text-muted-foreground mt-2.5 max-w-2xl leading-relaxed">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Social Media Icons + Share Button */}
            <div className="flex flex-wrap items-center gap-3 shrink-0 pt-2 sm:pt-3">
              {/* Social Links */}
              {hasSocials && (
                <div className="flex items-center gap-2">
                  {socialLinks.instagram && (
                    <a
                      href={socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                      title="Instagram"
                      aria-label="Instagram"
                    >
                      <FaInstagram className="size-4.5" />
                    </a>
                  )}
                  {socialLinks.youtube && (
                    <a
                      href={socialLinks.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex size-9 items-center justify-center rounded-xl bg-[#FF0000] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                      title="YouTube"
                      aria-label="YouTube"
                    >
                      <FaYoutube className="size-4.5" />
                    </a>
                  )}
                  {socialLinks.twitter && (
                    <a
                      href={socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex size-9 items-center justify-center rounded-xl bg-[#000000] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                      title="X"
                      aria-label="X"
                    >
                      <FaXTwitter className="size-4" />
                    </a>
                  )}
                  {socialLinks.tiktok && (
                    <a
                      href={socialLinks.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex size-9 items-center justify-center rounded-xl bg-[#000000] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                      title="TikTok"
                      aria-label="TikTok"
                    >
                      <FaTiktok className="size-4.5" />
                    </a>
                  )}
                  {socialLinks.facebook && (
                    <a
                      href={socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex size-9 items-center justify-center rounded-xl bg-[#1877F2] text-white shadow-xs hover:scale-110 active:scale-95 transition-all"
                      title="Facebook"
                      aria-label="Facebook"
                    >
                      <FaFacebookF className="size-4" />
                    </a>
                  )}
                </div>
              )}

              {/* Share Storefront Button */}
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-2xs hover:border-primary/40 hover:bg-muted/40 active:scale-95 transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <LuCheck className="size-4 text-green-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <LuShare2 className="size-4 text-primary" />
                    <span>Share</span>
                  </>
                )}
              </button>

              {/* Dark and Light Mode Toggle - Laptop Screen Only beside Share Button */}
              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="relative flex size-9 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-2xs hover:border-primary/40 hover:bg-muted/40 active:scale-95 transition-all cursor-pointer"
                aria-label="Toggle theme"
                title="Toggle dark/light mode"
              >
                <LuSun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
                <LuMoon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-indigo-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default InfluencerHero;
