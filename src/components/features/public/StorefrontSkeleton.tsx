"use client";

function StorefrontSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Skeleton */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/3 to-accent/5" />
        <div className="relative mx-auto max-w-4xl px-4 py-12 sm:py-16">
          <div className="flex flex-col items-center text-center">
            {/* Avatar Shimmer */}
            <div className="relative mb-5">
              <div className="size-24 animate-pulse rounded-full bg-muted sm:size-28" />
              <div className="absolute bottom-1 right-1 size-4 animate-pulse rounded-full bg-muted" />
            </div>

            {/* Name */}
            <div className="mb-2 h-8 w-52 animate-pulse rounded-lg bg-muted" />
            {/* Username */}
            <div className="h-4 w-28 animate-pulse rounded-md bg-muted" />

            {/* Bio */}
            <div className="mt-4 flex flex-col items-center gap-1.5">
              <div className="h-3.5 w-80 max-w-full animate-pulse rounded-md bg-muted" />
              <div className="h-3.5 w-60 max-w-full animate-pulse rounded-md bg-muted" />
            </div>

            {/* Category Badge */}
            <div className="mt-4 h-8 w-24 animate-pulse rounded-full bg-muted" />

            {/* Meta Info */}
            <div className="mt-5 flex items-center gap-5">
              <div className="h-4 w-36 animate-pulse rounded-md bg-muted" />
              <div className="h-4 w-28 animate-pulse rounded-md bg-muted" />
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-auto max-w-7xl px-4">
        <div className="h-px bg-border" />
      </div>

      {/* Featured Section Skeleton */}
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="size-9 animate-pulse rounded-xl bg-muted" />
          <div>
            <div className="mb-1.5 h-6 w-36 animate-pulse rounded-md bg-muted" />
            <div className="h-3 w-48 animate-pulse rounded-md bg-muted" />
          </div>
        </div>

        {/* Featured Cards - horizontal scroll effect */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-border bg-card"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
              <div className="space-y-2.5 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded-md bg-muted" />
                <div className="h-3 w-full animate-pulse rounded-md bg-muted" />
                <div className="h-3 w-2/3 animate-pulse rounded-md bg-muted" />
                <div className="flex items-baseline gap-2 pt-1">
                  <div className="h-5 w-16 animate-pulse rounded-md bg-muted" />
                  <div className="h-3 w-12 animate-pulse rounded-md bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All Products Grid Skeleton */}
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="size-9 animate-pulse rounded-xl bg-muted" />
          <div>
            <div className="mb-1.5 h-6 w-28 animate-pulse rounded-md bg-muted" />
            <div className="h-3 w-44 animate-pulse rounded-md bg-muted" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-border bg-card"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
              <div className="space-y-2.5 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded-md bg-muted" />
                <div className="h-3 w-full animate-pulse rounded-md bg-muted" />
                <div className="flex items-baseline gap-2 pt-1">
                  <div className="h-5 w-16 animate-pulse rounded-md bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Skeleton */}
      <div className="border-t border-border py-8">
        <div className="mx-auto flex justify-center">
          <div className="h-4 w-32 animate-pulse rounded-md bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default StorefrontSkeleton;
