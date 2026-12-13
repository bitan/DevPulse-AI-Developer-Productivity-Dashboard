/**
 * App-level hook to initialize real-time synchronization
 * Call once in App component to enable live updates globally
 */

import { useEffect } from "react";
import { useRealtimeSync } from "./useRealtimeSync";

/**
 * Initialize real-time sync at app level
 * This should be called once in the App component
 */
export function useAppRealtimeSync() {
  const { isConnected } = useRealtimeSync({
    enabled: true,
    autoConnect: true,
    showNotifications: false, // Disable in-app toasts for connection state
    events: ["logs:new", "logs:update", "logs:delete", "stats:updated"],
    debug: process.env.NODE_ENV === "development",
  });

  // Monitor connection status
  useEffect(() => {
    // This can be used to show connection status in UI
    const connected = isConnected();
    if (process.env.NODE_ENV === "development") {
      console.log("[RealtimeSync]", connected ? "Connected" : "Not connected");
    }
  }, [isConnected]);
}
