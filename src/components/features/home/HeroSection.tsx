"use client";

import Link from "next/link";
import { LuArrowRight, LuSparkles, LuCircleCheck, LuTrendingUp, LuStore } from "react-icons/lu";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-24">
      {/* Background Decorator Gradients */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#E1306C]/20 via-[#FCAF45]/15 to-[#0095F6]/20 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          
          {/* Top Pill Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold text-primary shadow-xs backdrop-blur-md">
            <LuSparkles className="size-3.5" />
            <span>The #1 Link-in-Bio Platform for Creator Storefronts</span>
          </div>

          {/* Main Headline */}
          <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            One Link for All Your{" "}
            <span className="bg-gradient-to-r from-[#E1306C] via-[#FCAF45] to-[#0095F6] bg-clip-text text-transparent">
              Products & Links
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Create your personalized digital storefront in 5 minutes. Monetsile your content with affiliate links, curated collections, and real-time click analytics.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
            <Link
              href="/register"
              className="flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-primary px-7 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-xl active:scale-[0.98]"
            >
              <span>Create Your Storefront</span>
              <LuArrowRight className="size-4" />
            </Link>
            <Link
              href="/search"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground shadow-xs transition-all hover:bg-muted active:scale-[0.98]"
            >
              <LuStore className="size-4 text-muted-foreground" />
              <span>Explore Storefronts</span>
            </Link>
          </div>

          {/* Feature Highlights */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <LuCircleCheck className="size-4 text-green-500" />
              <span>Free Forever Plan</span>
            </div>
            <div className="flex items-center gap-2">
              <LuCircleCheck className="size-4 text-green-500" />
              <span>Instant Affiliate Tracking</span>
            </div>
            <div className="flex items-center gap-2">
              <LuTrendingUp className="size-4 text-green-500" />
              <span>Real-Time Analytics</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;
