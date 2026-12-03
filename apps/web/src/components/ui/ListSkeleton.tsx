import { cn } from "../../lib/cn";

type ListSkeletonProps = {
  rows?: number;
  className?: string;
};

/** Card-shaped loading placeholder that mirrors the list pages. */
export function ListSkeleton({ rows = 4, className }: ListSkeletonProps) {
  return (
    <div
      className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", className)}
      aria-hidden="true"
    >
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="space-y-4 rounded-2xl border border-border bg-card p-5"
        >
          <div className="h-5 w-2/3 animate-pulse rounded bg-surface" />
          <div className="space-y-2">
            <div className="h-3 w-full animate-pulse rounded bg-surface" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-surface" />
          </div>
          <div className="flex items-center justify-between pt-2">
            <div className="h-4 w-20 animate-pulse rounded bg-surface" />
            <div className="h-6 w-16 animate-pulse rounded-full bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}
