/**
 * Hook for manual refresh functionality
 * Allows components to trigger data updates manually
 */

import { useCallback, useState } from "react";

interface UseRefreshReturn {
  isRefreshing: boolean;
  refresh: () => Promise<void>;
}

export function useRefresh(
  fetcher: () => Promise<void>,
  cooldown = 1000 // Minimum time between refreshes (ms)
): UseRefreshReturn {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(0);

  const refresh = useCallback(async () => {
    // Don't allow rapid-fire refreshes
    const now = Date.now();
    if (now - lastRefresh < cooldown) {
      return;
    }

    setIsRefreshing(true);
    setLastRefresh(now);

    try {
      await fetcher();
    } catch (error) {
      console.error("Refresh error:", error);
      throw error;
    } finally {
      setIsRefreshing(false);
    }
  }, [fetcher, lastRefresh, cooldown]);

  return { isRefreshing, refresh };
}
