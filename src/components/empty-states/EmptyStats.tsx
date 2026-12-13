/**
 * Empty state for stats
 * Shows when no statistics are available
 */

import { BarChart3 } from "lucide-react";

interface EmptyStatsProps {
  title?: string;
  description?: string;
}

export function EmptyStats({
  title = "No data yet",
  description = "Statistics will appear once you start tracking commands",
}: EmptyStatsProps) {
  return (
    <div className="flex flex-col items-center justify-center py-8 md:py-12 px-4">
      {/* Icon */}
      <div className="mb-4">
        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-muted flex items-center justify-center">
          <BarChart3 className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground" />
        </div>
      </div>

      {/* Content */}
      <h3 className="text-base md:text-lg font-semibold text-foreground mb-1">
        {title}
      </h3>
      <p className="text-xs md:text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
