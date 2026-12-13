/**
 * Virtualized Terminal Panel - handles 1000+ logs efficiently
 * Uses windowed scrolling to only render visible rows
 */

import { useState, useMemo } from "react";
import { Download } from "lucide-react";
import type { LogEntry } from "@/lib/schemas";
import { VirtualizedLogList } from "@/components/virtualized";

interface VirtualizedTerminalPanelProps {
  logs: LogEntry[];
  isLoading: boolean;
  containerHeight?: number;
}

export default function VirtualizedTerminalPanel({
  logs,
  isLoading,
  containerHeight = 500,
}: VirtualizedTerminalPanelProps) {
  const [filter, setFilter] = useState<string>("all");

  const toolTypes = useMemo(
    () => ["all", ...Array.from(new Set(logs.map((l) => l.toolType))).sort()],
    [logs]
  );

  const sorted = useMemo(() => {
    const filtered = filter === "all" ? logs : logs.filter((l) => l.toolType === filter);
    return [...filtered].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [logs, filter]);

  function handleExport() {
    const csv = [
      ["timestamp", "command", "toolType", "hostname", "cwd"].join(","),
      ...sorted.map((l) =>
        [l.timestamp, `"${l.command.replace(/"/g, '""')}"`, l.toolType, l.hostname, `"${l.cwd}"`].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devpulse-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="card-surface p-5 flex flex-col h-full">
      <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Recent Commands</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isLoading ? "Loading…" : `${sorted.length} entries`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="text-xs bg-muted border border-border rounded-md px-2 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
          >
            {toolTypes.map((t) => (
              <option key={t} value={t} className="capitalize">
                {t === "all" ? "All tools" : t}
              </option>
            ))}
          </select>

          <button
            onClick={handleExport}
            disabled={isLoading || sorted.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2 mt-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="h-4 w-32 rounded bg-muted animate-pulse" />
              <div className="h-4 flex-1 rounded bg-muted animate-pulse" />
              <div className="h-4 w-16 rounded bg-muted animate-pulse" />
              <div className="h-4 w-20 rounded bg-muted animate-pulse" />
            </div>
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">
          No commands recorded yet.
        </div>
      ) : (
        <div className="flex-1 overflow-hidden">
          <VirtualizedLogList
            logs={sorted}
            containerHeight={containerHeight}
            isLoading={isLoading}
          />
        </div>
      )}

      {sorted.length > 0 && (
        <p className="text-[10px] text-muted-foreground text-center mt-3">
          Showing up to {sorted.length} entries · use Export CSV to get all
        </p>
      )}
    </div>
  );
}
