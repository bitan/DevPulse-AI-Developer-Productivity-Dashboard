/**
 * Accessibility utilities for WCAG 2.1 AA compliance
 * Provides helpers for keyboard navigation, ARIA, and screen readers
 */

/**
 * Focus management helper
 */
export const focusManager = {
  /**
   * Focus element with optional scroll
   */
  focus: (element: HTMLElement | null, options?: { scroll?: boolean }) => {
    if (!element) return;
    element.focus(options);
  },

  /**
   * Save and restore focus (for modals, etc.)
   */
  createFocusTrap() {
    let previousActiveElement: HTMLElement | null = null;

    return {
      trap: (element: HTMLElement) => {
        previousActiveElement = document.activeElement as HTMLElement;
        element.focus();
      },
      restore: () => {
        previousActiveElement?.focus();
      },
    };
  },

  /**
   * Get all focusable elements
   */
  getFocusableElements(container: HTMLElement): HTMLElement[] {
    const focusableSelectors = [
      "a[href]",
      "button:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      "textarea:not([disabled])",
      "[tabindex]:not([tabindex='-1'])",
    ];

    return Array.from(
      container.querySelectorAll(focusableSelectors.join(","))
    ) as HTMLElement[];
  },

  /**
   * Focus first focusable element
   */
  focusFirst(container: HTMLElement) {
    const focusable = this.getFocusableElements(container);
    if (focusable.length > 0) {
      focusable[0].focus();
    }
  },

  /**
   * Focus last focusable element
   */
  focusLast(container: HTMLElement) {
    const focusable = this.getFocusableElements(container);
    if (focusable.length > 0) {
      focusable[focusable.length - 1].focus();
    }
  },
};

/**
 * Keyboard event helpers
 */
export const keyboardHelpers = {
  /**
   * Check if Enter key pressed
   */
  isEnter: (event: KeyboardEvent) => event.key === "Enter" || event.code === "Space",

  /**
   * Check if Space key pressed
   */
  isSpace: (event: KeyboardEvent) => event.key === " " || event.code === "Space",

  /**
   * Check if Escape key pressed
   */
  isEscape: (event: KeyboardEvent) => event.key === "Escape" || event.code === "Escape",

  /**
   * Check if arrow key pressed
   */
  isArrowUp: (event: KeyboardEvent) => event.key === "ArrowUp" || event.code === "ArrowUp",
  isArrowDown: (event: KeyboardEvent) => event.key === "ArrowDown" || event.code === "ArrowDown",
  isArrowLeft: (event: KeyboardEvent) => event.key === "ArrowLeft" || event.code === "ArrowLeft",
  isArrowRight: (event: KeyboardEvent) => event.key === "ArrowRight" || event.code === "ArrowRight",

  /**
   * Check if Tab key pressed
   */
  isTab: (event: KeyboardEvent) => event.key === "Tab" || event.code === "Tab",
};

/**
 * ARIA helpers for accessibility
 */
export const ariaHelpers = {
  /**
   * Set aria-label
   */
  setLabel: (element: HTMLElement, label: string) => {
    element.setAttribute("aria-label", label);
  },

  /**
   * Set aria-labelledby
   */
  setLabelledBy: (element: HTMLElement, id: string) => {
    element.setAttribute("aria-labelledby", id);
  },

  /**
   * Set aria-describedby
   */
  setDescribedBy: (element: HTMLElement, id: string) => {
    element.setAttribute("aria-describedby", id);
  },

  /**
   * Set aria-hidden
   */
  setHidden: (element: HTMLElement, hidden: boolean = true) => {
    element.setAttribute("aria-hidden", String(hidden));
  },

  /**
   * Set aria-disabled
   */
  setDisabled: (element: HTMLElement, disabled: boolean = true) => {
    element.setAttribute("aria-disabled", String(disabled));
  },

  /**
   * Set aria-busy (loading state)
   */
  setBusy: (element: HTMLElement, busy: boolean = true) => {
    element.setAttribute("aria-busy", String(busy));
  },

  /**
   * Set aria-live (announce changes to screen readers)
   */
  setLive: (element: HTMLElement, priority: "polite" | "assertive" = "polite") => {
    element.setAttribute("aria-live", priority);
    element.setAttribute("aria-atomic", "true");
  },

  /**
   * Set aria-expanded (for dropdowns, menus)
   */
  setExpanded: (element: HTMLElement, expanded: boolean = true) => {
    element.setAttribute("aria-expanded", String(expanded));
  },

  /**
   * Set aria-selected
   */
  setSelected: (element: HTMLElement, selected: boolean = true) => {
    element.setAttribute("aria-selected", String(selected));
  },

  /**
   * Set role
   */
  setRole: (element: HTMLElement, role: string) => {
    element.setAttribute("role", role);
  },
};

