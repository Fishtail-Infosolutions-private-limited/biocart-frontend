"use client";

import Link from "next/link";
import { LuArrowRight, LuSparkles } from "react-icons/lu";

export function CTASection() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary via-accent to-secondary p-8 sm:p-14 text-center text-white shadow-xl">
          
          {/* Subtle Overlay Pattern */}
          <div className="absolute inset-0 bg-black/15 backdrop-blur-[2px]" />

          <div className="relative z-10 mx-auto max-w-2xl flex flex-col items-center">
            
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold backdrop-blur-md">
              <LuSparkles className="size-3.5" />
              <span>Start Earning Today</span>
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl leading-tight">
              Ready to Launch Your Storefront?
            </h2>

            <p className="mt-3 text-xs sm:text-sm text-white/90 leading-relaxed max-w-lg">
              Join creators worldwide sharing their favorite products and monetizing their bio link effortlessly.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
              <Link
                href="/register"
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-xs font-bold text-foreground shadow-md transition-all hover:bg-white/90 active:scale-[0.98] cursor-pointer"
              >
                <span className="text-primary">Create Your Storefront</span>
                <LuArrowRight className="size-4 text-primary" />
              </Link>
              <Link
                href="/login"
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20 active:scale-[0.98] cursor-pointer"
              >
                <span>Log In to Dashboard</span>
              </Link>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

export default CTASection;
