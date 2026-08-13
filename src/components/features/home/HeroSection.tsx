"use client";

import Link from "next/link";
import { LuArrowRight, LuStore } from "react-icons/lu";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-24">
      {/* Soft Ambient Background Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[450px] w-[700px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl opacity-70" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          
          {/* Main Headline */}
          <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl leading-[1.1]">
            Curate, Share & Monetize Your{" "}
            <span className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
              Favorite Products
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            Build your professional link-in-bio storefront in minutes. Recommend products with affiliate links, organize collections, and grow your audience.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
            <Link
              href="/register"
              className="flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-primary px-7 py-3.5 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.98] cursor-pointer"
            >
              <span>Create Your Storefront</span>
              <LuArrowRight className="size-4" />
            </Link>
            <Link
              href="/search"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-xs font-semibold text-foreground shadow-xs transition-all hover:bg-muted active:scale-[0.98] cursor-pointer"
            >
              <LuStore className="size-4 text-muted-foreground" />
              <span>Explore Storefronts</span>
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;
