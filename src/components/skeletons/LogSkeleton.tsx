/**
 * Skeleton loader for a single log entry
 * Shows the shape of a log row while loading
 */

export function LogSkeleton() {
  return (
    <div className="flex gap-4 animate-pulse">
      {/* Timestamp column */}
      <div className="h-4 w-32 rounded bg-muted" />
      
      {/* Command column (larger) */}
      <div className="h-4 flex-1 rounded bg-muted" />
      
      {/* Tool badge column */}
      <div className="h-4 w-16 rounded-full bg-muted" />
      
      {/* Hostname column */}
      <div className="h-4 w-20 rounded bg-muted" />
    </div>
  );
}

export function LogsTableSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {/* Headers */}
      <div className="flex gap-4 pb-2 border-b border-border">
        <div className="h-4 w-16 rounded bg-muted/50" />
        <div className="h-4 flex-1 rounded bg-muted/50" />
        <div className="h-4 w-12 rounded bg-muted/50" />
        <div className="h-4 w-16 rounded bg-muted/50" />
      </div>
      
      {/* Rows */}
      {Array.from({ length: count }).map((_, i) => (
        <LogSkeleton key={i} />
      ))}
    </div>
  );
}
