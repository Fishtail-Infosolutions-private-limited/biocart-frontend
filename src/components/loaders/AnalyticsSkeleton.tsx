"use client";

function AnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-8 pb-12 animate-pulse">
      {/* Header & Date Range Picker Skeleton */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="h-7 w-52 rounded-lg bg-muted" />
          <div className="mt-2 h-4 w-80 max-w-full rounded-md bg-muted" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-32 rounded-xl bg-muted" />
          <div className="h-9 w-28 rounded-xl bg-muted" />
        </div>
      </div>

      {/* 4 Stat Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="size-12 rounded-2xl bg-muted" />
            <div className="flex flex-col gap-2">
              <div className="h-3.5 w-24 rounded bg-muted" />
              <div className="h-6 w-20 rounded-md bg-muted" />
            </div>
          </div>
        ))}
      </div>

      {/* Daily Click Performance Chart Skeleton */}
      <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="space-y-2">
            <div className="h-5 w-48 rounded-md bg-muted" />
            <div className="h-3.5 w-64 rounded-md bg-muted" />
          </div>
          <div className="h-6 w-24 rounded-full bg-muted" />
        </div>
        <div className="h-64 w-full rounded-xl bg-muted/40" />
      </div>

      {/* Grid: Store Performance & Top Products Skeletons */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="h-5 w-44 rounded-md bg-muted mb-6" />
          <div className="h-64 w-full rounded-xl bg-muted/40" />
        </div>
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="h-5 w-44 rounded-md bg-muted mb-6" />
          <div className="h-64 w-full rounded-xl bg-muted/40" />
        </div>
      </div>

      {/* Grid: Country & Device Breakdown Skeletons */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="h-5 w-40 rounded-md bg-muted mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-border">
                <div className="h-4 w-32 rounded bg-muted" />
                <div className="h-4 w-16 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="h-5 w-40 rounded-md bg-muted mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-border">
                <div className="h-4 w-36 rounded bg-muted" />
                <div className="h-4 w-16 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsSkeleton;
