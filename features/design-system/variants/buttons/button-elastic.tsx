"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      visual: {
        default: [
          "bg-primary-500 dark:bg-primary-600",
          "text-white dark:text-white",
          "shadow-md shadow-primary-500/20",
          "hover:shadow-lg hover:shadow-primary-500/30",
        ],
        secondary: [
          "bg-secondary-500 dark:bg-secondary-600",
          "text-white dark:text-white",
          "shadow-md shadow-secondary-500/20",
          "hover:shadow-lg hover:shadow-secondary-500/30",
        ],
        outline: [
          "border border-primary-300 dark:border-primary-600",
          "text-primary-700 dark:text-primary-300",
          "bg-transparent dark:bg-transparent",
          "shadow-sm hover:shadow-md",
        ],
        ghost: [
          "bg-transparent dark:bg-transparent",
          "text-primary-600 dark:text-primary-400",
          "hover:bg-primary-50 dark:hover:bg-primary-900/30",
        ],
        danger: [
          "bg-error-500 dark:bg-error-600",
          "text-white dark:text-white",
          "shadow-md shadow-error-500/20",
          "hover:shadow-lg hover:shadow-error-500/30",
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
  ({ className, visual, size, loading, disabled, children, onClick, ...props }, ref) => {
    const [bouncing, setBouncing] = React.useState(false);

    const handleClick = React.useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        setBouncing(true);
        setTimeout(() => setBouncing(false), 500);
        onClick?.(e);
      },
      [onClick]
    );

    return (
      <>
        <style>{`
          @keyframes elasticBounce {
            0% { transform: scale(1); }
            20% { transform: scale(0.92, 1.08); }
            40% { transform: scale(1.06, 0.94); }
            60% { transform: scale(0.98, 1.02); }
            80% { transform: scale(1.01, 0.99); }
            100% { transform: scale(1); }
          }
        `}</style>
        <button
          ref={ref}
          data-testid="button"
          disabled={disabled || loading}
          className={cn(buttonVariants({ visual, size }), className)}
          onClick={handleClick}
          style={{
            animation: bouncing
              ? "elasticBounce 500ms cubic-bezier(0.16, 1, 0.3, 1)"
              : undefined,
          }}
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
      </>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { buttonVariants, type ButtonProps };
