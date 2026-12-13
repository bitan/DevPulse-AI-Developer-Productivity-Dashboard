/**
 * Hook for handling async errors in components
 * Provides a way to catch errors from async operations (API calls, etc.)
 * and show them to users
 */

import { useState, useCallback } from "react";
import { errorLogger } from "@/lib/errorLogger";

interface UseErrorHandlerReturn {
  error: Error | null;
  setError: (error: Error | null) => void;
  handleError: (error: unknown, context?: Record<string, unknown>) => void;
  clearError: () => void;
}

export function useErrorHandler(): UseErrorHandlerReturn {
  const [error, setError] = useState<Error | null>(null);

  const handleError = useCallback(
    (error: unknown, context?: Record<string, unknown>) => {
      if (error instanceof Error) {
        setError(error);
        errorLogger.logError(error, context);
      } else {
        const err = new Error(String(error));
        setError(err);
        errorLogger.logError(err, context);
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { error, setError, handleError, clearError };
}
