/**
 * Bundle analysis utilities
 * Analyzes and reports on bundle size and code splitting efficiency
 */

export interface BundleMetrics {
  /**
   * Total bundle size in bytes
   */
  totalSize: number;

  /**
   * Gzipped size in bytes
   */
  gzipSize: number;

  /**
   * Compression ratio
   */
  compressionRatio: number;

  /**
   * File count
   */
  fileCount: number;

  /**
   * Performance targets
   */
  targets: {
    initialLoad: number; // Target bundle size for initial load
    totalBudget: number; // Total budget including lazy chunks
  };

  /**
   * Performance status
   */
  status: "good" | "warning" | "critical";
}

/**
 * Performance budget (bytes)
 */
export const PERFORMANCE_BUDGET = {
  // Initial load (critical)
  initialLoad: 50 * 1024, // 50KB target (20KB gzip typical)

  // Route bundles (lazy loaded)
  routeBundle: 100 * 1024, // 100KB per route

  // Vendor bundle
  vendorBundle: 150 * 1024, // 150KB for dependencies

  // Total budget
  total: 500 * 1024, // 500KB total (all chunks combined)
};

/**
 * Analyze bundle metrics
 */
export function analyzeBundleMetrics(
  uncompressed: number,
  compressed: number
): BundleMetrics {
  const compressionRatio = ((1 - compressed / uncompressed) * 100).toFixed(1);

  // Determine status
  let status: "good" | "warning" | "critical" = "good";
  if (compressed > PERFORMANCE_BUDGET.initialLoad * 1.5) {
    status = "critical";
  } else if (compressed > PERFORMANCE_BUDGET.initialLoad) {
    status = "warning";
  }

  return {
    totalSize: uncompressed,
    gzipSize: compressed,
    compressionRatio: parseFloat(compressionRatio),
    fileCount: 0,
    targets: {
      initialLoad: PERFORMANCE_BUDGET.initialLoad,
      totalBudget: PERFORMANCE_BUDGET.total,
    },
    status,
  };
}

/**
 * Format bytes for display
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

/**
 * Generate bundle analysis report
 */
export interface BundleReport {
  timestamp: string;
  metrics: BundleMetrics;
  recommendations: string[];
  score: number; // 0-100
}

export function generateBundleReport(metrics: BundleMetrics): BundleReport {
  const recommendations: string[] = [];
  let score = 100;

  // Check initial load
  if (metrics.gzipSize > PERFORMANCE_BUDGET.initialLoad) {
    recommendations.push(
      `Initial bundle ${formatBytes(metrics.gzipSize)} exceeds target ${formatBytes(
        PERFORMANCE_BUDGET.initialLoad
      )}. Consider: 1) Code splitting unused routes, 2) Lazy loading chart libraries, 3) Tree-shaking unused code`
    );
    score -= 20;
  }

  // Check total size
  if (metrics.totalSize > PERFORMANCE_BUDGET.total) {
    recommendations.push(
      `Total bundle ${formatBytes(metrics.totalSize)} exceeds budget ${formatBytes(
        PERFORMANCE_BUDGET.total
      )}. Review dependencies for duplicates or unused code.`
    );
    score -= 15;
  }

  // Check compression
  if (metrics.compressionRatio < 60) {
    recommendations.push(
      `Low compression ratio (${metrics.compressionRatio}%). Ensure gzip is enabled on server.`
    );
    score -= 10;
  }

  // Positive feedback
  if (recommendations.length === 0) {
    recommendations.push("✅ Bundle size within targets. Good job!");
  }

  return {
    timestamp: new Date().toISOString(),
    metrics,
    recommendations,
    score: Math.max(0, score),
  };
}

/**
 * Create performance badge color
 */
export function getBundleStatusColor(status: "good" | "warning" | "critical"): string {
  switch (status) {
    case "good":
      return "#10b981"; // Green
    case "warning":
      return "#f59e0b"; // Yellow
    case "critical":
      return "#ef4444"; // Red
  }
}

/**
 * Size impact of different optimizations
 */
export const OPTIMIZATION_ESTIMATES = {
  "Route-based code splitting": {
    impact: 0.15, // 15% reduction
    effort: "easy",
    description: "Lazy load routes (Logs, Insights, Settings, etc.)",
  },
  "Remove unused UI components": {
    impact: 0.1, // 10% reduction
    effort: "medium",
    description: "Remove shadcn/ui components not in use",
  },
  "Lazy load charts library": {
    impact: 0.08, // 8% reduction
    effort: "easy",
    description: "Lazy load recharts on Dashboard only",
  },
  "Tree-shake dependencies": {
    impact: 0.05, // 5% reduction
    effort: "medium",
    description: "Ensure production build tree-shakes unused code",
  },
  "Split vendor bundle": {
    impact: 0.12, // 12% reduction
    effort: "hard",
    description: "Separate React Query, React Router into vendor chunk",
  },
};

/**
 * Calculate optimization potential
 */
export function calculateOptimizationPotential(
  currentSize: number,
  optimizations: string[]
): { potentialSize: number; savings: number; savingsPercent: string } {
  let totalImpact = 0;

  optimizations.forEach((opt) => {
    const estimate = OPTIMIZATION_ESTIMATES[opt as keyof typeof OPTIMIZATION_ESTIMATES];
    if (estimate) {
      totalImpact += estimate.impact;
    }
  });

  const potentialSize = currentSize * (1 - totalImpact);
  const savings = currentSize - potentialSize;

  return {
    potentialSize,
    savings,
    savingsPercent: (totalImpact * 100).toFixed(1),
  };
}

/**
 * Export analysis as JSON
 */
export function exportAnalysisAsJSON(report: BundleReport): string {
  return JSON.stringify(report, null, 2);
}

/**
 * Export analysis as CSV
 */
export function exportAnalysisAsCSV(report: BundleReport): string {
  const lines = [
    "Metric,Value",
    `Timestamp,${report.timestamp}`,
    `Total Size,${formatBytes(report.metrics.totalSize)}`,
    `Gzip Size,${formatBytes(report.metrics.gzipSize)}`,
    `Compression Ratio,${report.metrics.compressionRatio}%`,
    `Status,${report.metrics.status}`,
    `Score,${report.score}/100`,
    "",
    "Recommendations",
    ...report.recommendations.map((r) => `"${r}"`),
  ];

  return lines.join("\n");
}
