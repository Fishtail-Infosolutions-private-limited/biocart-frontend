"use client";

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-8 pb-10 animate-pulse">
      {/* Top Banner Skeleton */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-60 rounded-lg bg-muted" />
          <div className="h-4 w-40 rounded-md bg-muted" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-44 rounded-xl bg-muted" />
          <div className="h-9 w-32 rounded-xl bg-muted" />
        </div>
      </div>

      {/* 4 Stat Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm min-h-[110px]"
          >
            <div className="flex justify-between items-center">
              <div className="h-3.5 w-24 rounded bg-muted" />
              <div className="size-9 rounded-xl bg-muted" />
            </div>
            <div className="flex justify-between items-baseline mt-4">
              <div className="h-7 w-20 rounded-md bg-muted" />
              <div className="h-3.5 w-16 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>

      {/* Chart & Store Section Skeleton */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div className="h-5 w-48 rounded bg-muted" />
            <div className="h-6 w-24 rounded-lg bg-muted" />
          </div>
          <div className="h-64 w-full rounded-xl bg-muted/40" />
        </div>

        <div className="lg:col-span-4 flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="h-5 w-36 rounded bg-muted mb-6" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 w-20 rounded bg-muted" />
                  <div className="h-4 w-16 rounded bg-muted" />
                </div>
                <div className="h-2 w-full rounded-full bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performing Products Skeleton */}
      <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="h-5 w-56 rounded bg-muted mb-6" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-background"
            >
              <div className="flex items-center gap-3">
                <div className="size-6 rounded-lg bg-muted" />
                <div className="space-y-1.5">
                  <div className="h-4 w-40 rounded bg-muted" />
                  <div className="h-3 w-16 rounded bg-muted" />
                </div>
              </div>
              <div className="h-7 w-20 rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DashboardSkeleton;
