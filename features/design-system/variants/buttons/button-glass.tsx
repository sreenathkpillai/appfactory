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
    "backdrop-blur-xl backdrop-saturate-150",
    "border border-white/20 dark:border-white/10",
    "hover:backdrop-blur-2xl hover:border-white/30 dark:hover:border-white/20",
  ],
  {
    variants: {
      visual: {
        default: [
          "bg-primary-500/20 dark:bg-primary-500/15",
          "text-primary-700 dark:text-primary-200",
          "shadow-lg shadow-primary-500/10",
          "hover:bg-primary-500/30 dark:hover:bg-primary-500/25",
          "hover:shadow-xl hover:shadow-primary-500/15",
        ],
        secondary: [
          "bg-secondary-500/20 dark:bg-secondary-500/15",
          "text-secondary-700 dark:text-secondary-200",
          "shadow-lg shadow-secondary-500/10",
          "hover:bg-secondary-500/30 dark:hover:bg-secondary-500/25",
          "hover:shadow-xl hover:shadow-secondary-500/15",
        ],
        outline: [
          "bg-white/10 dark:bg-white/5",
          "text-primary-700 dark:text-primary-300",
          "shadow-sm",
          "hover:bg-white/20 dark:hover:bg-white/10",
        ],
        ghost: [
          "bg-white/5 dark:bg-white/5",
          "text-primary-600 dark:text-primary-400",
          "border-transparent dark:border-transparent",
          "hover:bg-white/15 dark:hover:bg-white/10",
        ],
        danger: [
          "bg-error-500/20 dark:bg-error-500/15",
          "text-error-700 dark:text-error-200",
          "shadow-lg shadow-error-500/10",
          "hover:bg-error-500/30 dark:hover:bg-error-500/25",
          "hover:shadow-xl hover:shadow-error-500/15",
        ],
      },
      size: {
        sm: "h-8 rounded-xl px-3 text-xs",
        md: "h-10 rounded-xl px-5 text-sm",
        lg: "h-12 rounded-xl px-7 text-base",
        icon: "h-10 w-10 rounded-xl",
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
