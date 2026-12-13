/**
 * Infinite scroll hook for accumulative log loading
 * Replaces pagination with "Load More" pattern
 * Optimized for mobile with smooth UX
 */

import { useState, useCallback, useMemo } from "react";

interface UseInfiniteScrollProps {
  initialBatchSize?: number;
  batchSize?: number;
}

export function useInfiniteScroll({
  initialBatchSize = 50,
  batchSize = 50,
}: UseInfiniteScrollProps = {}) {
  const [displayCount, setDisplayCount] = useState(initialBatchSize);

  /**
   * Load more items (append to displayed list)
   */
  const loadMore = useCallback(() => {
    setDisplayCount((prev) => prev + batchSize);
  }, [batchSize]);

  /**
   * Reset to initial state (called on refetch or search)
   */
  const reset = useCallback(() => {
    setDisplayCount(initialBatchSize);
  }, [initialBatchSize]);

  /**
   * Check if there are more items to load
   */
  const hasMore = useCallback(
    (totalCount: number) => displayCount < totalCount,
    [displayCount]
  );

  /**
   * Get slice of items to display
   */
  const getDisplayedItems = useCallback(
    <T,>(items: T[]) => items.slice(0, displayCount),
    [displayCount]
  );

  return {
    displayCount,
    loadMore,
    reset,
    hasMore,
    getDisplayedItems,
    remainingCount: useCallback(
      (totalCount: number) => Math.max(0, totalCount - displayCount),
      [displayCount]
    ),
  };
}
