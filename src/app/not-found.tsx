"use client";

import Link from "next/link";
import { LuFileQuestion, LuArrowLeft, LuSearch } from "react-icons/lu";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mx-auto max-w-md">
        {/* 404 Illustration / Icon */}
        <div className="mx-auto mb-6 flex size-18 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-xs">
          <LuFileQuestion className="size-9" />
        </div>

        {/* 404 Heading */}
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-primary">
          404 Error
        </span>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Page not found
        </h1>

        {/* Message */}
        <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          Sorry, we couldn’t find the page you’re looking for. It might have
          been moved, renamed, or no longer exists.
        </p>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-95 transition-all"
          >
            <LuArrowLeft className="size-3.5" />
            <span>Go to Home</span>
          </Link>

          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-muted/40 active:scale-95 transition-all"
          >
            <LuSearch className="size-3.5" />
            <span>Browse Products</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
