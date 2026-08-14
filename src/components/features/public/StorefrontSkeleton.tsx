"use client";

function StorefrontSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Skeleton */}
      <div className="relative overflow-hidden bg-card border-b border-border">
        {/* Cover Shimmer */}
        <div className="h-36 sm:h-52 md:h-64 w-full animate-pulse bg-muted" />

        <div className="relative mx-auto max-w-4xl px-4 pb-6 pt-0">
          <div className="flex flex-col items-center text-center">
            {/* Avatar Shimmer */}
            <div className="-mt-12 sm:-mt-16 mb-3 relative">
              <div className="size-24 sm:size-28 md:size-32 animate-pulse rounded-full border-4 border-background bg-muted shadow-md" />
            </div>

            {/* Name */}
            <div className="mb-2 h-7 w-48 animate-pulse rounded-lg bg-muted" />
            {/* Username */}
            <div className="h-4 w-28 animate-pulse rounded-md bg-muted" />

            {/* Category Badge */}
            <div className="mt-3 h-7 w-24 animate-pulse rounded-full bg-muted" />

            {/* Bio */}
            <div className="mt-3 flex flex-col items-center gap-1.5 w-full max-w-md">
              <div className="h-3.5 w-3/4 animate-pulse rounded-md bg-muted" />
              <div className="h-3.5 w-1/2 animate-pulse rounded-md bg-muted" />
            </div>

            {/* Meta Info */}
            <div className="mt-4 flex items-center gap-4">
              <div className="h-4 w-32 animate-pulse rounded-md bg-muted" />
              <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Bar Skeleton */}
      <div className="sticky top-0 z-20 border-b border-border bg-background py-2.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto">
            <div className="h-9 w-28 animate-pulse rounded-xl bg-muted" />
            <div className="h-9 w-24 animate-pulse rounded-xl bg-muted" />
            <div className="h-9 w-24 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      </div>

      {/* Product Grid Skeleton */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-border bg-card"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
              <div className="space-y-2.5 p-3 sm:p-4">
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
