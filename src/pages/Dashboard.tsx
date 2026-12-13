import DashboardLayout from "@/components/DashboardLayout";
import StatsCards from "@/components/dashboard/StatsCards";
import ProductivityChart from "@/components/dashboard/ProductivityChart";
import ToolsChart from "@/components/dashboard/ToolsChart";
import TerminalPanel from "@/components/dashboard/TerminalPanel";
import { RefreshCw } from "lucide-react";
import { useLogsQuery } from "@/hooks/useLogsQuery";
import { StatsSkeleton, ChartGridSkeleton } from "@/components/skeletons";
import { RetryableErrorAlert } from "@/components/errors";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/mobile";
import { EmptyLogs, EmptyStats } from "@/components/empty-states";
import { toastHelpers } from "@/lib/toastHelpers";
import { useState, useEffect, useRef } from "react";

export default function Dashboard() {
  const {
    logs,
    stats,
    dailyActivity,
    toolUsage,
    isLive,
    isLoading,
    isRefetching,
    isStale,
    error,
    refetch,
  } = useLogsQuery();

  const [errorDismissed, setErrorDismissed] = useState(false);
  const lastRefetchRef = useRef<number>(0);

  // Show toast on successful refetch
  useEffect(() => {
    if (isRefetching && !lastRefetchRef.current) {
      lastRefetchRef.current = Date.now();
    }

    if (!isRefetching && lastRefetchRef.current && !error) {
      const timeSinceRefetch = Date.now() - lastRefetchRef.current;
      if (timeSinceRefetch > 500) {
        // Only show if refetch took > 500ms (meaningful operation)
        toastHelpers.dataRefreshed();
      }
      lastRefetchRef.current = 0;
    }
  }, [isRefetching, error]);

  // Show toast on error
  useEffect(() => {
    if (error && !errorDismissed) {
      toastHelpers.connectionError("Failed to load dashboard data");
    }
  }, [error, errorDismissed]);

  return (
    <DashboardLayout>
      <ResponsiveContainer maxWidth="full">
        <div className="space-y-6">
          {/* Status Bar */}
          {!isLoading && (
            <div className="flex flex-col gap-3">
              {/* Live indicator + Status + Refresh status */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                {/* Live Badge */}
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${
                    isLive
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isLive ? "bg-primary animate-pulse" : "bg-muted-foreground"
                    }`}
                  />
                  {isLive ? "Live — React Query" : "Cached snapshot"}
                </span>

                {/* Stale Indicator */}
                {isStale && (
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    Data stale — refreshing in next 30s
                  </span>
                )}

                {/* Refetching Indicator */}
                {isRefetching && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Syncing...
                  </span>
                )}
              </div>

              {/* Error Alert */}
              {error && !errorDismissed && (
                <RetryableErrorAlert
                  error={error}
                  onRetry={async () => {
                    await refetch();
                  }}
                  onDismiss={() => setErrorDismissed(true)}
                  title="Connection Error"
                />
              )}
            </div>
          )}

          {/* Stats Cards */}
          {isLoading ? (
            <StatsSkeleton />
          ) : stats.totalCommands === 0 ? (
            <EmptyStats
              title="No statistics yet"
              description="Run your first command with devpulse-track to see statistics"
            />
          ) : (
            <StatsCards stats={stats} isLoading={isLoading} />
          )}

          {/* Charts Grid - Responsive (1 col mobile, 3 col desktop with 2:1 ratio) */}
          {isLoading ? (
            <ChartGridSkeleton />
          ) : logs.length === 0 ? (
            <EmptyLogs onRefresh={() => refetch()} />
          ) : (
            <ResponsiveGrid mobileColumns={1} tabletColumns={1} desktopColumns={3} gap="gap-6">
              <div className="lg:col-span-2">
                <ProductivityChart
                  dailyActivity={dailyActivity}
                  isLoading={isLoading}
                />
              </div>
              <ToolsChart
                toolUsage={toolUsage}
                isLoading={isLoading}
              />
            </ResponsiveGrid>
          )}

          {/* Terminal Panel */}
          <div>
            <TerminalPanel logs={logs} isLoading={isLoading} />
          </div>
        </div>
      </ResponsiveContainer>
    </DashboardLayout>
  );
}
