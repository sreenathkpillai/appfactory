"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "active:translate-y-[2px] active:shadow-none",
  ],
  {
    variants: {
      visual: {
        default: [
          "bg-primary-500 dark:bg-primary-600",
          "text-white dark:text-white",
          "shadow-[0_4px_0_0_var(--color-primary-700)]",
          "dark:shadow-[0_4px_0_0_var(--color-primary-800)]",
          "hover:shadow-[0_3px_0_0_var(--color-primary-700)] hover:translate-y-[1px]",
          "dark:hover:shadow-[0_3px_0_0_var(--color-primary-800)]",
        ],
        secondary: [
          "bg-secondary-500 dark:bg-secondary-600",
          "text-white dark:text-white",
          "shadow-[0_4px_0_0_var(--color-secondary-700)]",
          "dark:shadow-[0_4px_0_0_var(--color-secondary-800)]",
          "hover:shadow-[0_3px_0_0_var(--color-secondary-700)] hover:translate-y-[1px]",
          "dark:hover:shadow-[0_3px_0_0_var(--color-secondary-800)]",
        ],
        outline: [
          "border border-primary-300 dark:border-primary-600",
          "text-primary-700 dark:text-primary-300",
          "bg-white dark:bg-neutral-900",
          "shadow-[0_4px_0_0_var(--color-primary-200)]",
          "dark:shadow-[0_4px_0_0_var(--color-primary-800)]",
          "hover:shadow-[0_3px_0_0_var(--color-primary-200)] hover:translate-y-[1px]",
        ],
        ghost: [
          "bg-transparent dark:bg-transparent",
          "text-primary-600 dark:text-primary-400",
          "shadow-[0_4px_0_0_var(--color-primary-100)]",
          "dark:shadow-[0_4px_0_0_var(--color-primary-900)]",
          "hover:shadow-[0_3px_0_0_var(--color-primary-100)] hover:translate-y-[1px]",
        ],
        danger: [
          "bg-error-500 dark:bg-error-600",
          "text-white dark:text-white",
          "shadow-[0_4px_0_0_var(--color-error-700)]",
          "dark:shadow-[0_4px_0_0_var(--color-error-800)]",
          "hover:shadow-[0_3px_0_0_var(--color-error-700)] hover:translate-y-[1px]",
          "dark:hover:shadow-[0_3px_0_0_var(--color-error-800)]",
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
