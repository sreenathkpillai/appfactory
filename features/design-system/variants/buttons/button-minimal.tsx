"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "bg-transparent dark:bg-transparent",
    "transition-all duration-200 ease-out",
    "active:translate-y-[1px]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "after:absolute after:bottom-0 after:left-0 after:h-px after:w-0",
    "after:transition-[width] after:duration-300 after:ease-out",
    "hover:after:w-full",
  ],
  {
    variants: {
      visual: {
        default: [
          "text-primary-600 dark:text-primary-400",
          "after:bg-primary-500 dark:after:bg-primary-400",
          "hover:text-primary-700 dark:hover:text-primary-300",
        ],
        secondary: [
          "text-secondary-600 dark:text-secondary-400",
          "after:bg-secondary-500 dark:after:bg-secondary-400",
          "hover:text-secondary-700 dark:hover:text-secondary-300",
        ],
        outline: [
          "text-primary-600 dark:text-primary-400",
          "after:bg-primary-400 dark:after:bg-primary-500",
          "hover:text-primary-700 dark:hover:text-primary-300",
        ],
        ghost: [
          "text-primary-500 dark:text-primary-500",
          "after:bg-primary-300 dark:after:bg-primary-600",
          "hover:text-primary-600 dark:hover:text-primary-400",
        ],
        danger: [
          "text-error-600 dark:text-error-400",
          "after:bg-error-500 dark:after:bg-error-400",
          "hover:text-error-700 dark:hover:text-error-300",
        ],
      },
      size: {
        sm: "h-8 px-1 text-xs",
        md: "h-10 px-1 text-sm",
        lg: "h-12 px-1 text-base",
        icon: "h-10 w-10",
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
          <span
            className={cn(
              "inline-block animate-pulse rounded bg-primary-200 dark:bg-primary-700",
              size === "sm" ? "h-3 w-12" : size === "lg" ? "h-4 w-20" : "h-3.5 w-16"
            )}
          />
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { buttonVariants, type ButtonProps };
