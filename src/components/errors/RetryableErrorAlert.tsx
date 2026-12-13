/**
 * Retryable Error Alert Component
 * Displays error with retry button for network failures
 * Automatically retries on connection restore
 */

import { AlertCircle, X, RotateCw } from "lucide-react";
import { useState } from "react";

interface RetryableErrorAlertProps {
  error: Error | string | null;
  onRetry: () => Promise<void> | void;
  onDismiss?: () => void;
  title?: string;
  details?: boolean;
  isRetrying?: boolean;
}

export function RetryableErrorAlert({
  error,
  onRetry,
  onDismiss,
  title = "Error",
  details = true,
  isRetrying = false,
}: RetryableErrorAlertProps) {
  if (!error) return null;

  const [isLoading, setIsLoading] = useState(false);
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  // Determine if error is network-related
  const isNetworkError =
    message.toLowerCase().includes("failed to fetch") ||
    message.toLowerCase().includes("timeout") ||
    message.toLowerCase().includes("connection") ||
    message.toLowerCase().includes("network");

  const handleRetry = async () => {
    setIsLoading(true);
    try {
      await onRetry();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 mb-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-destructive mb-1">{title}</h3>
            <p className="text-sm text-destructive/80 mb-3">{message}</p>

            {/* Suggested action */}
            {isNetworkError && (
              <p className="text-xs text-destructive/70 mb-3">
                💡 Suggestion: Check your internet connection and try again
              </p>
            )}

            {/* Action buttons */}
            <div className="flex gap-2 items-center">
              {isNetworkError && (
                <button
                  onClick={handleRetry}
                  disabled={isLoading || isRetrying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RotateCw className={`w-3 h-3 ${isLoading || isRetrying ? "animate-spin" : ""}`} />
                  {isLoading || isRetrying ? "Retrying..." : "Retry"}
                </button>
              )}

              {onDismiss && (
                <button
                  onClick={onDismiss}
                  className="text-xs text-destructive/70 hover:text-destructive transition-colors"
                >
                  Dismiss
                </button>
              )}
            </div>

            {/* Stack trace (expandable) */}
            {details && stack && (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs text-destructive/60 hover:text-destructive/80">
                  Technical details
                </summary>
                <code className="block mt-2 bg-muted/50 px-2 py-1 rounded text-xs text-muted-foreground overflow-auto max-h-40 whitespace-pre-wrap break-words">
                  {stack}
                </code>
              </details>
            )}
          </div>
        </div>

        {/* Close button */}
        {onDismiss && (
          <button
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="text-destructive/60 hover:text-destructive transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
