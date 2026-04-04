"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2 overflow-hidden",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "rounded-full",
    "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "active:scale-[0.98] active:translate-y-[1px]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "before:absolute before:inset-0 before:origin-left before:scale-x-0",
    "before:transition-transform before:duration-400 before:ease-[cubic-bezier(0.16,1,0.3,1)]",
    "hover:before:scale-x-100",
  ],
  {
    variants: {
      visual: {
        default: [
          "bg-primary-500 dark:bg-primary-600",
          "text-white dark:text-white",
          "shadow-sm shadow-primary-500/15",
          "hover:shadow-md hover:shadow-primary-500/25",
          "before:bg-primary-600 dark:before:bg-primary-500",
        ],
        secondary: [
          "bg-secondary-500 dark:bg-secondary-600",
          "text-white dark:text-white",
          "shadow-sm shadow-secondary-500/15",
          "hover:shadow-md hover:shadow-secondary-500/25",
          "before:bg-secondary-600 dark:before:bg-secondary-500",
        ],
        outline: [
          "border border-primary-300 dark:border-primary-600",
          "text-primary-700 dark:text-primary-300",
          "bg-transparent dark:bg-transparent",
          "before:bg-primary-500 dark:before:bg-primary-600",
          "hover:text-white dark:hover:text-white",
          "hover:border-primary-500 dark:hover:border-primary-600",
        ],
        ghost: [
          "bg-transparent dark:bg-transparent",
          "text-primary-600 dark:text-primary-400",
          "before:bg-primary-50 dark:before:bg-primary-900/40",
          "hover:text-primary-700 dark:hover:text-primary-300",
        ],
        danger: [
          "bg-error-500 dark:bg-error-600",
          "text-white dark:text-white",
          "shadow-sm shadow-error-500/15",
          "hover:shadow-md hover:shadow-error-500/25",
          "before:bg-error-600 dark:before:bg-error-500",
        ],
      },
      size: {
        sm: "h-8 px-5 text-xs",
        md: "h-10 px-6 py-2.5 text-sm",
        lg: "h-12 px-8 py-3 text-base",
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
          <span className="relative z-10 flex items-center gap-2">
            <span
              className={cn(
                "inline-block animate-pulse rounded-full bg-white/30 dark:bg-white/20",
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
