/**
 * Hook for real-time data synchronization
 * Subscribes to WebSocket events and updates React Query cache
 */

import { useEffect, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getWebSocketClient, RealtimeEventType } from "@/lib/websocket";
import type { LogEntry, LogsResponse } from "@/lib/schemas";
import { logsQueryKeys } from "@/lib/queryClient";
import { toastHelpers } from "@/lib/toastHelpers";
import { addLogOptimistic, removeLogOptimistic, updateLogOptimistic } from "@/lib/optimisticUpdates";

export interface UseRealtimeSyncOptions {
  /**
   * Enable real-time sync
   */
  enabled?: boolean;

  /**
   * Automatically try to connect
   */
  autoConnect?: boolean;

  /**
   * Show connection status notifications
   */
  showNotifications?: boolean;

  /**
   * Event types to listen for
   */
  events?: RealtimeEventType[];

  /**
   * Custom handlers for events
   */
  handlers?: Partial<Record<RealtimeEventType, (data: any) => void>>;

  /**
   * WebSocket URL (optional, auto-detected by default)
   */
  wsUrl?: string;

  /**
   * Debug mode
   */
  debug?: boolean;
}

export function useRealtimeSync(options: UseRealtimeSyncOptions = {}) {
  const {
    enabled = true,
    autoConnect = true,
    showNotifications = false,
    events = ["logs:new", "logs:update", "logs:delete", "stats:updated"],
    handlers = {},
    wsUrl,
    debug = false,
  } = options;

  const queryClient = useQueryClient();
  const wsClientRef = useRef(getWebSocketClient({ url: wsUrl, debug }));
  const unsubscribersRef = useRef<(() => void)[]>([]);

  /**
   * Handle new log event
   */
  const handleNewLog = useCallback(
    (log: LogEntry) => {
      const logsData = queryClient.getQueryData<LogsResponse>(logsQueryKeys.stats());
      if (!logsData) return;

      const updated = addLogOptimistic(logsData, log);
      queryClient.setQueryData(logsQueryKeys.stats(), updated);

      if (showNotifications) {
        toastHelpers.info("New log", `${log.command} · ${log.toolType}`);
      }

      handlers["logs:new"]?.(log);
    },
    [queryClient, showNotifications, handlers]
  );

  /**
   * Handle log update event
   */
  const handleUpdateLog = useCallback(
    (payload: { id: string; updates: Partial<LogEntry> }) => {
      const logsData = queryClient.getQueryData<LogsResponse>(logsQueryKeys.stats());
      if (!logsData) return;

      const updated = updateLogOptimistic(logsData, payload.id, payload.updates);
      queryClient.setQueryData(logsQueryKeys.stats(), updated);

      handlers["logs:update"]?.(payload);
    },
    [queryClient, handlers]
  );

  /**
   * Handle log delete event
   */
  const handleDeleteLog = useCallback(
    (logId: string) => {
      const logsData = queryClient.getQueryData<LogsResponse>(logsQueryKeys.stats());
      if (!logsData) return;

      const updated = removeLogOptimistic(logsData, logId);
      queryClient.setQueryData(logsQueryKeys.stats(), updated);

      handlers["logs:delete"]?.(logId);
    },
    [queryClient, handlers]
  );

  /**
   * Handle stats update event
   */
  const handleStatsUpdate = useCallback(
    (stats: any) => {
      const logsData = queryClient.getQueryData<LogsResponse>(logsQueryKeys.stats());
      if (!logsData) return;

      const updated = { ...logsData, stats };
      queryClient.setQueryData(logsQueryKeys.stats(), updated);

      handlers["stats:updated"]?.(stats);
    },
    [queryClient, handlers]
  );

  /**
   * Connect to WebSocket
   */
  const connect = useCallback(async () => {
    if (!enabled) return;

    try {
      const wsClient = wsClientRef.current;

      // Subscribe to events
      if (events.includes("logs:new")) {
        const unsub = wsClient.on("logs:new", (event) => handleNewLog(event.data));
        unsubscribersRef.current.push(unsub);
      }

      if (events.includes("logs:update")) {
        const unsub = wsClient.on("logs:update", (event) => handleUpdateLog(event.data));
        unsubscribersRef.current.push(unsub);
      }

      if (events.includes("logs:delete")) {
        const unsub = wsClient.on("logs:delete", (event) => handleDeleteLog(event.data));
        unsubscribersRef.current.push(unsub);
      }

      if (events.includes("stats:updated")) {
        const unsub = wsClient.on("stats:updated", (event) => handleStatsUpdate(event.data));
        unsubscribersRef.current.push(unsub);
      }

      // Subscribe to connection changes
      const connUnsub = wsClient.onConnectionChange((connected) => {
        if (showNotifications) {
          if (connected) {
            toastHelpers.success("Connected to live updates");
          } else {
            toastHelpers.info("Live updates paused", "Will reconnect automatically");
          }
        }
      });
      unsubscribersRef.current.push(connUnsub);

      // Connect
      await wsClient.connect();
    } catch (error) {
      console.error("Failed to connect to real-time updates:", error);
      if (showNotifications) {
        toastHelpers.error(
          "Real-time connection failed",
          "Using polling instead"
        );
      }
    }
  }, [
    enabled,
    events,
    handleNewLog,
    handleUpdateLog,
    handleDeleteLog,
    handleStatsUpdate,
    showNotifications,
  ]);

  /**
   * Disconnect from WebSocket
   */
  const disconnect = useCallback(() => {
    // Unsubscribe from all events
    unsubscribersRef.current.forEach((unsub) => unsub());
    unsubscribersRef.current = [];

    // Disconnect WebSocket
    wsClientRef.current.disconnect();
  }, []);

  /**
   * Get connection status
   */
  const isConnected = useCallback(
    () => wsClientRef.current.isConnected(),
    []
  );

  // Initialize on mount
  useEffect(() => {
    if (autoConnect && enabled) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, enabled, connect, disconnect]);

  return {
    connect,
    disconnect,
    isConnected,
    wsClient: wsClientRef.current,
  };
}
