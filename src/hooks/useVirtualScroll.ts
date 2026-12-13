/**
 * Virtual scroll hook for efficiently rendering large lists
 * Only renders visible items + buffer, dramatically improves performance
 */

import { useState, useCallback, useMemo } from "react";

interface UseVirtualScrollProps {
  items: any[];
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

interface VirtualScrollState {
  startIndex: number;
  endIndex: number;
  offsetY: number;
}

export function useVirtualScroll({
  items,
  itemHeight,
  containerHeight,
  overscan = 5,
}: UseVirtualScrollProps) {
  const [scrollOffset, setScrollOffset] = useState(0);

  const virtualState = useMemo(() => {
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    const startIndex = Math.max(0, Math.floor(scrollOffset / itemHeight) - overscan);
    const endIndex = Math.min(items.length, startIndex + visibleCount + overscan * 2);

    return {
      startIndex,
      endIndex,
      offsetY: startIndex * itemHeight,
    };
  }, [scrollOffset, itemHeight, containerHeight, items.length, overscan]);

  const visibleItems = useMemo(() => {
    return items.slice(virtualState.startIndex, virtualState.endIndex);
  }, [items, virtualState.startIndex, virtualState.endIndex]);

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    setScrollOffset(target.scrollTop);
  }, []);

  const totalHeight = items.length * itemHeight;
  const topSpacerHeight = virtualState.startIndex * itemHeight;
  const bottomSpacerHeight = Math.max(0, totalHeight - topSpacerHeight - visibleItems.length * itemHeight);

  return {
    onScroll,
    visibleItems,
    visibleStartIndex: virtualState.startIndex,
    visibleEndIndex: virtualState.endIndex,
    topSpacerHeight,
    bottomSpacerHeight,
    totalHeight,
    scrollOffset,
  };
}
