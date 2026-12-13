/**
 * Hook for polling an async function at regular intervals
 * Useful for fetching fresh data periodically
 */

import { useEffect, useRef, useCallback } from "react";

interface UsePollingOptions {
  interval?: number; // milliseconds (default: 30000 = 30 seconds)
  enabled?: boolean; // whether polling is active (default: true)
  onError?: (error: Error) => void;
  retryOnError?: boolean; // retry on error (default: true)
}

export function usePolling<T>(
  fetcher: () => Promise<T>,
  options: UsePollingOptions = {}
): void {
  const {
    interval = 30000,
    enabled = true,
    onError,
    retryOnError = true,
  } = options;

  const timeoutRef = useRef<NodeJS.Timeout>();
  const isMountedRef = useRef(true);

  const poll = useCallback(async () => {
    try {
      if (!isMountedRef.current) return;
      await fetcher();
    } catch (error) {
      if (!isMountedRef.current) return;
      
      const err = error instanceof Error ? error : new Error(String(error));
      onError?.(err);

      // Don't stop polling on error, just log it
      if (!retryOnError) {
        console.error("Polling error:", err);
      }
    }

    // Schedule next poll
    if (enabled && isMountedRef.current) {
      timeoutRef.current = setTimeout(poll, interval);
    }
  }, [fetcher, interval, enabled, onError, retryOnError]);

  useEffect(() => {
    isMountedRef.current = true;

    if (enabled) {
      // Poll immediately first time
      poll();
    }

    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [poll, enabled]);
}
