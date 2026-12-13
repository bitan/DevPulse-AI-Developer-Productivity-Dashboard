/**
 * Performance monitoring - tracks Core Web Vitals and other metrics
 * Provides visibility into app performance for optimization
 */

export interface PerformanceMetrics {
  // Core Web Vitals
  lcp?: number; // Largest Contentful Paint (ms)
  fid?: number; // First Input Delay (ms)
  cls?: number; // Cumulative Layout Shift
  
  // Additional metrics
  fcp?: number; // First Contentful Paint (ms)
  ttfb?: number; // Time to First Byte (ms)
  tti?: number; // Time to Interactive (ms)
  
  // Navigation timing
  domContentLoaded?: number;
  loadComplete?: number;
  
  // Resource metrics
  resourceCount?: number;
  resourceSize?: number;
  
  // Memory (if available)
  memory?: {
    usedJSHeapSize?: number;
    totalJSHeapSize?: number;
    jsHeapSizeLimit?: number;
  };
  
  // Session info
  timestamp?: number;
  url?: string;
  userAgent?: string;
}

export interface PerformanceThresholds {
  lcpGood: number; // Default: 2500ms
  lcpNeedsImprovement: number; // Default: 4000ms
  fidGood: number; // Default: 100ms
  fidNeedsImprovement: number; // Default: 300ms
  clsGood: number; // Default: 0.1
  clsNeedsImprovement: number; // Default: 0.25
}

