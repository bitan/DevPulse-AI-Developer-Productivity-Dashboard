/**
 * Hook for accessibility features
 * Provides focus management, keyboard handling, and announcements
 */

import { useEffect, useRef, useCallback } from "react";
import { keyboardHelpers, focusManager, announcer } from "@/lib/accessibility";

export interface UseAccessibilityOptions {
  /**
   * Container ref for focus trapping
   */
  containerRef?: React.RefObject<HTMLElement>;

  /**
   * Trap focus within container (for modals)
   */
  trapFocus?: boolean;

  /**
   * Keyboard shortcuts
   */
  shortcuts?: Record<string, (event: KeyboardEvent) => void>;

  /**
   * Announce page changes
   */
  announcePageChange?: boolean;

  /**
   * Page title for announcements
   */
  pageTitle?: string;
}

export function useAccessibility(options: UseAccessibilityOptions = {}) {
  const { containerRef, trapFocus = false, shortcuts = {}, announcePageChange = false, pageTitle } = options;

  // Track focus trap
  const focusTrapRef = useRef(focusManager.createFocusTrap());

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check for each shortcut
      Object.entries(shortcuts).forEach(([key, handler]) => {
        if (event.key === key || event.code === key) {
          event.preventDefault();
          handler(event);
        }
      });
    };

    if (Object.keys(shortcuts).length > 0) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [shortcuts]);

  // Handle focus trapping
  useEffect(() => {
    if (!trapFocus || !containerRef?.current) return;

    focusTrapRef.current.trap(containerRef.current);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!keyboardHelpers.isTab(event)) return;

      const container = containerRef.current;
      if (!container) return;

      const focusable = focusManager.getFocusableElements(container);
      if (focusable.length === 0) return;

      const activeElement = document.activeElement as HTMLElement;
      const currentIndex = focusable.indexOf(activeElement);

      if (event.shiftKey) {
        // Shift+Tab: move to previous
        const nextIndex = currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1;
        focusable[nextIndex].focus();
        event.preventDefault();
      } else {
        // Tab: move to next
        const nextIndex = currentIndex >= focusable.length - 1 ? 0 : currentIndex + 1;
        focusable[nextIndex].focus();
        event.preventDefault();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      focusTrapRef.current.restore();
    };
  }, [trapFocus, containerRef]);

  // Announce page changes
  useEffect(() => {
    if (announcePageChange && pageTitle) {
      announcer.announce(`Page changed to ${pageTitle}`, "assertive");
    }
  }, [announcePageChange, pageTitle]);

  /**
   * Announce custom message
   */
  const announce = useCallback((message: string, priority: "polite" | "assertive" = "polite") => {
    announcer.announce(message, priority);
  }, []);

  /**
   * Focus first focusable element
   */
  const focusFirst = useCallback(() => {
    if (containerRef?.current) {
      focusManager.focusFirst(containerRef.current);
    }
  }, [containerRef]);

  /**
   * Focus last focusable element
   */
  const focusLast = useCallback(() => {
    if (containerRef?.current) {
      focusManager.focusLast(containerRef.current);
    }
  }, [containerRef]);

  return {
    announce,
    focusFirst,
    focusLast,
    focusManager,
  };
}

/**
 * Hook for making elements keyboard accessible
 */
export interface UseKeyboardAccessibilityOptions {
  /**
   * Trigger action on Enter
   */
  onEnter?: () => void;

  /**
   * Trigger action on Space
   */
  onSpace?: () => void;

  /**
   * Trigger action on Escape
   */
  onEscape?: () => void;

  /**
   * Trigger action on custom key
   */
  onKey?: (key: string) => void;
}

export function useKeyboardAccessibility(ref: React.RefObject<HTMLElement>, options: UseKeyboardAccessibilityOptions = {}) {
  const { onEnter, onSpace, onEscape, onKey } = options;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (keyboardHelpers.isEnter(event) && onEnter) {
        event.preventDefault();
        onEnter();
      } else if (keyboardHelpers.isSpace(event) && onSpace) {
        event.preventDefault();
        onSpace();
      } else if (keyboardHelpers.isEscape(event) && onEscape) {
        event.preventDefault();
        onEscape();
      } else if (onKey) {
        onKey(event.key);
      }
    };

    element.addEventListener("keydown", handleKeyDown);
    return () => element.removeEventListener("keydown", handleKeyDown);
  }, [ref, onEnter, onSpace, onEscape, onKey]);
}
