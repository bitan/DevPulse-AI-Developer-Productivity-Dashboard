/**
 * Hook for performance metrics monitoring
 * Tracks Core Web Vitals and reports on page transitions
 */

import { useEffect, useState, useCallback } from "react";
import { getPerformanceMonitor, type PerformanceMetrics, type PerformanceRating } from "@/lib/performanceMonitor";

export interface UsePerformanceMetricsOptions {
  /**
   * Enable monitoring
   */
  enabled?: boolean;

  /**
   * Report metrics on page unload
   */
  reportOnUnload?: boolean;

  /**
   * Report interval (ms) - 0 to disable periodic reporting
   */
  reportInterval?: number;

  /**
   * Callback when metrics update
   */
  onMetricsUpdate?: (metrics: PerformanceMetrics) => void;

  /**
   * Callback on page unload to report
   */
  onReport?: (metrics: PerformanceMetrics) => void;
}

export function usePerformanceMetrics(options: UsePerformanceMetricsOptions = {}) {
  const {
    enabled = true,
    reportOnUnload = true,
    reportInterval = 0,
    onMetricsUpdate,
    onReport,
  } = options;

  const [metrics, setMetrics] = useState<PerformanceMetrics>({});
  const [lcp, setLcp] = useState<PerformanceMetrics["lcp"]>();
  const [fid, setFid] = useState<PerformanceMetrics["fid"]>();
  const [cls, setCls] = useState<PerformanceMetrics["cls"]>();

  const monitor = getPerformanceMonitor();

  // Start monitoring on mount
  useEffect(() => {
    if (!enabled) return;

    // Start monitoring
    monitor.start();

    // Subscribe to metrics updates
    const unsubscribe = monitor.onMetricsUpdate((updatedMetrics) => {
      setMetrics(updatedMetrics);
      setLcp(updatedMetrics.lcp);
      setFid(updatedMetrics.fid);
      setCls(updatedMetrics.cls);
      onMetricsUpdate?.(updatedMetrics);
    });

    // Periodic reporting
    let reportTimer: NodeJS.Timeout | null = null;
    if (reportInterval > 0 && onReport) {
      reportTimer = setInterval(() => {
        onReport(monitor.getMetrics());
      }, reportInterval);
    }

    // Report on unload
    const handleUnload = () => {
      if (reportOnUnload && onReport) {
        onReport(monitor.getMetrics());
      }
    };

    if (reportOnUnload) {
      window.addEventListener("beforeunload", handleUnload);
    }

    return () => {
      unsubscribe();
      if (reportTimer) clearInterval(reportTimer);
      if (reportOnUnload) {
        window.removeEventListener("beforeunload", handleUnload);
      }
      monitor.stop();
    };
  }, [enabled, reportInterval, reportOnUnload, onMetricsUpdate, onReport, monitor]);

  /**
   * Get performance rating for metric
   */
  const getRating = useCallback(
    (metric: "lcp" | "fid" | "cls"): PerformanceRating => {
      return monitor.getRating(metric);
    },
    [monitor]
  );

  /**
   * Get overall performance score
   */
  const getScore = useCallback(() => {
    return monitor.getOverallScore();
  }, [monitor]);

  /**
   * Export metrics
   */
  const exportMetrics = useCallback(() => {
    return monitor.exportJSON();
  }, [monitor]);

  /**
   * Download metrics
   */
  const downloadMetrics = useCallback(() => {
    monitor.downloadMetrics();
  }, [monitor]);

  return {
    // Metrics
    metrics,
    lcp,
    fid,
    cls,

    // Functions
    getRating,
    getScore,
    exportMetrics,
    downloadMetrics,
  };
}

/**
 * Hook to report metrics to backend
 */
export function usePerformanceReporting() {
  usePerformanceMetrics({
    enabled: true,
    reportOnUnload: true,
    onReport: async (metrics) => {
      try {
        // Send to backend
        await fetch("/api/metrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(metrics),
          keepalive: true, // Important: send even if page unloads
        }).catch(() => {
          // Silent fail: don't block user experience
        });
      } catch (error) {
        // Silently ignore errors
      }
    },
  });
}
