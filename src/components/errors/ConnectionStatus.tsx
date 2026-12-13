/**
 * Connection Status Indicator
 * Shows online/offline status with auto-recovery
 * Appears at top of page when connection is lost
 */

import { WifiOff, Wifi } from "lucide-react";
import { useEffect, useState } from "react";

export function ConnectionStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [wasPreviouslyOffline, setWasPreviouslyOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setWasPreviouslyOffline(false);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasPreviouslyOffline(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Show nothing if online and was always online
  if (isOnline && !wasPreviouslyOffline) {
    return null;
  }

  // Show recovery message when coming back online
  if (isOnline && wasPreviouslyOffline) {
    return (
      <div className="bg-green-500/10 border-b border-green-500/30 px-4 py-2 text-xs text-green-700 dark:text-green-400 flex items-center gap-2 justify-center">
        <Wifi className="w-3.5 h-3.5" />
        Connection restored
      </div>
    );
  }

  // Show offline indicator
  return (
    <div className="bg-destructive/10 border-b border-destructive/30 px-4 py-2 text-xs text-destructive flex items-center gap-2 justify-center">
      <WifiOff className="w-3.5 h-3.5" />
      You are offline. Some features may not work. We'll sync when you're back online.
    </div>
  );
}
