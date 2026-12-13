import { useState, useEffect, useRef } from "react";
import { fetchLogs } from "@/lib/api";
import { errorLogger } from "@/lib/errorLogger";

export interface LogEntry {
  id: string;
  command: string;
  toolType: string;
  timestamp: string;
  hostname: string;
  cwd: string;
}

export interface LogsState {
  logs: LogEntry[];
  isLive: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  dailyActivity: { date: string; commands: number }[];
  toolUsage: { tool: string; count: number }[];
  stats: {
    totalCommands: number;
    activeDays: number;
    topTool: string;
    uniqueHosts: number;
  };
  lastUpdated: Date | null;
}

const POLL_INTERVAL = 30000; // 30 seconds

export function useLogs(): LogsState {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dailyActivity, setDailyActivity] = useState<{ date: string; commands: number }[]>([]);
  const [toolUsage, setToolUsage] = useState<{ tool: string; count: number }[]>([]);
  const [stats, setStats] = useState({
    totalCommands: 0,
    activeDays: 0,
    topTool: "—",
    uniqueHosts: 0,
  });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Track if first load to show loading spinner only on first load
  const isFirstLoadRef = useRef(true);

  useEffect(() => {
    let cancelled = false;
    const pollTimeoutRef = { current: null as NodeJS.Timeout | null };

    async function fetchData() {
      try {
        const response = await fetchLogs();

        if (cancelled) return;

        // Update state
        setLogs(response.logs);
        setDailyActivity(response.dailyActivity);
        setToolUsage(response.toolUsage);
        setStats(response.stats);
        setIsLive(response.isLive);
        setError(response.error);
        setLastUpdated(new Date());

        // Log successful refresh
        if (!isFirstLoadRef.current) {
          errorLogger.logInfo("Dashboard data refreshed", {
            commands: response.logs.length,
            timestamp: new Date().toISOString(),
          });
        }

        isFirstLoadRef.current = false;
      } catch (err) {
        if (cancelled) return;

        const errorMsg = err instanceof Error ? err.message : "Failed to load logs";
        setError(errorMsg);
        setIsLive(false);

        // Only clear logs on first load, keep old data on refresh error
        if (isFirstLoadRef.current) {
          setLogs([]);
        }

        errorLogger.logError(
          err instanceof Error ? err : new Error(errorMsg),
          { action: "fetchLogs", isFirstLoad: isFirstLoadRef.current }
        );

        isFirstLoadRef.current = false;
      } finally {
        if (!cancelled) {
          setIsRefreshing(false);
          if (isFirstLoadRef.current === false) {
            // Keep loading state only on first load
            setIsLoading(false);
          }
        }
      }
    }

    async function startPolling() {
      // Show refreshing state (not loading state) on subsequent polls
      if (!isFirstLoadRef.current) {
        setIsRefreshing(true);
      }

      await fetchData();

      // Schedule next poll
      if (!cancelled) {
        pollTimeoutRef.current = setTimeout(() => {
          startPolling();
        }, POLL_INTERVAL);
      }
    }

    // Start polling immediately
    startPolling();

    return () => {
      cancelled = true;
      if (pollTimeoutRef.current) {
        clearTimeout(pollTimeoutRef.current);
      }
    };
  }, []);

  return {
    logs,
    isLive,
    isLoading,
    isRefreshing,
    error,
    dailyActivity,
    toolUsage,
    stats,
    lastUpdated,
  };
}
