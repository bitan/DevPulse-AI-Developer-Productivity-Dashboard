/**
 * Page-level error fallback UI
 * Shown when a page component throws an error
 * Allows user to go back without losing the entire app
 */

import { AlertTriangle, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PageErrorFallbackProps {
  error: Error;
  pageName?: string;
}

export function PageErrorFallback({ error, pageName }: PageErrorFallbackProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-foreground text-center mb-2">
          Page Error
        </h1>

        {/* Description */}
        <p className="text-muted-foreground text-center mb-6">
          {pageName 
            ? `The ${pageName} page encountered an error.`
            : "This page encountered an error."}
          {" "}Try going back or returning to the dashboard.
        </p>

        {/* Error Details (Expandable) */}
        <details className="mb-8 bg-muted/50 border border-border rounded-lg p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-foreground mb-3 select-none">
            Error Details
          </summary>
          <div className="space-y-2">
            <div>
              <p className="text-xs text-muted-foreground">Message:</p>
              <code className="block bg-muted px-2 py-1 rounded text-xs text-destructive/80 overflow-auto max-h-20 whitespace-pre-wrap break-words">
                {error.message}
              </code>
            </div>
            {error.stack && (
              <div>
                <p className="text-xs text-muted-foreground mt-2">Stack:</p>
                <code className="block bg-muted px-2 py-1 rounded text-xs text-muted-foreground overflow-auto max-h-32 whitespace-pre-wrap break-words font-mono">
                  {error.stack}
                </code>
              </div>
            )}
          </div>
        </details>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-muted border border-border text-foreground font-medium hover:bg-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            Dashboard
          </button>
        </div>

        {/* Help text */}
        <p className="text-xs text-muted-foreground text-center mt-6">
          If this keeps happening, please refresh the page or contact support.
        </p>
      </div>
    </div>
  );
}
