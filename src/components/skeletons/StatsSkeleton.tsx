/**
 * Skeleton loader for stats cards
 * Shows 4 stat cards with animated backgrounds
 */

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card-surface p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="h-3 w-24 rounded bg-muted" />
            <div className="w-8 h-8 rounded-lg bg-muted" />
          </div>
          
          {/* Value */}
          <div className="h-7 w-20 rounded-md bg-muted mb-1" />
          
          {/* Subtext */}
          <div className="h-2 w-32 rounded bg-muted/50" />
        </div>
      ))}
    </div>
  );
}
