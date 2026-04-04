"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "font-medium bg-transparent border-none transition-all duration-200",
    "focus-ring disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
    "underline-offset-4 decoration-2",
  ],
  {
    variants: {
      variant: {
        primary: [
          "text-primary-500",
          "hover:underline hover:decoration-primary-500/50",
          "active:text-primary-700",
        ],
        secondary: [
          "text-secondary-500",
          "hover:underline hover:decoration-secondary-500/50",
          "active:text-secondary-700",
        ],
        muted: [
          "text-text-secondary",
          "hover:underline hover:text-text-primary hover:decoration-text-secondary/50",
          "active:text-text-primary",
        ],
      },
      size: {
        sm: "text-xs px-1 py-0.5",
        md: "text-sm px-2 py-1",
        lg: "text-base px-3 py-1.5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

interface ButtonMinimalProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariantProps {}

/**
 * Minimal Button
 *
 * A text-only button with no border or background. Shows underline on hover.
 * Ideal for inline actions, breadcrumbs, and tertiary controls.
 *
 * Variants: primary, secondary, muted
 * Sizes: sm, md, lg
 */
const ButtonMinimal = forwardRef<HTMLButtonElement, ButtonMinimalProps>(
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
ButtonMinimal.displayName = "ButtonMinimal";

export { ButtonMinimal, buttonVariants };
export type { ButtonMinimalProps };
