/**
 * Load More button component for infinite scroll
 * Replaces pagination controls with smooth mobile-optimized UX
 */

import { ChevronDown, Loader2 } from "lucide-react";

interface LoadMoreButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  remainingCount: number;
  className?: string;
}

export function LoadMoreButton({
  onClick,
  disabled = false,
  isLoading = false,
  remainingCount,
  className = "",
}: LoadMoreButtonProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <button
        onClick={onClick}
        disabled={disabled || isLoading}
        className={`
          inline-flex items-center gap-2 px-6 py-3 rounded-lg
          bg-primary text-primary-foreground font-medium text-sm
          hover:bg-primary/90 active:bg-primary/80
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-colors duration-200
          min-h-[48px] min-w-[120px] justify-center
          ${className}
        `}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading...</span>
          </>
        ) : (
          <>
            <span>Load More</span>
            <ChevronDown className="w-4 h-4" />
          </>
        )}
      </button>

      {!disabled && remainingCount > 0 && (
        <p className="text-xs text-muted-foreground">
          {remainingCount} more log{remainingCount !== 1 ? "s" : ""} available
        </p>
      )}
    </div>
  );
}

/**
 * Pagination info component for load more pattern
 * Shows current progress
 */
interface PaginationInfoProps {
  displayedCount: number;
  totalCount: number;
  isRefetching?: boolean;
}

export function PaginationInfo({
  displayedCount,
  totalCount,
  isRefetching = false,
}: PaginationInfoProps) {
  return (
    <div className="text-xs sm:text-sm text-muted-foreground text-center">
      Showing <span className="font-semibold">{displayedCount}</span> of{" "}
      <span className="font-semibold">{totalCount}</span> logs
      {isRefetching && <span className="ml-2 text-primary">· syncing...</span>}
    </div>
  );
}

/**
 * Skeleton for load more button (shown while loading initial data)
 */
export function LoadMoreSkeleton() {
  return (
    <div className="flex justify-center py-6">
      <div className="h-12 w-32 bg-muted rounded-lg animate-pulse" />
    </div>
  );
}
