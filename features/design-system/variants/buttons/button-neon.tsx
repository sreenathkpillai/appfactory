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
    "border-2",
  ],
  {
    variants: {
      visual: {
        default: [
          "bg-primary-950/80 dark:bg-primary-950/90",
          "text-primary-400 dark:text-primary-300",
          "border-primary-400 dark:border-primary-500",
          "shadow-[0_0_10px_var(--color-primary-500)/0.3,inset_0_0_10px_var(--color-primary-500)/0.1]",
          "hover:shadow-[0_0_20px_var(--color-primary-500)/0.5,0_0_40px_var(--color-primary-500)/0.2,inset_0_0_15px_var(--color-primary-500)/0.15]",
        ],
        secondary: [
          "bg-secondary-950/80 dark:bg-secondary-950/90",
          "text-secondary-400 dark:text-secondary-300",
          "border-secondary-400 dark:border-secondary-500",
          "shadow-[0_0_10px_var(--color-secondary-500)/0.3,inset_0_0_10px_var(--color-secondary-500)/0.1]",
          "hover:shadow-[0_0_20px_var(--color-secondary-500)/0.5,0_0_40px_var(--color-secondary-500)/0.2,inset_0_0_15px_var(--color-secondary-500)/0.15]",
        ],
        outline: [
          "bg-transparent dark:bg-transparent",
          "text-primary-400 dark:text-primary-300",
          "border-primary-400/50 dark:border-primary-500/50",
          "shadow-[0_0_8px_var(--color-primary-500)/0.2]",
          "hover:shadow-[0_0_15px_var(--color-primary-500)/0.4]",
          "hover:border-primary-400 dark:hover:border-primary-500",
        ],
        ghost: [
          "bg-transparent dark:bg-transparent",
          "text-primary-500 dark:text-primary-400",
          "border-transparent",
          "hover:border-primary-400/30 dark:hover:border-primary-500/30",
          "hover:shadow-[0_0_10px_var(--color-primary-500)/0.2]",
        ],
        danger: [
          "bg-error-950/80 dark:bg-error-950/90",
          "text-error-400 dark:text-error-300",
          "border-error-400 dark:border-error-500",
          "shadow-[0_0_10px_var(--color-error-500)/0.3,inset_0_0_10px_var(--color-error-500)/0.1]",
          "hover:shadow-[0_0_20px_var(--color-error-500)/0.5,0_0_40px_var(--color-error-500)/0.2,inset_0_0_15px_var(--color-error-500)/0.15]",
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
