import DashboardLayout from "@/components/DashboardLayout";
import TerminalPanel from "@/components/dashboard/TerminalPanel";
import { useLogsQuery } from "@/hooks/useLogsQuery";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { LogsTableSkeleton, PaginationSkeleton } from "@/components/skeletons";
import { RetryableErrorAlert } from "@/components/errors";
import { ResponsiveContainer } from "@/components/mobile";
import { EmptyLogs } from "@/components/empty-states";
import { LoadMoreButton, PaginationInfo, LoadMoreSkeleton } from "@/components/pagination";
import { toastHelpers } from "@/lib/toastHelpers";
import { useState, useEffect, useRef } from "react";

export default function Logs() {
  const { logs, isLoading, error, isRefetching, refetch } = useLogsQuery();
  const infiniteScroll = useInfiniteScroll({ initialBatchSize: 50, batchSize: 25 });
  const [errorDismissed, setErrorDismissed] = useState(false);
  const lastRefetchRef = useRef<number>(0);

  // Reset infinite scroll on new data
  useEffect(() => {
    infiniteScroll.reset();
  }, [logs, infiniteScroll]);

  // Show toast on successful refetch
  useEffect(() => {
    if (isRefetching && !lastRefetchRef.current) {
      lastRefetchRef.current = Date.now();
    }

    if (!isRefetching && lastRefetchRef.current && !error) {
      const timeSinceRefetch = Date.now() - lastRefetchRef.current;
      if (timeSinceRefetch > 500) {
        // Only show if refetch took > 500ms
        toastHelpers.dataRefreshed();
      }
      lastRefetchRef.current = 0;
    }
  }, [isRefetching, error]);

  // Show toast on error
  useEffect(() => {
    if (error && !errorDismissed) {
      toastHelpers.connectionError("Failed to load logs");
    }
  }, [error, errorDismissed]);

  // Get displayed logs
  const displayedLogs = infiniteScroll.getDisplayedItems(logs);
  const hasMore = infiniteScroll.hasMore(logs.length);
  const remainingCount = infiniteScroll.remainingCount(logs.length);

  return (
    <DashboardLayout>
      <ResponsiveContainer maxWidth="full">
        <div className="space-y-6">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Logs</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              All commands tracked by devpulse-track ({logs.length} total)
            </p>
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

          {/* Main Terminal Panel */}
          {isLoading ? (
            <LogsTableSkeleton count={5} />
          ) : (
            <TerminalPanel logs={displayedLogs} isLoading={isLoading} />
          )}

          {/* Pagination Info + Load More Button */}
          {isLoading ? (
            <LoadMoreSkeleton />
          ) : (
            !error && logs.length > 0 && (
              <div className="flex flex-col gap-4">
                {/* Info */}
                <PaginationInfo
                  displayedCount={displayedLogs.length}
                  totalCount={logs.length}
                  isRefetching={isRefetching}
                />

                {/* Load More Button */}
                {hasMore && (
                  <LoadMoreButton
                    onClick={() => infiniteScroll.loadMore()}
                    disabled={isLoading || isRefetching}
                    remainingCount={remainingCount}
                  />
                )}

                {/* End of list indicator */}
                {!hasMore && logs.length > 0 && (
                  <div className="text-center py-6">
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      You've reached the end of your logs
                    </p>
                  </div>
                )}
              </div>
            )
          )}

          {/* Empty State */}
          {!isLoading && logs.length === 0 && !error && (
            <EmptyLogs onRefresh={() => refetch()} />
          )}
        </div>
      </ResponsiveContainer>
    </DashboardLayout>
  );
}
