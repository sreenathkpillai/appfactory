"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2 overflow-hidden",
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

const borderColorMap: Record<string, string> = {
  default: "border-primary-500 dark:border-primary-400",
  secondary: "border-secondary-500 dark:border-secondary-400",
  outline: "border-primary-500 dark:border-primary-400",
  ghost: "border-primary-400 dark:border-primary-500",
  danger: "border-error-500 dark:border-error-400",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
  };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, visual, size, loading, disabled, children, ...props }, ref) => {
    const visualKey = visual ?? "default";
    const borderColor = borderColorMap[visualKey] ?? borderColorMap.default;

    return (
      <button
        ref={ref}
        data-testid="button"
        disabled={disabled || loading}
        className={cn(buttonVariants({ visual, size }), className)}
        {...props}
      >
        <span
          className={cn(
            "absolute inset-0 rounded-[inherit] border-2 border-transparent",
            "transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            "group-hover:border-current",
            borderColor
          )}
          style={{
            clipPath: "inset(0 100% 0 0)",
            transition: "clip-path 500ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          ref={(el) => {
            if (!el) return;
            const parent = el.parentElement;
            if (!parent) return;
            parent.addEventListener("mouseenter", () => {
              el.style.clipPath = "inset(0 0 0 0)";
            });
            parent.addEventListener("mouseleave", () => {
              el.style.clipPath = "inset(0 100% 0 0)";
            });
          }}
        />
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
          <span className="relative z-10 flex items-center gap-2">{children}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { buttonVariants, type ButtonProps };
