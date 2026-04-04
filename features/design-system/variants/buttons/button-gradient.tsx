"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2 overflow-hidden",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "transition-all duration-200 ease-out",
    "active:scale-[0.98] active:shadow-sm",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      visual: {
        default: [
          "bg-gradient-to-br from-primary-500 to-primary-600",
          "text-white dark:text-white",
          "shadow-md shadow-primary-500/20",
          "hover:shadow-lg hover:shadow-primary-500/30",
          "dark:from-primary-500 dark:to-primary-700",
          "dark:shadow-primary-400/15",
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
          "before:translate-x-[-200%] hover:before:translate-x-[200%]",
          "before:transition-transform before:duration-700 before:ease-in-out",
        ],
        secondary: [
          "bg-gradient-to-br from-secondary-500 to-secondary-600",
          "text-white dark:text-white",
          "shadow-md shadow-secondary-500/20",
          "hover:shadow-lg hover:shadow-secondary-500/30",
          "dark:from-secondary-500 dark:to-secondary-700",
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
          "before:translate-x-[-200%] hover:before:translate-x-[200%]",
          "before:transition-transform before:duration-700 before:ease-in-out",
        ],
        outline: [
          "border border-primary-300 dark:border-primary-600",
          "text-primary-700 dark:text-primary-300",
          "bg-transparent dark:bg-transparent",
          "hover:bg-primary-50 dark:hover:bg-primary-900/40",
          "shadow-sm hover:shadow-md",
        ],
        ghost: [
          "bg-transparent dark:bg-transparent",
          "text-primary-600 dark:text-primary-400",
          "hover:bg-primary-50 dark:hover:bg-primary-900/30",
        ],
        danger: [
          "bg-gradient-to-br from-error-500 to-error-600",
          "text-white dark:text-white",
          "shadow-md shadow-error-500/20",
          "hover:shadow-lg hover:shadow-error-500/30",
          "dark:from-error-500 dark:to-error-700",
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
          "before:translate-x-[-200%] hover:before:translate-x-[200%]",
          "before:transition-transform before:duration-700 before:ease-in-out",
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
                "inline-block animate-pulse rounded bg-white/30 dark:bg-white/20",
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
