"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "rounded-lg font-medium border transition-all duration-200",
    "focus-ring disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
  ],
  {
    variants: {
      variant: {
        primary: [
          "border-primary-500 text-primary-500 bg-transparent",
          "hover:bg-primary-500/10 active:bg-primary-500/20",
        ],
        secondary: [
          "border-secondary-500 text-secondary-500 bg-transparent",
          "hover:bg-secondary-500/10 active:bg-secondary-500/20",
        ],
        ghost: [
          "border-border text-text-primary bg-transparent",
          "hover:bg-surface active:bg-surface/80",
        ],
        danger: [
          "border-error text-error bg-transparent",
          "hover:bg-error/10 active:bg-error/20",
        ],
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

interface ButtonOutlineProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariantProps {}

/**
 * Outline Button
 *
 * A bordered button with transparent background and subtle hover fill.
 * Works well for secondary actions and toolbar controls.
 *
 * Variants: primary, secondary, ghost, danger
 * Sizes: sm, md, lg
 */
const ButtonOutline = forwardRef<HTMLButtonElement, ButtonOutlineProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        data-testid="button"
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);
ButtonOutline.displayName = "ButtonOutline";

export { ButtonOutline, buttonVariants };
export type { ButtonOutlineProps };
