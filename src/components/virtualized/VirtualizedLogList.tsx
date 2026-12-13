/**
 * Virtualized log list component
 * Renders only visible rows + buffer for 60fps scrolling
 * Handles 1000+ logs efficiently
 */

import { useVirtualScroll } from "@/hooks/useVirtualScroll";
import { VirtualScrollSpacer } from "./VirtualScrollSpacer";
import type { LogEntry } from "@/lib/schemas";
import { useMemo } from "react";

interface VirtualizedLogListProps {
  logs: LogEntry[];
  containerHeight: number;
  itemHeight?: number;
  onRowClick?: (log: LogEntry) => void;
  isLoading?: boolean;
}

const DEFAULT_ITEM_HEIGHT = 72;

function formatTime(iso: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function VirtualizedLogList({
  logs,
  containerHeight,
  itemHeight = DEFAULT_ITEM_HEIGHT,
  onRowClick,
  isLoading = false,
}: VirtualizedLogListProps) {
  const virtualScroll = useVirtualScroll({
    items: logs,
    itemHeight,
    containerHeight,
    overscan: 5,
  });

  const renderedItems = useMemo(() => {
    return virtualScroll.visibleItems.map((log, idx) => ({
      ...log,
      virtualIndex: virtualScroll.visibleStartIndex + idx,
    }));
  }, [virtualScroll.visibleItems, virtualScroll.visibleStartIndex]);

  return (
    <div
      className="virtual-scroll-container overflow-y-auto focus:outline-none"
      style={{
        height: `${containerHeight}px`,
        width: "100%",
      }}
      onScroll={virtualScroll.onScroll}
      role="region"
      aria-label={`Virtual log list showing ${virtualScroll.visibleItems.length} of ${logs.length} logs`}
    >
      <VirtualScrollSpacer height={virtualScroll.topSpacerHeight} />

      <div className="space-y-0">
        {renderedItems.length > 0 ? (
          renderedItems.map((log, idx) => (
            <VirtualizedLogRow
              key={`${log.virtualIndex}-${log.id || idx}`}
              log={log}
              onClick={() => onRowClick?.(log)}
              isLoading={isLoading}
            />
          ))
        ) : (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            No logs to display
          </div>
        )}
      </div>

      <VirtualScrollSpacer height={virtualScroll.bottomSpacerHeight} />
    </div>
  );
}

interface VirtualizedLogRowProps {
  log: LogEntry;
  onClick?: () => void;
  isLoading?: boolean;
}

export function VirtualizedLogRow({ log, onClick, isLoading = false }: VirtualizedLogRowProps) {
  const TOOL_COLORS: Record<string, string> = {
    git: "bg-primary/10 text-primary",
    npm: "bg-orange-500/10 text-orange-500",
    docker: "bg-blue-500/10 text-blue-500",
    python: "bg-yellow-500/10 text-yellow-600",
    other: "bg-muted text-muted-foreground",
  };

  return (
    <div
      onClick={onClick}
      className={`
        h-[72px] px-4 py-3 border-b border-border flex items-center gap-3
        hover:bg-muted/50 transition-colors cursor-pointer
        ${isLoading ? "opacity-50 pointer-events-none" : ""}
      `}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      aria-label={`${log.command || "unknown command"} at ${formatTime(log.timestamp)}`}
    >
      <div className="text-xs text-muted-foreground whitespace-nowrap min-w-fit pr-2">
        {formatTime(log.timestamp)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-mono truncate text-foreground">
          {log.command || "unknown"}
        </div>
        <div className="text-xs text-muted-foreground truncate">
          {log.cwd || "/"} • {log.hostname || "unknown"}
        </div>
      </div>

      <span
        className={`
          px-2 py-1 rounded-full text-[10px] font-medium capitalize flex-shrink-0
          ${TOOL_COLORS[log.toolType] ?? TOOL_COLORS.other}
        `}
      >
        {log.toolType}
      </span>
    </div>
  );
}
