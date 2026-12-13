/**
 * Live Indicator Component
 * Shows data freshness status and allows manual refresh
 */

import { RefreshCw } from "lucide-react";

interface LiveIndicatorProps {
  isLive: boolean;
  isRefreshing: boolean;
  lastUpdated: Date | null;
  onRefresh?: () => void;
}

function formatTime(date: Date | null): string {
  if (!date) return "never";
  
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (seconds < 60) return `${seconds}s`;
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  return date.toLocaleDateString();
}

export function LiveIndicator({
  isLive,
  isRefreshing,
  lastUpdated,
  onRefresh,
}: LiveIndicatorProps) {
  return (
    <div className="inline-flex items-center gap-3 px-3 py-2 rounded-lg bg-muted border border-border">
      {/* Live Dot */}
      <div className="flex items-center gap-1.5">
        <span
          className={`w-2 h-2 rounded-full ${
            isLive
              ? "bg-primary animate-pulse"
              : "bg-muted-foreground"
          }`}
        />
        <span className="text-xs font-medium text-foreground">
          {isLive ? "Live" : "Cached"}
        </span>
      </div>

      {/* Separator */}
      <div className="w-px h-3 bg-border" />

      {/* Last Updated */}
      <span className="text-xs text-muted-foreground">
        {formatTime(lastUpdated)} ago
      </span>

      {/* Refresh Button */}
      {onRefresh && (
        <>
          <div className="w-px h-3 bg-border" />
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh data"
            className="p-1 rounded hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh now"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-muted-foreground ${
                isRefreshing ? "animate-spin" : "hover:text-foreground"
              }`}
            />
          </button>
        </>
      )}
    </div>
  );
}
