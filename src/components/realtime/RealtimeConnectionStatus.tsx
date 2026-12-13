/**
 * Real-time connection status indicator
 * Shows WebSocket connection state to user
 */

import { useEffect, useState } from "react";
import { getWebSocketClient } from "@/lib/websocket";
import { Wifi, WifiOff } from "lucide-react";

interface RealtimeConnectionStatusProps {
  /**
   * Show text label (default: false)
   */
  showLabel?: boolean;

  /**
   * Size variant (default: "sm")
   */
  size?: "sm" | "md" | "lg";

  /**
   * Tooltip text
   */
  title?: string;
}

export function RealtimeConnectionStatus({
  showLabel = false,
  size = "sm",
  title,
}: RealtimeConnectionStatusProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const wsClient = getWebSocketClient();

    // Check initial state
    setIsConnected(wsClient.isConnected());

    // Subscribe to connection changes
    const unsubscribe = wsClient.onConnectionChange((connected) => {
      setIsConnected(connected);
      setIsConnecting(false);
    });

    // Attempt to connect if not already connected
    if (!wsClient.isConnected()) {
      setIsConnecting(true);
      wsClient.connect().catch(() => {
        setIsConnecting(false);
      });
    }

    return () => {
      unsubscribe();
    };
  }, []);

  const sizeMap = {
    sm: { icon: 16, container: "text-xs" },
    md: { icon: 20, container: "text-sm" },
    lg: { icon: 24, container: "text-base" },
  };

  const { icon, container } = sizeMap[size];

  if (isConnected) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 ${container} text-green-600 dark:text-green-400`}
        title={title || "Connected to live updates"}
      >
        <Wifi className="w-[16px] h-[16px] animate-pulse" style={{ width: icon, height: icon }} />
        {showLabel && <span className="text-[10px] font-medium">Live</span>}
      </div>
    );
  }

  if (isConnecting) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 ${container} text-yellow-600 dark:text-yellow-400`}
        title={title || "Connecting to live updates..."}
      >
        <WifiOff
          className="w-[16px] h-[16px] animate-spin"
          style={{ width: icon, height: icon }}
        />
        {showLabel && <span className="text-[10px] font-medium">Connecting...</span>}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 ${container} text-muted-foreground`}
      title={title || "Using polling (live updates unavailable)"}
    >
      <WifiOff className="w-[16px] h-[16px]" style={{ width: icon, height: icon }} />
      {showLabel && <span className="text-[10px] font-medium">Polling</span>}
    </div>
  );
}
