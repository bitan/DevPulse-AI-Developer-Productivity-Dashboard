/**
 * Error Recovery Fallback Component
 * Shows when a component errors with recovery options
 * Better than blank page or generic error message
 */

import { AlertTriangle, RefreshCw, ChevronDown } from "lucide-react";
import { useState } from "react";

interface ErrorRecoveryFallbackProps {
  error: Error | string;
  onRetry?: () => void;
  onReset?: () => void;
  title?: string;
  description?: string;
  pageName?: string;
}

export function ErrorRecoveryFallback({
  error,
  onRetry,
  onReset,
  title = "Something went wrong",
  description = "An error occurred while loading this page. Try refreshing or going back.",
  pageName,
}: ErrorRecoveryFallbackProps) {
  const [showDetails, setShowDetails] = useState(false);
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : undefined;

  const isDevelopment = process.env.NODE_ENV === "development";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-foreground text-center mb-2">
          {title}
        </h1>

        {/* Page name if provided */}
        {pageName && (
          <p className="text-sm text-muted-foreground text-center mb-4">
            on {pageName} page
          </p>
        )}

        {/* Description */}
        <p className="text-sm text-muted-foreground text-center mb-6">
          {description}
        </p>

        {/* Error message (always shown) */}
        <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3 mb-6">
          <p className="text-xs text-destructive font-mono break-words">
            {errorMessage}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mb-6">
          {onRetry && (
            <button
              onClick={onRetry}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          )}

          {onReset && (
            <button
              onClick={onReset}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-input bg-background hover:bg-accent transition-colors font-medium text-sm"
            >
              Go Back
            </button>
          )}
        </div>

        {/* Help text */}
        <p className="text-xs text-muted-foreground text-center mb-6">
          If this keeps happening, try clearing your browser cache or contacting support.
        </p>

        {/* Stack trace (development only, collapsible) */}
        {isDevelopment && errorStack && (
          <details className="mt-6 border-t border-border pt-4">
            <summary
              className="cursor-pointer flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setShowDetails(!showDetails)}
            >
              <ChevronDown
                className={`w-3 h-3 transition-transform ${showDetails ? "rotate-180" : ""}`}
              />
              Technical Details
            </summary>
            {showDetails && (
              <code className="block mt-3 bg-muted/50 p-3 rounded text-xs text-muted-foreground overflow-auto max-h-40 whitespace-pre-wrap break-words font-mono">
                {errorStack}
              </code>
            )}
          </details>
        )}

        {/* Production-only support message */}
        {!isDevelopment && (
          <div className="mt-6 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
            <p className="text-xs text-blue-600 dark:text-blue-400">
              🆘 Having trouble? Please report this issue to support with the error code above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
