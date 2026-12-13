/**
 * Example component demonstrating optimistic updates pattern
 * Shows how to use optimistic mutations with rollback on error
 */

import { useState } from "react";
import { useOptimisticUpdate } from "@/hooks/useOptimisticUpdate";
import { logsQueryKeys } from "@/lib/queryClient";
import { RefreshCw, AlertCircle, CheckCircle } from "lucide-react";

export function OptimisticUpdateExample() {
  const { optimisticUpdate } = useOptimisticUpdate();
  const [operation, setOperation] = useState<
    "idle" | "pending" | "success" | "error"
  >("idle");

  /**
   * Example: Simulate refreshing data with optimistic feedback
   */
  const handleOptimisticRefresh = async () => {
    setOperation("pending");

    try {
      await optimisticUpdate({
        queryKey: [...logsQueryKeys.stats()],
        onMutate: (previousData) => {
          // Could modify data optimistically here
          return previousData;
        },
        mutationFn: async () => {
          // Simulate network delay
          await new Promise((resolve) => setTimeout(resolve, 500));
          // This is where you'd call: await refetchLogs()
        },
        onSuccess: () => {
          setOperation("success");
          setTimeout(() => setOperation("idle"), 3000);
        },
        onError: (error) => {
          setOperation("error");
          setTimeout(() => setOperation("idle"), 3000);
          return `Refresh failed: ${error.message}`;
        },
      });
    } catch (error) {
      console.error("Optimistic update failed:", error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-muted rounded-lg">
        <h3 className="text-sm font-semibold mb-2">Optimistic Update Demo</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Click refresh to see optimistic update in action. UI updates
          instantly, then syncs with server in background.
        </p>

        <button
          onClick={handleOptimisticRefresh}
          disabled={operation === "pending"}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground disabled:opacity-50"
        >
          <RefreshCw
            className={`w-4 h-4 ${operation === "pending" ? "animate-spin" : ""}`}
          />
          {operation === "pending" ? "Updating..." : "Refresh Data"}
        </button>

        {operation === "success" && (
          <div className="mt-3 flex items-center gap-2 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span className="text-xs">Data refreshed successfully</span>
          </div>
        )}

        {operation === "error" && (
          <div className="mt-3 flex items-center gap-2 text-red-600">
            <AlertCircle className="w-4 h-4" />
            <span className="text-xs">Failed to refresh data</span>
          </div>
        )}
      </div>

      <div className="p-4 bg-muted rounded-lg">
        <h4 className="text-xs font-semibold mb-2">Pattern Usage</h4>
        <pre className="text-[10px] bg-background p-2 rounded overflow-auto">
          {`// 1. Get current data
const data = queryClient.getQueryData(queryKey);

// 2. Update optimistically
const optimisticData = updateFn(data);
queryClient.setQueryData(queryKey, optimisticData);

// 3. Sync in background
try {
  await mutation();
  // Success: data is correct
} catch (error) {
  // Rollback on error
  queryClient.setQueryData(queryKey, data);
  showErrorToast(error);
}`}
        </pre>
      </div>
    </div>
  );
}
