"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-1.5",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "bg-transparent dark:bg-transparent",
    "p-0 h-auto",
    "underline-offset-4",
    "hover:underline",
    "group",
  ],
  {
    variants: {
      visual: {
        default: [
          "text-primary-600 dark:text-primary-400",
          "hover:text-primary-700 dark:hover:text-primary-300",
          "decoration-primary-500/50 dark:decoration-primary-400/50",
        ],
        secondary: [
          "text-secondary-600 dark:text-secondary-400",
          "hover:text-secondary-700 dark:hover:text-secondary-300",
          "decoration-secondary-500/50 dark:decoration-secondary-400/50",
        ],
        outline: [
          "text-primary-700 dark:text-primary-300",
          "hover:text-primary-800 dark:hover:text-primary-200",
          "decoration-primary-500/40",
        ],
        ghost: [
          "text-neutral-600 dark:text-neutral-400",
          "hover:text-neutral-900 dark:hover:text-neutral-200",
          "decoration-neutral-400/50",
        ],
        danger: [
          "text-error-600 dark:text-error-400",
          "hover:text-error-700 dark:hover:text-error-300",
          "decoration-error-500/50 dark:decoration-error-400/50",
        ],
      },
      size: {
        sm: "text-xs",
        md: "text-sm",
        lg: "text-base",
        icon: "text-sm",
      },
    },
    defaultVariants: {
      visual: "default",
      size: "md",
    },
  }
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, visual, size, loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        data-testid="button"
        disabled={disabled || loading}
        className={cn(buttonVariants({ visual, size }), className)}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "inline-block animate-pulse rounded bg-current/30",
                size === "sm" ? "h-3 w-12" : size === "lg" ? "h-4 w-20" : "h-3.5 w-16"
              )}
            />
          </span>
        ) : (
          <span className="flex items-center gap-1.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5">
            {children}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { buttonVariants, type ButtonProps };
