/**
 * Error logging and reporting
 * Currently logs to console; can be extended to send to Sentry, etc.
 */

export interface ErrorLog {
  timestamp: string;
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
  severity: "error" | "warning" | "info";
}

class ErrorLogger {
  private logs: ErrorLog[] = [];
  private maxLogs = 100; // Keep last 100 errors in memory

  /**
   * Log an error
   */
  logError(error: Error, context?: Record<string, unknown>) {
    const log: ErrorLog = {
      timestamp: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
      context,
      severity: "error",
    };

    this.addLog(log);
    console.error("[ERROR LOG]", log);
  }

  /**
   * Log a warning
   */
  logWarning(message: string, context?: Record<string, unknown>) {
    const log: ErrorLog = {
      timestamp: new Date().toISOString(),
      message,
      context,
      severity: "warning",
    };

    this.addLog(log);
    console.warn("[WARNING LOG]", log);
  }

  /**
   * Log info
   */
  logInfo(message: string, context?: Record<string, unknown>) {
    const log: ErrorLog = {
      timestamp: new Date().toISOString(),
      message,
      context,
      severity: "info",
    };

    this.addLog(log);
    console.info("[INFO LOG]", log);
  }

  /**
   * Add log to internal storage
   */
  private addLog(log: ErrorLog) {
    this.logs.push(log);
    
    // Keep only last N logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }

  /**
   * Get all logged errors (for debugging)
   */
  getLogs(): ErrorLog[] {
    return [...this.logs];
  }

  /**
   * Clear logs
   */
  clearLogs() {
    this.logs = [];
  }

  /**
   * Export logs as JSON (for support/debugging)
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * Report error to external service (Sentry, etc.)
   * TODO: Integrate with Sentry or similar
   */
  async reportError(_error: Error, _context?: Record<string, unknown>) {
    // Placeholder for external error reporting
    // In production, send to Sentry, LogRocket, etc.
  }
}

// Global instance
export const errorLogger = new ErrorLogger();
