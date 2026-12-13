/**
 * Hook for optimistic updates pattern
 * Updates UI immediately, reconciles with server in background
 * Rolls back on error with user notification
 */

import { useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toastHelpers } from "@/lib/toastHelpers";

export interface OptimisticUpdateOptions<TData> {
  /**
   * Query key to update
   */
  queryKey: (string | number | object)[];

  /**
   * Function to transform data optimistically
   */
  onMutate: (previousData: TData) => TData;

  /**
   * Async operation to perform (should match server state)
   */
  mutationFn: () => Promise<void>;

  /**
   * On success, optionally show toast
   */
  onSuccess?: () => void;

  /**
   * On error, optionally show custom message
   */
  onError?: (error: Error) => string;

  /**
   * Disable automatic error toast (default: false)
   */
  disableErrorToast?: boolean;
}

export function useOptimisticUpdate<TData>() {
  const queryClient = useQueryClient();
  const operationInFlightRef = useRef(false);

  /**
   * Perform optimistic update
   */
  const optimisticUpdate = useCallback(
    async ({
      queryKey,
      onMutate,
      mutationFn,
      onSuccess,
      onError,
      disableErrorToast = false,
    }: OptimisticUpdateOptions<TData>) => {
      if (operationInFlightRef.current) {
        return; // Prevent duplicate operations
      }

      operationInFlightRef.current = true;

      try {
        // 1. Get previous data
        const previousData = queryClient.getQueryData<TData>(queryKey);

        // 2. Optimistically update cache
        const optimisticData = onMutate(previousData as TData);
        queryClient.setQueryData(queryKey, optimisticData);

        // 3. Perform async operation
        try {
          await mutationFn();
          // Success: data is already updated, optionally show toast
          onSuccess?.();
        } catch (error) {
          // Rollback on error
          queryClient.setQueryData(queryKey, previousData);

          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          const customMessage = onError?.(error as Error) || errorMessage;

          // Show error toast
          if (!disableErrorToast) {
            toastHelpers.error("Operation failed", customMessage);
          }

          throw error;
        }
      } finally {
        operationInFlightRef.current = false;
      }
    },
    [queryClient]
  );

  /**
   * Invalidate query to force refetch
   */
  const invalidateQuery = useCallback(
    async (queryKey: (string | number | object)[]) => {
      await queryClient.invalidateQueries({ queryKey });
    },
    [queryClient]
  );

  return {
    optimisticUpdate,
    invalidateQuery,
  };
}

/**
 * Hook for optimistic list mutations (add/remove items)
 */
export interface OptimisticListMutationOptions<TItem, TList> {
  queryKey: (string | number | object)[];
  dataSelector?: (data: TList) => TItem[];
  mutation: "add" | "remove" | "update";
  item?: TItem;
  predicate?: (item: TItem) => boolean; // For remove
  mutationFn: () => Promise<void>;
  onSuccess?: () => void;
  onError?: (error: Error) => string;
}

export function useOptimisticListMutation<TItem, TList = TItem[]>() {
  const queryClient = useQueryClient();
  const operationInFlightRef = useRef(false);

  /**
   * Perform optimistic list mutation
   */
  const mutate = useCallback(
    async ({
      queryKey,
      dataSelector,
      mutation,
      item,
      predicate,
      mutationFn,
      onSuccess,
      onError,
    }: OptimisticListMutationOptions<TItem, TList>) => {
      if (operationInFlightRef.current) {
        return;
      }

      operationInFlightRef.current = true;

      try {
        const previousData = queryClient.getQueryData<TList>(queryKey);
        if (!previousData) return;

        // Apply optimistic update
        let optimisticData: TList;

        if (mutation === "add" && item) {
          // Add item to list
          const list = dataSelector ? dataSelector(previousData) : (previousData as any);
          if (Array.isArray(previousData)) {
            optimisticData = [item, ...list] as TList;
          } else {
            optimisticData = {
              ...previousData,
              items: [item, ...list],
            } as TList;
          }
        } else if (mutation === "remove" && predicate) {
          // Remove items matching predicate
          const list = dataSelector ? dataSelector(previousData) : (previousData as any);
          const filtered = list.filter((i: TItem) => !predicate(i));
          if (Array.isArray(previousData)) {
            optimisticData = filtered as TList;
          } else {
            optimisticData = {
              ...previousData,
              items: filtered,
            } as TList;
          }
        } else if (mutation === "update" && item && predicate) {
          // Update items matching predicate
          const list = dataSelector ? dataSelector(previousData) : (previousData as any);
          const updated = list.map((i: TItem) =>
            predicate(i) ? item : i
          );
          if (Array.isArray(previousData)) {
            optimisticData = updated as TList;
          } else {
            optimisticData = {
              ...previousData,
              items: updated,
            } as TList;
          }
        } else {
          return;
        }

        // Set optimistic data
        queryClient.setQueryData(queryKey, optimisticData);

        // Perform mutation
        try {
          await mutationFn();
          onSuccess?.();
        } catch (error) {
          // Rollback
          queryClient.setQueryData(queryKey, previousData);
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          const customMessage = onError?.(error as Error) || errorMessage;
          toastHelpers.error("Operation failed", customMessage);
          throw error;
        }
      } finally {
        operationInFlightRef.current = false;
      }
    },
    [queryClient]
  );

  return { mutate };
}
