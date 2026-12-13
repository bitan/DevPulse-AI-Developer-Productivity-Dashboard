/**
 * Generic empty state component
 * Flexible for any "no data" scenario
 */

import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { PrimaryButton } from "@/components/mobile";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  children?: ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  children,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 md:py-20 px-4">
      {/* Icon */}
      <div className="mb-6">
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-muted flex items-center justify-center">
          <Icon className="w-8 h-8 md:w-10 md:h-10 text-muted-foreground" />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-sm text-center">
        <h3 className="text-lg md:text-xl font-bold text-foreground mb-2">
          {title}
        </h3>
        <p className="text-sm md:text-base text-muted-foreground mb-6">
          {description}
        </p>

        {/* Custom content */}
        {children}

        {/* Action button */}
        {action && (
          <PrimaryButton onClick={action.onClick} className="w-full">
            {action.label}
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}
