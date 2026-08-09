function StorefrontSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Hero Skeleton */}
      <div className="relative overflow-hidden bg-muted/30">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
          <div className="flex flex-col items-center text-center">
            {/* Avatar */}
            <div className="mb-5 size-24 rounded-full bg-muted sm:size-28" />
            {/* Name */}
            <div className="mb-2 h-7 w-48 rounded-lg bg-muted" />
            {/* Username */}
            <div className="h-4 w-28 rounded-md bg-muted" />
            {/* Meta */}
            <div className="mt-5 flex gap-4">
              <div className="h-4 w-32 rounded-md bg-muted" />
            </div>
          </div>
        </div>
      </div>

      {/* Featured Section Skeleton */}
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="size-9 rounded-xl bg-muted" />
          <div>
            <div className="mb-1.5 h-5 w-36 rounded-md bg-muted" />
            <div className="h-3 w-48 rounded-md bg-muted" />
          </div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="w-[280px] flex-shrink-0 rounded-2xl border border-border bg-card"
            >
              <div className="aspect-[4/3] w-full bg-muted" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-full rounded bg-muted" />
                <div className="h-5 w-20 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid Skeleton */}
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="size-9 rounded-xl bg-muted" />
          <div>
            <div className="mb-1.5 h-5 w-28 rounded-md bg-muted" />
            <div className="h-3 w-44 rounded-md bg-muted" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-border bg-card overflow-hidden"
            >
              <div className="aspect-[4/3] w-full bg-muted" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-full rounded bg-muted" />
                <div className="h-5 w-20 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StorefrontSkeleton;
