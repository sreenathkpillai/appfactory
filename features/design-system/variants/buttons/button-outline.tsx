"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2 overflow-hidden",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "border transition-all duration-200 ease-out",
    "active:scale-[0.98]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "before:absolute before:inset-x-0 before:bottom-0 before:h-0",
    "before:transition-[height] before:duration-300 before:ease-out",
    "hover:before:h-full",
  ],
  {
    variants: {
      visual: {
        default: [
          "border-primary-200 dark:border-primary-700",
          "text-primary-700 dark:text-primary-300",
          "bg-transparent dark:bg-transparent",
          "before:bg-primary-50 dark:before:bg-primary-900/50",
          "hover:text-primary-800 dark:hover:text-primary-200",
        ],
        secondary: [
          "border-secondary-200 dark:border-secondary-700",
          "text-secondary-700 dark:text-secondary-300",
          "bg-transparent dark:bg-transparent",
          "before:bg-secondary-50 dark:before:bg-secondary-900/50",
          "hover:text-secondary-800 dark:hover:text-secondary-200",
        ],
        outline: [
          "border-primary-300 dark:border-primary-600",
          "text-primary-700 dark:text-primary-300",
          "bg-transparent dark:bg-transparent",
          "before:bg-primary-50 dark:before:bg-primary-900/50",
          "hover:text-primary-800 dark:hover:text-primary-200",
        ],
        ghost: [
          "border-transparent dark:border-transparent",
          "text-primary-600 dark:text-primary-400",
          "bg-transparent dark:bg-transparent",
          "before:bg-primary-50 dark:before:bg-primary-900/30",
        ],
        danger: [
          "border-error-300 dark:border-error-600",
          "text-error-700 dark:text-error-300",
          "bg-transparent dark:bg-transparent",
          "before:bg-error-50 dark:before:bg-error-900/50",
          "hover:text-error-800 dark:hover:text-error-200",
        ],
      },
      size: {
        sm: "h-8 rounded-md px-3 text-xs",
        md: "h-10 rounded-lg px-5 text-sm",
        lg: "h-12 rounded-lg px-7 text-base",
        icon: "h-10 w-10 rounded-lg",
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
          <span className="relative z-10 flex items-center gap-2">
            <span
              className={cn(
                "inline-block animate-pulse rounded bg-primary-200 dark:bg-primary-700",
                size === "sm" ? "h-3 w-12" : size === "lg" ? "h-4 w-20" : "h-3.5 w-16"
              )}
            />
          </span>
        ) : (
          <span className="relative z-10 flex items-center gap-2">{children}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { buttonVariants, type ButtonProps };
