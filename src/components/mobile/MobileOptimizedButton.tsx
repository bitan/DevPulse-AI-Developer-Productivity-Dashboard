/**
 * Mobile-optimized button component
 * 48px minimum height for easy touch targeting
 * Responsive text size
 * Better feedback on mobile
 */

import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-95",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/95",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90 active:bg-secondary/95",
        outline: "border border-input bg-background hover:bg-accent active:bg-accent",
        ghost: "hover:bg-accent/50 active:bg-accent",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/95",
      },
      size: {
        sm: "h-9 px-3 text-sm", // 36px
        md: "h-11 px-4 text-sm", // 44px
        lg: "h-12 px-5 text-base", // 48px (mobile default)
        icon: "h-10 w-10", // 40px icon button
        icon_lg: "h-12 w-12", // 48px large icon
      },
    },
    defaultVariants: {
      variant: "default",
      size: "lg", // Mobile-first: default to 48px
    },
  }
);

export interface MobileOptimizedButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const MobileOptimizedButton = React.forwardRef<
  HTMLButtonElement,
  MobileOptimizedButtonProps
>(({ className, variant, size, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(buttonVariants({ variant, size, className }))}
    {...props}
  />
));

MobileOptimizedButton.displayName = "MobileOptimizedButton";

// ─── Commonly used combinations ────────────────────────────────────────────

export function PrimaryButton(props: MobileOptimizedButtonProps) {
  return <MobileOptimizedButton variant="default" size="lg" {...props} />;
}

export function SecondaryButton(props: MobileOptimizedButtonProps) {
  return <MobileOptimizedButton variant="secondary" size="lg" {...props} />;
}

export function OutlineButton(props: MobileOptimizedButtonProps) {
  return <MobileOptimizedButton variant="outline" size="lg" {...props} />;
}

export function IconButton(props: MobileOptimizedButtonProps) {
  return <MobileOptimizedButton variant="ghost" size="icon_lg" {...props} />;
}

export function IconButtonSmall(props: MobileOptimizedButtonProps) {
  return <MobileOptimizedButton variant="ghost" size="icon" {...props} />;
}

export function DestructiveButton(props: MobileOptimizedButtonProps) {
  return <MobileOptimizedButton variant="destructive" size="lg" {...props} />;
}
