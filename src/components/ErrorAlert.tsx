/**
 * Error Alert Component
 * Displays an error message in a dismissible alert format
 * Use for showing errors within pages (not full-page errors)
 */

import { AlertCircle, X } from "lucide-react";

interface ErrorAlertProps {
  error: Error | string | null;
  onDismiss?: () => void;
  title?: string;
  details?: boolean;
}

export function ErrorAlert({
  error,
  onDismiss,
  title = "Error",
  details = true,
}: ErrorAlertProps) {
  if (!error) return null;

  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  return (
    <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 mb-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-destructive mb-1">{title}</h3>
            <p className="text-sm text-destructive/80">{message}</p>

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
            className="text-destructive/60 hover:text-destructive transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