export type PerformanceRating = "good" | "needs-improvement" | "poor";

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {};
  private thresholds: PerformanceThresholds;
  private observers: Map<string, PerformanceObserver> = new Map();
  private callbacks: Array<(metrics: PerformanceMetrics) => void> = [];

  constructor(
    thresholds: Partial<PerformanceThresholds> = {}
  ) {
    this.thresholds = {
      lcpGood: 2500,
      lcpNeedsImprovement: 4000,
      fidGood: 100,
      fidNeedsImprovement: 300,
      clsGood: 0.1,
      clsNeedsImprovement: 0.25,
      ...thresholds,
    };
  }

  /**
   * Start monitoring performance
   */
  public start(): void {
    // Record navigation timing
    this.recordNavigationTiming();

    // Monitor Core Web Vitals
    this.monitorLCP();
    this.monitorFID();
    this.monitorCLS();

    // Monitor other metrics
    this.monitorFCP();
    this.monitorTTFB();

    // Record session info
    this.recordSessionInfo();

    // Record memory usage
    this.recordMemory();
  }

  /**
   * Stop monitoring
   */
  public stop(): void {
    this.observers.forEach((observer) => observer.disconnect());
    this.observers.clear();
  }

  /**
   * Subscribe to metrics updates
   */
  public onMetricsUpdate(callback: (metrics: PerformanceMetrics) => void): () => void {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  /**
   * Get current metrics
   */
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * Get performance rating (good/needs-improvement/poor)
   */
  public getRating(metric: "lcp" | "fid" | "cls"): PerformanceRating {
    const value = this.metrics[metric];
    if (value === undefined) return "poor";

    if (metric === "lcp") {
      if (value <= this.thresholds.lcpGood) return "good";
      if (value <= this.thresholds.lcpNeedsImprovement) return "needs-improvement";
      return "poor";
    }

    if (metric === "fid") {
      if (value <= this.thresholds.fidGood) return "good";
      if (value <= this.thresholds.fidNeedsImprovement) return "needs-improvement";
      return "poor";
    }

    if (metric === "cls") {
      if (value <= this.thresholds.clsGood) return "good";
      if (value <= this.thresholds.clsNeedsImprovement) return "needs-improvement";
      return "poor";
    }

    return "poor";
  }

  /**
   * Get overall performance score (0-100)
   */
  public getOverallScore(): number {
    const lcpRating = this.getRating("lcp");
    const fidRating = this.getRating("fid");
    const clsRating = this.getRating("cls");

    const ratings = [lcpRating, fidRating, clsRating];
    const goodCount = ratings.filter((r) => r === "good").length;
    const needsCount = ratings.filter((r) => r === "needs-improvement").length;

    // Score: 100 for all good, 70 for needs improvement, 40 for poor
    return (goodCount * 100 + needsCount * 70) / 3;
  }

  /**
   * Export metrics as JSON
   */
  public exportJSON(): string {
    return JSON.stringify(
      {
        metrics: this.metrics,
        ratings: {
          lcp: this.getRating("lcp"),
          fid: this.getRating("fid"),
          cls: this.getRating("cls"),
        },
        overallScore: this.getOverallScore(),
        timestamp: new Date().toISOString(),
      },
      null,
      2
    );
  }

  /**
   * Download metrics as JSON file
   */
  public downloadMetrics(filename: string = "performance-metrics.json"): void {
    const data = this.exportJSON();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ─── Core Web Vitals ───────────────────────────────────────────────────

  /**
   * Monitor Largest Contentful Paint (LCP)
   */
  private monitorLCP(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as any;
        this.metrics.lcp = Math.round(lastEntry.renderTime || lastEntry.loadTime);
        this.notifyCallbacks();
      });

      observer.observe({ entryTypes: ["largest-contentful-paint"] });
      this.observers.set("lcp", observer);
    } catch (error) {
      console.warn("LCP monitoring not supported");
    }
  }

  /**
   * Monitor First Input Delay (FID)
   */
  private monitorFID(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const firstEntry = entries[0] as any;
        this.metrics.fid = Math.round(firstEntry.processingDuration);
        this.notifyCallbacks();
      });

      observer.observe({ entryTypes: ["first-input"] });
      this.observers.set("fid", observer);
    } catch (error) {
      console.warn("FID monitoring not supported");
    }
  }

  /**
   * Monitor Cumulative Layout Shift (CLS)
   */
  private monitorCLS(): void {
    try {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
            this.metrics.cls = Math.round(clsValue * 1000) / 1000;
            this.notifyCallbacks();
          }
        });
      });

      observer.observe({ entryTypes: ["layout-shift"] });
      this.observers.set("cls", observer);
    } catch (error) {
      console.warn("CLS monitoring not supported");
    }
  }

  /**
   * Monitor First Contentful Paint (FCP)
   */
  private monitorFCP(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const fcpEntry = entries.find((e) => e.name === "first-contentful-paint") as any;
        if (fcpEntry) {
          this.metrics.fcp = Math.round(fcpEntry.startTime);
          this.notifyCallbacks();
        }
      });

      observer.observe({ entryTypes: ["paint"] });
      this.observers.set("fcp", observer);
    } catch (error) {
      console.warn("FCP monitoring not supported");
    }
  }

  /**
   * Monitor Time to First Byte (TTFB)
   */
  private monitorTTFB(): void {
    try {
      if (window.performance && window.performance.timing) {
        const timing = window.performance.timing;
        const ttfb = timing.responseStart - timing.navigationStart;
        this.metrics.ttfb = Math.max(0, ttfb);
      }
    } catch (error) {
      console.warn("TTFB monitoring not supported");
    }
  }

  /**
   * Record navigation timing
   */
  private recordNavigationTiming(): void {
    try {
      if (window.performance && window.performance.timing) {
        const timing = window.performance.timing;
        this.metrics.domContentLoaded = timing.domContentLoadedEventEnd - timing.navigationStart;
        this.metrics.loadComplete = timing.loadEventEnd - timing.navigationStart;
      }
    } catch (error) {
      console.warn("Navigation timing not supported");
    }
  }

  /**
   * Record session information
   */
  private recordSessionInfo(): void {
    this.metrics.timestamp = Date.now();
    this.metrics.url = window.location.href;
    this.metrics.userAgent = navigator.userAgent;
  }

  /**
   * Record memory usage
   */
  private recordMemory(): void {
    try {
      const memory = (performance as any).memory;
      if (memory) {
        this.metrics.memory = {
          usedJSHeapSize: memory.usedJSHeapSize,
          totalJSHeapSize: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit,
        };
      }
    } catch (error) {
      console.warn("Memory monitoring not supported");
    }
  }

  /**
   * Notify all callbacks of metrics update
   */
  private notifyCallbacks(): void {
    this.callbacks.forEach((callback) => callback(this.getMetrics()));
  }
}

// Singleton instance
let instance: PerformanceMonitor | null = null;

/**
 * Get performance monitor instance
 */
export function getPerformanceMonitor(
  thresholds?: Partial<PerformanceThresholds>
): PerformanceMonitor {
  if (!instance) {
    instance = new PerformanceMonitor(thresholds);
  }
  return instance;
}

/**
 * Reset performance monitor (for testing)
 */
export function resetPerformanceMonitor(): void {
  if (instance) {
    instance.stop();
    instance = null;
  }
}
