/**
 * Empty state for logs
 * Shows when no logs have been recorded yet
 */

import { ScrollText } from "lucide-react";
import { PrimaryButton } from "@/components/mobile";

interface EmptyLogsProps {
  onRefresh?: () => void;
}

export function EmptyLogs({ onRefresh }: EmptyLogsProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 md:py-20 px-4">
      {/* Icon */}
      <div className="mb-6">
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-muted flex items-center justify-center">
          <ScrollText className="w-8 h-8 md:w-10 md:h-10 text-muted-foreground" />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-sm text-center">
        <h3 className="text-lg md:text-xl font-bold text-foreground mb-2">
          No logs yet
        </h3>
        <p className="text-sm md:text-base text-muted-foreground mb-6">
          Run some commands using devpulse-track to start seeing your logs here.
        </p>

        {/* Help text */}
        <div className="bg-muted/50 rounded-lg p-4 mb-6 text-left">
          <p className="text-xs md:text-sm font-medium text-foreground mb-2">
            💡 Getting started:
          </p>
          <ol className="text-xs md:text-sm text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Install devpulse-track CLI</li>
            <li>Configure your shell</li>
            <li>Run your commands</li>
            <li>View them here</li>
          </ol>
        </div>

        {/* Action */}
        {onRefresh && (
          <PrimaryButton onClick={onRefresh} className="w-full">
            Refresh
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
