/**
 * Skeleton loader for charts
 * Shows a placeholder with chart-like appearance
 */

export function ChartSkeleton({ height = "h-80" }: { height?: string } = {}) {
  return (
    <div className={`card-surface p-5 animate-pulse`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-4 w-32 rounded bg-muted mb-2" />
          <div className="h-3 w-48 rounded bg-muted/50" />
        </div>
        <div className="h-5 w-12 rounded bg-muted" />
      </div>
      
      {/* Chart area with bars */}
      <div className={`${height} bg-muted/30 rounded-lg p-4 flex items-end justify-around gap-2`}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 bg-muted rounded-t"
            style={{
              height: `${Math.random() * 100 + 20}%`,
              opacity: 0.5 + Math.random() * 0.3,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function ChartGridSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <ChartSkeleton height="h-80" />
      </div>
      <ChartSkeleton height="h-80" />
    </div>
  );
}
