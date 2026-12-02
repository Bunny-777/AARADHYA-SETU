interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = 'h-4 w-24' }: SkeletonProps) {
  return <div className={`bg-cream rounded-sm animate-pulse ${className}`} />;
}

export function StatCardsSkeleton() {
  return (
    <section
      aria-label="Loading workflow stage counts"
      className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-gutter-md items-stretch"
    >
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="h-full bg-pure-white border border-card-border rounded-lg p-3.5 md:p-gutter-lg shadow-[0_1px_3px_rgba(42,47,54,0.04)] flex flex-col justify-between gap-3 md:gap-gutter-md"
        >
          <Skeleton className="h-6 w-28 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-8 md:h-10 w-12" />
            <Skeleton className="hidden md:block h-3.5 w-36" />
          </div>
        </div>
      ))}
    </section>
  );
}

export function BookingsTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-card-border p-4 md:p-gutter-lg" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="py-4 flex items-center justify-between gap-4 animate-pulse">
          <div className="h-4 w-20 bg-cream rounded-sm" />
          <div className="flex flex-col gap-2 w-36 md:w-40">
            <div className="h-4 w-28 bg-cream rounded-sm" />
            <div className="h-3 w-24 bg-cream rounded-sm" />
          </div>
          <div className="hidden md:block h-4 w-32 bg-cream rounded-sm" />
          <div className="hidden md:block h-4 w-24 bg-cream rounded-sm" />
          <div className="hidden md:block h-4 w-16 bg-cream rounded-sm" />
          <div className="h-6 w-28 bg-cream rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function NotificationsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="divide-y divide-card-border p-4 md:p-gutter-lg" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="py-4 flex items-start justify-between gap-4 animate-pulse">
          <div className="h-4 w-20 bg-cream rounded-sm" />
          <div className="h-4 w-28 bg-cream rounded-sm" />
          <div className="hidden md:block h-4 w-72 bg-cream rounded-sm" />
          <div className="h-6 w-28 bg-cream rounded-full" />
          <div className="hidden md:block h-4 w-20 bg-cream rounded-sm" />
        </div>
      ))}
    </div>
  );
}

export function BookingDetailSkeleton() {
  return (
    <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-gutter-lg items-start">
      <div className="lg:col-span-5 bg-pure-white border border-card-border rounded-lg p-4 md:p-gutter-lg space-y-4">
        <Skeleton className="h-6 w-36" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="py-2 flex justify-between gap-4 border-b border-card-border last:border-0">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </div>
      <div className="lg:col-span-7 flex flex-col gap-4 md:gap-gutter-lg">
        <div className="bg-pure-white border border-card-border rounded-lg p-4 md:p-gutter-lg space-y-6">
          <Skeleton className="h-6 w-40" />
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <Skeleton className="w-9 h-9 rounded-full" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
          <Skeleton className="h-12 w-full rounded-md" />
        </div>
        <div className="bg-pure-white border border-card-border rounded-lg p-4 md:p-gutter-lg space-y-4">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
