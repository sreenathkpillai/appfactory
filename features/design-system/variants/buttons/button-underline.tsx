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
    "bg-transparent dark:bg-transparent",
    "group",
  ],
  {
    variants: {
      visual: {
        default: "text-primary-600 dark:text-primary-400",
        secondary: "text-secondary-600 dark:text-secondary-400",
        outline: "text-primary-700 dark:text-primary-300",
        ghost: "text-primary-500 dark:text-primary-400",
        danger: "text-error-600 dark:text-error-400",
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

const underlineColorMap: Record<string, string> = {
  default: "bg-primary-500 dark:bg-primary-400",
  secondary: "bg-secondary-500 dark:bg-secondary-400",
  outline: "bg-primary-500 dark:bg-primary-400",
  ghost: "bg-primary-400 dark:bg-primary-500",
  danger: "bg-error-500 dark:bg-error-400",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, visual, size, loading, disabled, children, ...props }, ref) => {
    const visualKey = visual ?? "default";
    const underlineColor = underlineColorMap[visualKey] ?? underlineColorMap.default;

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
          <span className="relative flex items-center gap-2">
            {children}
            <span
              className={cn(
                "absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2",
                "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                "group-hover:w-full",
                "rounded-full",
                underlineColor
              )}
            />
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { buttonVariants, type ButtonProps };
