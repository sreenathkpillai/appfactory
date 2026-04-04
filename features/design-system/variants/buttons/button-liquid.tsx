"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "active:scale-[0.98] active:translate-y-[1px]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "rounded-xl",
  ],
  {
    variants: {
      visual: {
        default: [
          "bg-gradient-to-br from-primary-400 to-primary-600",
          "dark:from-primary-500 dark:to-primary-700",
          "text-white dark:text-white",
          "shadow-md shadow-primary-500/20",
          "hover:shadow-lg hover:shadow-primary-500/30",
        ],
        secondary: [
          "bg-gradient-to-br from-secondary-400 to-secondary-600",
          "dark:from-secondary-500 dark:to-secondary-700",
          "text-white dark:text-white",
          "shadow-md shadow-secondary-500/20",
          "hover:shadow-lg hover:shadow-secondary-500/30",
        ],
        outline: [
          "border border-primary-300 dark:border-primary-600",
          "text-primary-700 dark:text-primary-300",
          "bg-transparent dark:bg-transparent",
          "shadow-sm hover:shadow-md",
          "hover:bg-primary-50/50 dark:hover:bg-primary-900/20",
        ],
        ghost: [
          "bg-transparent dark:bg-transparent",
          "text-primary-600 dark:text-primary-400",
          "hover:bg-primary-50 dark:hover:bg-primary-900/30",
        ],
        danger: [
          "bg-gradient-to-br from-error-400 to-error-600",
          "dark:from-error-500 dark:to-error-700",
          "text-white dark:text-white",
          "shadow-md shadow-error-500/20",
          "hover:shadow-lg hover:shadow-error-500/30",
        ],
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-base",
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
    const [hovered, setHovered] = React.useState(false);

    const liquidRadius = hovered
      ? "30% 70% 70% 30% / 30% 30% 70% 70%"
      : "16px";

    const gradientAngle = hovered ? "135deg" : "to bottom right";

    return (
      <button
        ref={ref}
        data-testid="button"
        disabled={disabled || loading}
        className={cn(buttonVariants({ visual, size }), className)}
        style={{
          borderRadius: liquidRadius,
          backgroundImage:
            visual !== "outline" && visual !== "ghost"
              ? `linear-gradient(${gradientAngle}, var(--tw-gradient-stops))`
              : undefined,
          transition:
            "border-radius 400ms cubic-bezier(0.16, 1, 0.3, 1), background-image 400ms cubic-bezier(0.16, 1, 0.3, 1), transform 300ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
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
