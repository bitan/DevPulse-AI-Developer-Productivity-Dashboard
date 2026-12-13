/**
 * React Query configuration
 * Sets up caching, stale times, retry logic, and persistence
 */

import { QueryClient } from "@tanstack/react-query";
import { errorLogger } from "./errorLogger";

/**
 * Create and configure QueryClient
 * This handles caching, refetching, and state management
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // ─── Stale Time ────────────────────────────────────────────────
        // How long data is considered "fresh" before background refetch
        staleTime: 30 * 1000, // 30 seconds (matches polling interval)

        // ─── Cache Time ────────────────────────────────────────────────
        // How long cached data persists in memory
        gcTime: 5 * 60 * 1000, // 5 minutes

        // ─── Retry Logic ────────────────────────────────────────────────
        // Automatically retry failed requests
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

        // ─── Stale on Window Focus ──────────────────────────────────────
        // Refetch when user returns to window
        refetchOnWindowFocus: true,

        // ─── Stale on Mount ─────────────────────────────────────────────
        // Refetch when component mounts if data is stale
        refetchOnMount: true,

        // ─── Stale on Reconnect ─────────────────────────────────────────
        // Refetch when network reconnects
        refetchOnReconnect: true,

        // ─── Enable Logging ─────────────────────────────────────────────
        enabled: true,
      },

      mutations: {
        // ─── Mutation Retry ────────────────────────────────────────────
        // Retry mutations on failure
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      },
    },
  });
}

/**
 * Global query client instance
 */
export const queryClient = createQueryClient();

// ─── Query Key Factory ──────────────────────────────────────────────────────

/**
 * Query keys for logs data
 * Organized by scope for cache invalidation
 */
export const logsQueryKeys = {
  all: ["logs"] as const,
  lists: () => [...logsQueryKeys.all, "list"] as const,
  list: (page: number, pageSize: number) =>
    [...logsQueryKeys.lists(), { page, pageSize }] as const,
  details: () => [...logsQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...logsQueryKeys.details(), id] as const,
  stats: () => [...logsQueryKeys.all, "stats"] as const,
  dailyActivity: () => [...logsQueryKeys.all, "dailyActivity"] as const,
  toolUsage: () => [...logsQueryKeys.all, "toolUsage"] as const,
};

/**
 * Query keys for auth data
 */
export const authQueryKeys = {
  all: ["auth"] as const,
  session: () => [...authQueryKeys.all, "session"] as const,
  user: () => [...authQueryKeys.all, "user"] as const,
};

/**
 * Query keys for dashboard data
 */
export const dashboardQueryKeys = {
  all: ["dashboard"] as const,
  overview: () => [...dashboardQueryKeys.all, "overview"] as const,
};

// ─── Error Handling ────────────────────────────────────────────────────────

/**
 * Global error handler for query failures
 */
export function setupQueryErrorHandler() {
  queryClient.setDefaultOptions({
    queries: {
      retry: (failureCount, error: any) => {
        // Don't retry on 401 (auth errors)
        if (error?.status === 401) {
          return false;
        }

        // Log error
        errorLogger.logError(error, {
          context: "query-failure",
          attempt: failureCount,
        });

        // Retry up to 3 times
        return failureCount < 3;
      },
    },
  });
}

// ─── Cache Invalidation Helpers ─────────────────────────────────────────────

/**
 * Invalidate all logs queries
 */
export async function invalidateLogsQueries() {
  await queryClient.invalidateQueries({
    queryKey: logsQueryKeys.all,
  });
}

/**
 * Invalidate specific log details
 */
export async function invalidateLogDetail(id: string) {
  await queryClient.invalidateQueries({
    queryKey: logsQueryKeys.detail(id),
  });
}

/**
 * Invalidate auth queries (on logout)
 */
export async function invalidateAuthQueries() {
  await queryClient.invalidateQueries({
    queryKey: authQueryKeys.all,
  });
}

/**
 * Invalidate dashboard data
 */
export async function invalidateDashboard() {
  await queryClient.invalidateQueries({
    queryKey: dashboardQueryKeys.all,
  });
  await invalidateLogsQueries();
}

// ─── Cache Prefetching ──────────────────────────────────────────────────────

/**
 * Prefetch logs data for page
 */
export async function prefetchLogsPage(page: number, pageSize: number) {
  await queryClient.prefetchInfiniteQuery({
    queryKey: logsQueryKeys.list(page, pageSize),
    initialPageParam: page,
  });
}

/**
 * Clear all caches
 */
export function clearAllCaches() {
  queryClient.clear();
}

/**
 * Remove specific query from cache
 */
export function removeQueryFromCache(queryKey: any[]) {
  queryClient.removeQueries({
    queryKey,
    exact: true,
  });
}
