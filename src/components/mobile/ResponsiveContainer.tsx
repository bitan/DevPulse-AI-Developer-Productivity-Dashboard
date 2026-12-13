/**
 * Responsive container component
 * Handles mobile-first spacing and layouts
 * Automatically adjusts padding, gaps, and grids
 */

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ResponsiveContainerProps {
  children: ReactNode;
  className?: string;
  // Responsive padding
  paddingMobile?: string; // Default: p-4
  paddingTablet?: string; // Default: md:p-6
  paddingDesktop?: string; // Default: lg:p-8
  
  // Max width
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full"; // Default: 2xl
  
  // Centering
  centered?: boolean; // Default: false
}

export function ResponsiveContainer({
  children,
  className,
  paddingMobile = "p-4",
  paddingTablet = "md:p-6",
  paddingDesktop = "lg:p-8",
  maxWidth = "2xl",
  centered = false,
}: ResponsiveContainerProps) {
  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    full: "w-full",
  };

  return (
    <div
      className={cn(
        "w-full",
        maxWidthClasses[maxWidth],
        paddingMobile,
        paddingTablet,
        paddingDesktop,
        centered && "mx-auto",
        className
      )}
    >
      {children}
    </div>
  );
}

// ─── Responsive grid ──────────────────────────────────────────────────────

interface ResponsiveGridProps {
  children: ReactNode;
  className?: string;
  // Grid columns
  mobileColumns?: number; // Default: 1
  tabletColumns?: number; // Default: 2
  desktopColumns?: number; // Default: 3
  gap?: string; // Default: gap-4
  // Mobile
  mobileFullHeight?: boolean;
}

export function ResponsiveGrid({
  children,
  className,
  mobileColumns = 1,
  tabletColumns = 2,
  desktopColumns = 3,
  gap = "gap-4",
  mobileFullHeight = false,
}: ResponsiveGridProps) {
  const gridClasses = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
  };

  const mobileClass = gridClasses[mobileColumns as keyof typeof gridClasses] || "grid-cols-1";
  const tabletClass = gridClasses[tabletColumns as keyof typeof gridClasses] || "grid-cols-2";
  const desktopClass = gridClasses[desktopColumns as keyof typeof gridClasses] || "grid-cols-3";

  return (
    <div
      className={cn(
        "grid",
        mobileClass,
        `md:${tabletClass}`,
        `lg:${desktopClass}`,
        gap,
        mobileFullHeight && "md:h-auto h-full",
        className
      )}
    >
      {children}
    </div>
  );
}

// ─── Responsive flex (stack on mobile, row on desktop) ─────────────────────

interface ResponsiveFlexProps {
  children: ReactNode;
  className?: string;
  // Direction
  mobileVertical?: boolean; // Default: true (column on mobile)
  desktopVertical?: boolean; // Default: false (row on desktop)
  gap?: string; // Default: gap-4
}

export function ResponsiveFlex({
  children,
  className,
  mobileVertical = true,
  desktopVertical = false,
  gap = "gap-4",
}: ResponsiveFlexProps) {
  const mobileDir = mobileVertical ? "flex-col" : "flex-row";
  const desktopDir = desktopVertical ? "flex-col" : "flex-row";

  return (
    <div
      className={cn(
        "flex",
        mobileDir,
        `lg:${desktopDir}`,
        gap,
        className
      )}
    >
      {children}
    </div>
  );
}

// ─── Example usage patterns ────────────────────────────────────────────────

/*
// Full page container with responsive padding
<ResponsiveContainer maxWidth="2xl" centered paddingMobile="p-4" paddingTablet="md:p-6">
  Content
</ResponsiveContainer>

// Responsive grid (1 col mobile, 2 col tablet, 3 col desktop)
<ResponsiveGrid mobileColumns={1} tabletColumns={2} desktopColumns={3} gap="gap-4">
  <Card />
  <Card />
  <Card />
</ResponsiveGrid>

// Stack on mobile, row on desktop
<ResponsiveFlex mobileVertical={true} desktopVertical={false} gap="gap-3">
  <Button>Primary</Button>
  <Button>Secondary</Button>
</ResponsiveFlex>
*/
