/**
 * Validation Error Alert Component
 * Shows helpful errors from Zod validation failures
 * Displays which field failed and why
 */

import { AlertCircle, X } from "lucide-react";
import { ZodError } from "zod";

interface ValidationErrorAlertProps {
  error: ZodError | null;
  onDismiss?: () => void;
  title?: string;
}

export function ValidationErrorAlert({
  error,
  onDismiss,
  title = "Validation Error",
}: ValidationErrorAlertProps) {
  if (!error || !(error instanceof ZodError)) return null;

  const issues = error.issues || [];

  return (
    <div className="rounded-lg border border-orange-500/50 bg-orange-500/5 p-4 mb-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-orange-600 dark:text-orange-400 mb-2">
              {title}
            </h3>

            {/* List of issues */}
            {issues.length > 0 && (
              <ul className="space-y-2">
                {issues.map((issue, idx) => (
                  <li key={idx} className="text-sm text-orange-600/80 dark:text-orange-400/80">
                    <span className="font-mono text-xs text-orange-600 dark:text-orange-400">
                      {issue.path.length > 0 ? issue.path.join(".") : "root"}:
                    </span>
                    {" "}
                    {issue.message}
                  </li>
                ))}
              </ul>
            )}

            {/* Generic error if no issues */}
            {issues.length === 0 && (
              <p className="text-sm text-orange-600/80 dark:text-orange-400/80">
                The data provided does not match the expected format.
              </p>
            )}

            {/* Help text */}
            <p className="text-xs text-orange-600/60 dark:text-orange-400/60 mt-3">
              💡 Please check the fields above and try again.
            </p>
          </div>
        </div>

        {/* Close button */}
        {onDismiss && (
          <button
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="text-orange-600/60 dark:text-orange-400/60 hover:text-orange-600 dark:hover:text-orange-400 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
