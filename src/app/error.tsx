"use client";

import { useEffect } from "react";
import Link from "next/link";
import { LuTriangleAlert, LuRefreshCw, LuArrowLeft } from "react-icons/lu";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RootError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Unhandled Application Error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mx-auto max-w-md">
        {/* Error Icon */}
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive shadow-xs">
          <LuTriangleAlert className="size-8" />
        </div>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Something went wrong
        </h1>

        {/* Message */}
        <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          {error?.message ||
            "An unexpected error occurred while loading this page. Please try refreshing or return to the home page."}
        </p>

        {error?.digest && (
          <p className="mt-2 font-mono text-[10px] text-muted-foreground/60">
            Error ID: {error.digest}
          </p>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-95 transition-all cursor-pointer"
          >
            <LuRefreshCw className="size-3.5" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-muted/40 active:scale-95 transition-all"
          >
            <LuArrowLeft className="size-3.5" />
            <span>Go to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
