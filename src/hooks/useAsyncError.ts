/**
 * Hook for handling errors from async operations
 * Useful for catching API call failures and other async errors
 * and displaying them in the component
 */

import { useEffect, useState, useCallback } from "react";
import { errorLogger } from "@/lib/errorLogger";

interface UseAsyncErrorReturn {
  error: Error | null;
  clearError: () => void;
  captureError: <T,>(
    promise: Promise<T>,
    context?: Record<string, unknown>
  ) => Promise<T | null>;
}

export function useAsyncError(): UseAsyncErrorReturn {
  const [error, setError] = useState<Error | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const captureError = useCallback(
    async <T,>(
      promise: Promise<T>,
      context?: Record<string, unknown>
    ): Promise<T | null> => {
      try {
        clearError();
        return await promise;
      } catch (err) {
        if (err instanceof Error) {
          setError(err);
          errorLogger.logError(err, context);
        } else {
          const error = new Error(String(err));
          setError(error);
          errorLogger.logError(error, context);
        }
        return null;
      }
    },
    [clearError]
  );

  return { error, clearError, captureError };
}

/**
 * Hook for safely wrapping async functions
 * Returns a wrapped function that handles errors automatically
 */
export function useAsyncErrorHandler() {
  const [error, setError] = useState<Error | null>(null);

  const wrap = useCallback(
    <T extends any[], R,>(
      fn: (...args: T) => Promise<R>,
      context?: Record<string, unknown>
    ) => {
      return async (...args: T): Promise<R | null> => {
        try {
          setError(null);
          return await fn(...args);
        } catch (err) {
          if (err instanceof Error) {
            setError(err);
            errorLogger.logError(err, context);
          } else {
            const error = new Error(String(err));
            setError(error);
            errorLogger.logError(error, context);
          }
          return null;
        }
      };
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { error, wrap, clearError };
}
