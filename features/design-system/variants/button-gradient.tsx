"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2",
    "rounded-lg font-semibold transition-all duration-200",
    "focus-ring disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
    "overflow-hidden",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-gradient-to-r from-primary-500 to-primary-600",
          "text-white shadow-md shadow-primary-500/25",
          "hover:from-primary-600 hover:to-primary-700 hover:shadow-lg hover:shadow-primary-500/30",
          "active:from-primary-700 active:to-primary-800",
        ],
        secondary: [
          "bg-gradient-to-r from-secondary-500 to-secondary-600",
          "text-white shadow-md shadow-secondary-500/25",
          "hover:from-secondary-600 hover:to-secondary-700 hover:shadow-lg hover:shadow-secondary-500/30",
          "active:from-secondary-700 active:to-secondary-800",
        ],
        danger: [
          "bg-gradient-to-r from-error to-red-600",
          "text-white shadow-md shadow-error/25",
          "hover:from-red-600 hover:to-red-700 hover:shadow-lg hover:shadow-error/30",
          "active:from-red-700 active:to-red-800",
        ],
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

interface ButtonGradientProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariantProps {}

/**
 * Gradient Button
 *
 * A bold, attention-grabbing button with gradient fills, shadows,
 * and a shimmer effect on hover. Ideal for primary CTAs.
 *
 * Variants: primary, secondary, danger
 * Sizes: sm, md, lg, icon
 */
const ButtonGradient = forwardRef<HTMLButtonElement, ButtonGradientProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        data-testid="button"
        className={cn(buttonVariants({ variant, size }), "group", className)}
        {...props}
      >
        {/* Shimmer overlay */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full"
        />
        {children}
      </button>
    );
  }
);
ButtonGradient.displayName = "ButtonGradient";

export { ButtonGradient, buttonVariants };
export type { ButtonGradientProps };
