export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:gap-4 lg:gap-5 border-t border-l sm:border-0 border-border/80 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col justify-between border-r border-b sm:border border-border/80 bg-card p-3 sm:p-3.5 shadow-2xs space-y-2.5 rounded-none sm:rounded-2xl"
        >
          {/* Share Icon Placeholder */}
          <div className="flex justify-end mb-1">
            <div className="size-6 rounded-full bg-muted/60" />
          </div>

          {/* Square Image Placeholder */}
          <div className="aspect-square w-full bg-muted/50 flex items-center justify-center p-2" />

          {/* Product Info Shimmer */}
          <div className="mt-2 flex flex-col gap-1.5">
            <div className="h-3.5 w-4/5 rounded bg-muted" />
            <div className="h-3 w-1/2 rounded bg-muted/60" />
            <div className="pt-1">
              <div className="h-4 w-16 rounded bg-muted/80" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function StorefrontSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground animate-pulse pb-16">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER SKELETON (Mobile & Desktop Responsive)
         ───────────────────────────────────────────────────────────── */}
      
      {/* Mobile Header Skeleton (sm:hidden) */}
      <div className="sm:hidden pt-4 pb-3 px-4 flex items-start justify-between gap-3 border-b border-border/40">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Avatar */}
          <div className="size-16 shrink-0 rounded-full bg-muted" />
          {/* Info */}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-4.5 w-32 rounded bg-muted" />
            <div className="h-3 w-48 rounded bg-muted/70" />
          </div>
        </div>
        {/* Share Button */}
        <div className="size-9 shrink-0 rounded-full bg-muted" />
      </div>

      {/* Desktop Header Skeleton (hidden sm:block) */}
      <div className="hidden sm:block border-b border-border/40">
        {/* Compact Cover Banner */}
        <div className="h-32 md:h-40 lg:h-44 w-full bg-muted/60" />

        {/* Creator Info Container */}
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="relative flex flex-col md:flex-row md:items-start justify-between gap-6 pt-3 pb-6">
            {/* Left: Overlapping Avatar + Text Details */}
            <div className="flex items-start gap-5 lg:gap-6 min-w-0 flex-1">
              {/* Overlapping Avatar */}
              <div className="relative -mt-14 md:-mt-16 lg:-mt-18 size-24 md:size-28 lg:size-32 shrink-0 rounded-full border-4 border-background bg-muted shadow-lg" />

              {/* Text Info */}
              <div className="min-w-0 flex-1 pt-2 sm:pt-2.5 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-48 rounded-lg bg-muted" />
                  <div className="h-5 w-20 rounded-full bg-muted/80" />
                </div>
                <div className="h-3.5 w-24 rounded bg-muted/70" />
                <div className="h-4 w-full max-w-md rounded bg-muted/60 pt-1" />
              </div>
            </div>

            {/* Right: Social Icons + Share Button */}
            <div className="flex items-center gap-3 shrink-0 pt-2 sm:pt-3">
              <div className="flex items-center gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="size-8.5 rounded-xl bg-muted/70" />
                ))}
              </div>
              <div className="h-9 w-28 rounded-xl bg-muted" />
            </div>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. TABS BAR SKELETON
         ───────────────────────────────────────────────────────────── */}
      <div className="border-b border-border/40 py-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="h-7.5 w-14 rounded-full bg-muted" />
            <div className="h-7.5 w-22 rounded-full bg-muted/80" />
            <div className="h-7.5 w-22 rounded-full bg-muted/80" />
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. PRODUCTS GRID SKELETON
         ───────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-0 sm:px-6 lg:px-8 pt-0 sm:pt-6">
        <ProductGridSkeleton count={10} />
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. COLLECTIONS SKELETON AT BOTTOM
         ───────────────────────────────────────────────────────────── */}
      <section className="mt-12 border-t border-border bg-muted/10 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-1.5 mb-6">
            <div className="h-6 w-36 rounded bg-muted" />
            <div className="h-3.5 w-60 rounded bg-muted/60" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3"
              >
                <div className="h-4 w-16 rounded-full bg-muted/80" />
                <div className="h-5 w-3/4 rounded bg-muted" />
                <div className="h-3.5 w-full rounded bg-muted/60" />
                <div className="pt-2 border-t border-border/40 flex justify-between">
                  <div className="h-3.5 w-20 rounded bg-muted/70" />
                  <div className="size-4 rounded bg-muted/60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default StorefrontSkeleton;
