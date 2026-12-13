/**
 * React Query hook for logs data
 * Handles caching, refetching, and state management
 */

import { useQuery } from "@tanstack/react-query";
import { fetchLogs, LogsResponse } from "@/lib/api";
import { logsQueryKeys } from "@/lib/queryClient";
import { errorLogger } from "@/lib/errorLogger";

export function useLogsQuery() {
  const query = useQuery<LogsResponse, Error>({
    queryKey: logsQueryKeys.stats(),
    queryFn: async () => {
      try {
        const response = await fetchLogs();
        return response;
      } catch (error) {
        errorLogger.logError(
          error instanceof Error ? error : new Error(String(error)),
          { context: "useLogsQuery" }
        );
        throw error;
      }
    },
    // Stale after 30 seconds (matches polling interval)
    staleTime: 30 * 1000,
    // Keep in cache for 5 minutes
    gcTime: 5 * 60 * 1000,
    // Retry up to 3 times with exponential backoff
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    // Refetch on window focus
    refetchOnWindowFocus: true,
    // Refetch on mount if stale
    refetchOnMount: true,
    // Refetch on reconnect
    refetchOnReconnect: true,
  });

  return {
    ...query,
    // Alias data for easier access
    logs: query.data?.logs ?? [],
    stats: query.data?.stats ?? {
      totalCommands: 0,
      activeDays: 0,
      topTool: "—",
      uniqueHosts: 0,
    },
    dailyActivity: query.data?.dailyActivity ?? [],
    toolUsage: query.data?.toolUsage ?? [],
    isLive: query.data?.isLive ?? false,
    apiError: query.data?.error ?? null,
  };
}
