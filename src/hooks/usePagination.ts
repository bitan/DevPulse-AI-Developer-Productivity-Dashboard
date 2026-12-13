/**
 * Pagination hook for handling page state
 * Manages current page, page size, and calculations
 */

import { useState, useCallback, useMemo } from "react";

interface PaginationState {
  page: number;
  pageSize: number;
}

export function usePagination(initialPageSize = 50) {
  const [state, setState] = useState<PaginationState>({
    page: 1,
    pageSize: initialPageSize,
  });

  /**
   * Go to specific page
   */
  const goToPage = useCallback((page: number) => {
    setState((prev) => ({
      ...prev,
      page: Math.max(1, page),
    }));
  }, []);

  /**
   * Next page
   */
  const nextPage = useCallback(() => {
    setState((prev) => ({
      ...prev,
      page: prev.page + 1,
    }));
  }, []);

  /**
   * Previous page
   */
  const prevPage = useCallback(() => {
    setState((prev) => ({
      ...prev,
      page: Math.max(1, prev.page - 1),
    }));
  }, []);

  /**
   * Change page size
   */
  const setPageSize = useCallback((size: number) => {
    setState((prev) => ({
      page: 1, // Reset to first page
      pageSize: Math.max(1, size),
    }));
  }, []);

  /**
   * Reset to first page
   */
  const reset = useCallback(() => {
    setState(() => ({
      page: 1,
      pageSize: initialPageSize,
    }));
  }, [initialPageSize]);

  /**
   * Calculate offset for API
   */
  const offset = useMemo(() => (state.page - 1) * state.pageSize, [
    state.page,
    state.pageSize,
  ]);

  return {
    page: state.page,
    pageSize: state.pageSize,
    offset,
    goToPage,
    nextPage,
    prevPage,
    setPageSize,
    reset,
    // Helpers
    isFirstPage: state.page === 1,
  };
}

/**
 * Hook for infinite scroll pagination
 */
export function useInfinitePagination(initialPageSize = 50) {
  const [pages, setPages] = useState([1]);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const addNextPage = useCallback(() => {
    setPages((prev) => [...prev, prev[prev.length - 1] + 1]);
  }, []);

  const reset = useCallback(() => {
    setPages([1]);
    setPageSize(initialPageSize);
  }, [initialPageSize]);

  const offset = useMemo(() => (pages.length - 1) * pageSize, [pages, pageSize]);

  return {
    pages,
    pageSize,
    offset,
    currentPage: pages[pages.length - 1],
    addNextPage,
    reset,
    isFirstPage: pages.length === 1,
  };
}
