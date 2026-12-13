/**
 * Utilities for optimistic updates pattern
 * Provides common transformations for data operations
 */

import type { LogsResponse } from "@/lib/schemas";

/**
 * Remove a log entry optimistically
 */
export function removeLogOptimistic(logsData: LogsResponse, logId: string): LogsResponse {
  return {
    ...logsData,
    logs: logsData.logs.filter((log) => log.id !== logId),
  };
}

/**
 * Add a log entry optimistically (prepend to list)
 */
export function addLogOptimistic(logsData: LogsResponse, newLog: any): LogsResponse {
  return {
    ...logsData,
    logs: [newLog, ...logsData.logs],
  };
}

/**
 * Clear all logs optimistically
 */
export function clearLogsOptimistic(logsData: LogsResponse): LogsResponse {
  return {
    ...logsData,
    logs: [],
  };
}

/**
 * Update log entry optimistically
 */
export function updateLogOptimistic(
  logsData: LogsResponse,
  logId: string,
  updates: Partial<any>
): LogsResponse {
  return {
    ...logsData,
    logs: logsData.logs.map((log) =>
      log.id === logId ? { ...log, ...updates } : log
    ),
  };
}

/**
 * Filter logs optimistically (tool type)
 */
export function filterLogsOptimistic(
  logsData: LogsResponse,
  toolType: string
): LogsResponse {
  return {
    ...logsData,
    logs: logsData.logs.filter((log) => log.toolType === toolType),
  };
}

/**
 * Update stats after removing a log
 */
export function updateStatsAfterLogRemoval(logsData: LogsResponse): LogsResponse {
  if (logsData.logs.length === 0) {
    return {
      ...logsData,
      stats: {
        totalCommands: 0,
        activeDays: 0,
        topTool: "—",
        uniqueHosts: 0,
      },
    };
  }

  // Recalculate stats
  const totalCommands = logsData.logs.length;
  const topTool =
    logsData.toolUsage.length > 0 ? logsData.toolUsage[0].tool : "—";

  return {
    ...logsData,
    stats: {
      ...logsData.stats,
      totalCommands,
      topTool,
    },
  };
}

/**
 * Debounce helper for optimistic refetch
 */
export function createOptimisticRefetchDebounce(
  callback: () => Promise<void>,
  delayMs: number = 2000
) {
  let timeoutId: NodeJS.Timeout | null = null;

  return {
    trigger: () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(async () => {
        await callback();
        timeoutId = null;
      }, delayMs);
    },
    cancel: () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = null;
    },
  };
}

/**
 * Optimistic update result tracker
 */
export interface OptimisticResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
  duration: number; // ms
}

/**
 * Track optimistic operation timing
 */
export function trackOptimisticOperation<T>(
  operation: () => Promise<T>
): Promise<OptimisticResult<T>> {
  const startTime = performance.now();

  return operation()
    .then((data) => ({
      success: true,
      data,
      duration: performance.now() - startTime,
    }))
    .catch((error) => ({
      success: false,
      error,
      duration: performance.now() - startTime,
    }));
}
