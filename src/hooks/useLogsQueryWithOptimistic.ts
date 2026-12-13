/**
 * Enhanced logs query hook with optimistic updates support
 * Provides instant feedback while syncing with server
 */

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLogsQuery } from "./useLogsQuery";
import { logsQueryKeys } from "@/lib/queryClient";
import { toastHelpers } from "@/lib/toastHelpers";
import type { LogsResponse } from "@/lib/schemas";
import {
  removeLogOptimistic,
  clearLogsOptimistic,
  updateLogOptimistic,
  updateStatsAfterLogRemoval,
} from "@/lib/optimisticUpdates";

export function useLogsQueryWithOptimistic() {
  const logsQuery = useLogsQuery();
  const queryClient = useQueryClient();

  /**
   * Optimistically remove a log entry
   */
  const removeLogOptimistically = useCallback(
    async (logId: string) => {
      const previousData = queryClient.getQueryData<LogsResponse>(
        logsQueryKeys.stats()
      );
      if (!previousData) return;

      try {
        // 1. Update optimistically
        let optimisticData = removeLogOptimistic(previousData, logId);
        optimisticData = updateStatsAfterLogRemoval(optimisticData);
        queryClient.setQueryData(logsQueryKeys.stats(), optimisticData);

        // 2. Sync with server in background
        // Note: Actual API call would go here (not implemented in demo)
        // await deleteLog(logId);

        toastHelpers.success("Log removed");
      } catch (error) {
        // Rollback
        queryClient.setQueryData(logsQueryKeys.stats(), previousData);
        toastHelpers.error(
          "Failed to remove log",
          error instanceof Error ? error.message : "Unknown error"
        );
      }
    },
    [queryClient]
  );

  /**
   * Optimistically clear all logs
   */
  const clearLogsOptimistically = useCallback(async () => {
    const previousData = queryClient.getQueryData<LogsResponse>(
      logsQueryKeys.stats()
    );
    if (!previousData) return;

    try {
      // 1. Update optimistically
      const optimisticData = clearLogsOptimistic(previousData);
      queryClient.setQueryData(logsQueryKeys.stats(), optimisticData);

      // 2. Sync with server in background
      // Note: Actual API call would go here
      // await clearAllLogs();

      toastHelpers.success("All logs cleared");
    } catch (error) {
      // Rollback
      queryClient.setQueryData(logsQueryKeys.stats(), previousData);
      toastHelpers.error(
        "Failed to clear logs",
        error instanceof Error ? error.message : "Unknown error"
      );
    }
  }, [queryClient]);

  /**
   * Optimistically update a log entry
   */
  const updateLogOptimistically = useCallback(
    async (logId: string, updates: Partial<any>) => {
      const previousData = queryClient.getQueryData<LogsResponse>(
        logsQueryKeys.stats()
      );
      if (!previousData) return;

      try {
        // 1. Update optimistically
        const optimisticData = updateLogOptimistic(previousData, logId, updates);
        queryClient.setQueryData(logsQueryKeys.stats(), optimisticData);

        // 2. Sync with server in background
        // Note: Actual API call would go here
        // await updateLog(logId, updates);

        toastHelpers.success("Log updated");
      } catch (error) {
        // Rollback
        queryClient.setQueryData(logsQueryKeys.stats(), previousData);
        toastHelpers.error(
          "Failed to update log",
          error instanceof Error ? error.message : "Unknown error"
        );
      }
    },
    [queryClient]
  );

  /**
   * Refetch with optimistic feedback
   */
  const refetchWithFeedback = useCallback(async () => {
    try {
      // Show instant feedback
      const refetchPromise = logsQuery.refetch();

      // Track operation
      const startTime = performance.now();
      await refetchPromise;
      const duration = performance.now() - startTime;

      // Show success toast if took > 500ms
      if (duration > 500) {
        toastHelpers.dataRefreshed();
      }
    } catch (error) {
      toastHelpers.error(
        "Failed to refresh",
        error instanceof Error ? error.message : "Unknown error"
      );
    }
  }, [logsQuery]);

  return {
    ...logsQuery,
    // Optimistic operations
    removeLogOptimistically,
    clearLogsOptimistically,
    updateLogOptimistically,
    refetchWithFeedback,
  };
}
