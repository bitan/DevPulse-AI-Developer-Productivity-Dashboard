/**
 * Mobile optimization constants and utilities
 * Ensures consistent mobile experience across app
 */

// ─── Breakpoints (Tailwind defaults) ─────────────────────────────────────────
export const BREAKPOINTS = {
  sm: 640,   // Small devices
  md: 768,   // Medium devices (tablets)
  lg: 1024,  // Large devices (desktops)
  xl: 1280,  // Extra large
};

// ─── Touch-friendly sizes ───────────────────────────────────────────────────
export const TOUCH_SIZES = {
  // Minimum 48px for touch targets (Apple HIG, Material Design)
  MIN_BUTTON: "h-12 px-4",           // 48px min height
  MIN_BUTTON_ICON: "h-10 w-10",      // 40x40px for icon buttons
  MIN_INPUT: "h-12",                 // 48px input height
  MIN_SELECT: "h-12",                // 48px select height

  // Spacing for touch
  TOUCH_GAP: "gap-3",                // 12px gap (comfortable for touch)
  TOUCH_PADDING: "p-4",              // 16px padding (comfortable for touch)
  TOUCH_PADDING_VERTICAL: "py-4",    // 16px vertical
  TOUCH_PADDING_HORIZONTAL: "px-4",  // 16px horizontal

  // Component spacing
  BUTTON_SPACING: "gap-2",           // Gap between buttons
};

// ─── Mobile class presets ──────────────────────────────────────────────────
export const MOBILE_CLASSES = {
  // Buttons
  primaryButton: "h-12 px-4 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition-colors",
  secondaryButton: "h-12 px-4 rounded-lg border border-input bg-background hover:bg-accent transition-colors font-medium",
  iconButton: "h-10 w-10 rounded-lg flex items-center justify-center hover:bg-accent transition-colors",

  // Inputs
  input: "h-12 w-full px-4 rounded-lg border border-input bg-background text-foreground",
  select: "h-12 w-full px-4 rounded-lg border border-input bg-background text-foreground",

  // Spacing
  pagePadding: "p-4 md:p-6",         // Mobile: 16px, Desktop: 24px
  cardPadding: "p-4 md:p-6",         // Card padding
  gapXs: "gap-2",                    // Extra small gap
  gapSm: "gap-3",                    // Small gap
  gapMd: "gap-4",                    // Medium gap

  // Responsive text
  pageTitle: "text-xl sm:text-2xl md:text-3xl font-bold",
  sectionTitle: "text-lg sm:text-xl font-bold",

  // Responsive grids
  gridResponsive: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  gridResponsive2: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  gridResponsive3: "grid-cols-1 md:grid-cols-2",
};

// ─── Media query helpers ───────────────────────────────────────────────────
export function getResponsiveClass(
  mobileClass: string,
  tabletClass?: string,
  desktopClass?: string
): string {
  const classes = [mobileClass];
  if (tabletClass) classes.push(`md:${tabletClass}`);
  if (desktopClass) classes.push(`lg:${desktopClass}`);
  return classes.join(" ");
}

// ─── Example usage patterns ────────────────────────────────────────────────
/*
// Use in components:
import { MOBILE_CLASSES, TOUCH_SIZES } from '@/lib/mobile';

// Buttons
<button className={MOBILE_CLASSES.primaryButton}>
  Click me
</button>

// Responsive spacing
<div className={MOBILE_CLASSES.pagePadding}>
  Content
</div>

// Responsive grid
<div className={`grid ${MOBILE_CLASSES.gridResponsive2} gap-4`}>
  Items
</div>

// Touch-friendly form
<input className={MOBILE_CLASSES.input} placeholder="Enter text" />

// Icon button
<button className={MOBILE_CLASSES.iconButton}>
  <Icon className="w-5 h-5" />
</button>
*/
