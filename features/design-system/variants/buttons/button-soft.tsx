"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "active:scale-[0.98]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      visual: {
        default: [
          "bg-primary-100 dark:bg-primary-900/40",
          "text-primary-700 dark:text-primary-300",
          "hover:bg-primary-200 dark:hover:bg-primary-800/50",
          "shadow-sm hover:shadow-md shadow-primary-200/50 dark:shadow-primary-900/30",
        ],
        secondary: [
          "bg-secondary-100 dark:bg-secondary-900/40",
          "text-secondary-700 dark:text-secondary-300",
          "hover:bg-secondary-200 dark:hover:bg-secondary-800/50",
          "shadow-sm hover:shadow-md shadow-secondary-200/50 dark:shadow-secondary-900/30",
        ],
        outline: [
          "border border-primary-200 dark:border-primary-700",
          "bg-primary-50 dark:bg-primary-900/20",
          "text-primary-600 dark:text-primary-400",
          "hover:bg-primary-100 dark:hover:bg-primary-900/40",
        ],
        ghost: [
          "bg-transparent dark:bg-transparent",
          "text-primary-600 dark:text-primary-400",
          "hover:bg-primary-50 dark:hover:bg-primary-900/20",
        ],
        danger: [
          "bg-error-100 dark:bg-error-900/40",
          "text-error-700 dark:text-error-300",
          "hover:bg-error-200 dark:hover:bg-error-800/50",
          "shadow-sm hover:shadow-md shadow-error-200/50 dark:shadow-error-900/30",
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
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "inline-block animate-pulse rounded bg-current/20",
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
