/**
 * Hook to manage skeleton loading patterns
 * Simplifies showing/hiding skeletons based on loading state
 */

export interface SkeletonConfig {
  isLoading: boolean;
  delay?: number; // ms before showing skeleton (prevents flash)
}

/**
 * Prevents skeleton flash for quick loads
 * If loading completes within delay, skeleton never shows
 */
export function useSkeletonLoading({ isLoading, delay = 200 }: SkeletonConfig) {
  const [showSkeleton, setShowSkeleton] = React.useState(false);

  React.useEffect(() => {
    if (!isLoading) {
      setShowSkeleton(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowSkeleton(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [isLoading, delay]);

  return showSkeleton && isLoading;
}

// For convenience in imports
import React from 'react';
