/**
 * Performance badge component
 * Shows Core Web Vitals status (good/needs improvement/poor)
 */

import { useState } from "react";
import { usePerformanceMetrics } from "@/hooks/usePerformanceMetrics";
import { Zap, AlertCircle, TrendingUp } from "lucide-react";
import type { PerformanceRating } from "@/lib/performanceMonitor";

interface PerformanceBadgeProps {
  /**
   * Show detailed tooltip (default: true)
   */
  showDetails?: boolean;

  /**
   * Minimal display mode (default: false)
   */
  minimal?: boolean;

  /**
   * Size variant (default: "sm")
   */
  size?: "sm" | "md";
}

export function PerformanceBadge({
  showDetails = true,
  minimal = false,
  size = "sm",
}: PerformanceBadgeProps) {
  const { lcp, fid, cls, getScore, getRating } = usePerformanceMetrics();
  const [showTooltip, setShowTooltip] = useState(false);

  // Determine overall status
  const lcpRating = getRating("lcp");
  const fidRating = getRating("fid");
  const clsRating = getRating("cls");

  const allMetricsGood = lcpRating === "good" && fidRating === "good" && clsRating === "good";
  const anyMetricPoor = lcpRating === "poor" || fidRating === "poor" || clsRating === "poor";
  const score = getScore();

  // Determine badge colors
  let bgColor = "bg-muted text-muted-foreground";
  let borderColor = "border-muted-foreground/20";
  let icon = <TrendingUp className="w-4 h-4" />;

  if (anyMetricPoor) {
    bgColor = "bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800";
    borderColor = "border-red-200 dark:border-red-800";
    icon = <AlertCircle className="w-4 h-4" />;
  } else if (allMetricsGood) {
    bgColor = "bg-green-500/10 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800";
    borderColor = "border-green-200 dark:border-green-800";
    icon = <Zap className="w-4 h-4" />;
  } else {
    bgColor = "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800";
    borderColor = "border-yellow-200 dark:border-yellow-800";
    icon = <AlertCircle className="w-4 h-4" />;
  }

  const sizeClass = size === "sm" ? "text-xs px-2 py-1" : "text-sm px-3 py-1.5";

  if (minimal) {
    return (
      <div
        className={`inline-flex items-center gap-1 rounded-full ${bgColor} ${sizeClass} cursor-help`}
        onClick={() => setShowTooltip(!showTooltip)}
        title={`Performance: ${Math.round(score)}/100`}
      >
        {icon}
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        className={`inline-flex items-center gap-2 rounded-lg ${bgColor} ${sizeClass} cursor-help transition-colors hover:opacity-80`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
      >
        {icon}
        <span className="font-semibold text-sm">{Math.round(score)}</span>
        <span className="text-[10px]">perf</span>
      </div>

      {showTooltip && showDetails && (
        <div
          className={`absolute top-full mt-2 left-0 bg-popover border ${borderColor} rounded-lg p-3 w-56 text-sm z-50 shadow-lg`}
        >
          <div className="font-semibold mb-2 text-foreground">Core Web Vitals</div>

          {/* LCP */}
          <div className="flex justify-between items-center mb-2 text-xs">
            <span className="text-muted-foreground">LCP</span>
            <div className="flex items-center gap-1">
              <span className="font-mono font-semibold">{lcp ? `${lcp}ms` : "—"}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${getRatingBgColor(lcpRating)}`}>
                {lcpRating}
              </span>
            </div>
          </div>

          {/* FID */}
          <div className="flex justify-between items-center mb-2 text-xs">
            <span className="text-muted-foreground">FID</span>
            <div className="flex items-center gap-1">
              <span className="font-mono font-semibold">{fid ? `${fid}ms` : "—"}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${getRatingBgColor(fidRating)}`}>
                {fidRating}
              </span>
            </div>
          </div>

          {/* CLS */}
          <div className="flex justify-between items-center text-xs">
            <span className="text-muted-foreground">CLS</span>
            <div className="flex items-center gap-1">
              <span className="font-mono font-semibold">{cls ? cls.toFixed(3) : "—"}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${getRatingBgColor(clsRating)}`}>
                {clsRating}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getRatingBgColor(rating: PerformanceRating): string {
  switch (rating) {
    case "good":
      return "bg-green-500/10 text-green-700 dark:text-green-400";
    case "needs-improvement":
      return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400";
    case "poor":
      return "bg-red-500/10 text-red-700 dark:text-red-400";
    default:
      return "bg-muted text-muted-foreground";
  }
}
