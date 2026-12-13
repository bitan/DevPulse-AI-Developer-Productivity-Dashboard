/**
 * Bundle analysis and performance report component
 * Shows bundle size metrics and optimization recommendations
 */

import { Download, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";
import {
  PERFORMANCE_BUDGET,
  formatBytes,
  generateBundleReport,
  exportAnalysisAsJSON,
  exportAnalysisAsCSV,
  type BundleMetrics,
} from "@/lib/bundleAnalysis";

interface BundleReportProps {
  /**
   * Bundle metrics to display
   */
  metrics: BundleMetrics;

  /**
   * Show detailed recommendations
   */
  showRecommendations?: boolean;

  /**
   * Callback to download report
   */
  onDownload?: (format: "json" | "csv") => void;
}

export function BundleReport({
  metrics,
  showRecommendations = true,
  onDownload,
}: BundleReportProps) {
  const report = generateBundleReport(metrics);

  const getStatusIcon = () => {
    switch (report.metrics.status) {
      case "good":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case "critical":
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusColor = () => {
    switch (report.metrics.status) {
      case "good":
        return "text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800";
      case "warning":
        return "text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800";
      case "critical":
        return "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800";
    }
  };

  const handleDownload = (format: "json" | "csv") => {
    const content =
      format === "json" ? exportAnalysisAsJSON(report) : exportAnalysisAsCSV(report);
    const filename = `bundle-report-${new Date().toISOString().slice(0, 10)}.${
      format === "json" ? "json" : "csv"
    }`;

    const blob = new Blob([content], {
      type: format === "json" ? "application/json" : "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    onDownload?.(format);
  };

  const isUnderBudget = metrics.gzipSize <= PERFORMANCE_BUDGET.initialLoad;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className={`p-4 rounded-lg ${getStatusColor()}`}>
        <div className="flex items-center gap-3 mb-2">
          {getStatusIcon()}
          <div>
            <h3 className="font-semibold text-sm">Bundle Status: {report.metrics.status}</h3>
            <p className="text-xs opacity-80">Score: {report.score}/100</p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Total Size */}
        <div className="p-3 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground">Total Size</p>
          <p className="text-lg font-bold">{formatBytes(metrics.totalSize)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Uncompressed</p>
        </div>

        {/* Gzip Size */}
        <div className={`p-3 rounded-lg ${isUnderBudget ? "bg-green-50 dark:bg-green-950" : "bg-yellow-50 dark:bg-yellow-950"}`}>
          <p className="text-xs text-muted-foreground">Gzip Size</p>
          <p className="text-lg font-bold">{formatBytes(metrics.gzipSize)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            {isUnderBudget ? "✅ Under" : "⚠️ Over"} budget
          </p>
        </div>

        {/* Compression Ratio */}
        <div className="p-3 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground">Compression</p>
          <p className="text-lg font-bold">{metrics.compressionRatio}%</p>
          <p className="text-[10px] text-muted-foreground mt-1">Size reduction</p>
        </div>

        {/* Budget Target */}
        <div className="p-3 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground">Target Budget</p>
          <p className="text-lg font-bold">{formatBytes(PERFORMANCE_BUDGET.initialLoad)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Initial load target</p>
        </div>
      </div>

      {/* Recommendations */}
      {showRecommendations && report.recommendations.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Recommendations</h4>
          {report.recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="p-3 bg-muted rounded-lg text-xs space-y-1 flex gap-3"
            >
              <TrendingDown className="w-4 h-4 flex-shrink-0 mt-0.5 text-primary" />
              <p className="text-muted-foreground">{rec}</p>
            </div>
          ))}
        </div>
      )}

      {/* Download Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => handleDownload("json")}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors"
        >
          <Download className="w-3 h-3" />
          Download JSON
        </button>
        <button
          onClick={() => handleDownload("csv")}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors"
        >
          <Download className="w-3 h-3" />
          Download CSV
        </button>
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-muted rounded-lg text-[10px] text-muted-foreground">
        <p>
          Generated: {new Date(report.timestamp).toLocaleString()}
        </p>
        <p className="mt-1">
          Run npm run analyze:bundle to generate detailed bundle analysis.
        </p>
      </div>
    </div>
  );
}
