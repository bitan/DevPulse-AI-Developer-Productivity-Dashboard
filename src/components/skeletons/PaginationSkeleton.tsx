/**
 * Skeleton loader for pagination controls
 */

export function PaginationSkeleton() {
  return (
    <div className="flex flex-col gap-4 animate-pulse">
      {/* Info row */}
      <div className="text-xs">
        <div className="h-3 w-48 rounded bg-muted" />
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between">
        {/* Buttons */}
        <div className="flex gap-2">
          <div className="h-9 w-24 rounded-lg bg-muted" />
          <div className="h-9 w-24 rounded-lg bg-muted" />
        </div>

        {/* Page indicator */}
        <div className="h-3 w-20 rounded bg-muted" />

        {/* Page size selector */}
        <div className="h-9 w-32 rounded bg-muted" />
      </div>
    </div>
  );
}