/**
 * Screen reader announcement helper
 */
export const announcer = {
  /**
   * Create announcement region (live region)
   */
  createRegion(id: string = "announcements"): HTMLElement {
    let region = document.getElementById(id);
    if (!region) {
      region = document.createElement("div");
      region.id = id;
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
      region.className = "sr-only"; // screen reader only
      document.body.appendChild(region);
    }
    return region;
  },

  /**
   * Announce message to screen readers
   */
  announce(message: string, priority: "polite" | "assertive" = "polite") {
    const region = this.createRegion();
    region.setAttribute("aria-live", priority);
    region.textContent = message;

    // Clear after announcement
    setTimeout(() => {
      region.textContent = "";
    }, 1000);
  },

  /**
   * Announce status (live update)
   */
  announceStatus(message: string) {
    this.announce(message, "assertive");
  },
};

/**
 * Skip navigation helper
 */
export function createSkipLink(): HTMLElement {
  const link = document.createElement("a");
  link.href = "#main-content";
  link.textContent = "Skip to main content";
  link.className = "sr-only focus:not-sr-only";
  link.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    padding: 8px 16px;
    background: var(--background);
    color: var(--foreground);
    text-decoration: underline;
    z-index: 9999;
  `;
  return link;
}

/**
 * Color contrast checker (WCAG AA standard: 4.5:1 for normal text)
 */
export function getContrastRatio(rgb1: string, rgb2: string): number {
  const getLuminance = (rgb: string): number => {
    const match = rgb.match(/\d+/g);
    if (!match || match.length < 3) return 0;

    const [r, g, b] = match.slice(0, 3).map((v) => {
      const v2 = parseInt(v) / 255;
      return v2 <= 0.03928 ? v2 / 12.92 : Math.pow((v2 + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const l1 = getLuminance(rgb1);
  const l2 = getLuminance(rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check WCAG AA compliance
 */
export function isWCAGAACompliant(ratio: number, isLargeText: boolean = false): boolean {
  // AA: 4.5:1 for normal text, 3:1 for large text
  return isLargeText ? ratio >= 3 : ratio >= 4.5;
}

/**
 * Semantic HTML helpers
 */
export const semanticHelpers = {
  /**
   * Create properly semantic button
   */
  createButton(text: string, options: { id?: string; disabled?: boolean } = {}): HTMLElement {
    const button = document.createElement("button");
    button.textContent = text;
    if (options.id) button.id = options.id;
    if (options.disabled) button.disabled = true;
    return button;
  },

  /**
   * Create properly semantic link
   */
  createLink(text: string, href: string, options: { id?: string } = {}): HTMLElement {
    const link = document.createElement("a");
    link.textContent = text;
    link.href = href;
    if (options.id) link.id = options.id;
    return link;
  },

  /**
   * Wrap content in semantic section
   */
  createSection(id: string, title: string): HTMLElement {
    const section = document.createElement("section");
    section.id = id;

    const heading = document.createElement("h2");
    heading.textContent = title;
    section.appendChild(heading);

    return section;
  },
};

/**
 * Check if element is visible
 */
export function isElementVisible(element: HTMLElement): boolean {
  if (element.offsetParent === null) return false;
  if (window.getComputedStyle(element).visibility === "hidden") return false;
  if (window.getComputedStyle(element).display === "none") return false;
  return true;
}

/**
 * Wait for element to be visible
 */
export async function waitForElementVisible(
  element: HTMLElement,
  timeout: number = 5000
): Promise<void> {
  const startTime = Date.now();

  while (!isElementVisible(element)) {
    if (Date.now() - startTime > timeout) {
      throw new Error("Element did not become visible within timeout");
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}
