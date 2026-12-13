/**
 * Error Boundary Component
 * Catches React component errors and displays a fallback UI
 * Prevents entire app from crashing
 */

import React, { Component, ReactNode, ErrorInfo } from "react";

interface Props {
  children: ReactNode;
  fallback?: (error: Error) => ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
    
    // Log error for monitoring in production
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError && this.state.error) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback(this.state.error);
      }

      // Default fallback UI
      return (
        <div className="flex items-center justify-center min-h-screen bg-background px-4">
          <div className="max-w-md text-center">
            <div className="mb-4 inline-flex items-center justify-center w-12 h-12 rounded-full bg-destructive/10">
              <span className="text-2xl">⚠️</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Something went wrong
            </h1>
            <p className="text-muted-foreground mb-6">
              We encountered an unexpected error. Please try refreshing the page.
            </p>
            <details className="mb-6 text-left bg-muted p-3 rounded-lg text-xs">
              <summary className="cursor-pointer font-semibold text-foreground mb-2">
                Technical details
              </summary>
              <code className="block text-destructive/80 overflow-auto max-h-32 whitespace-pre-wrap break-words">
                {this.state.error.toString()}
              </code>
            </details>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
