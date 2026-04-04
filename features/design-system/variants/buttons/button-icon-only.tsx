"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center",
    "font-medium select-none rounded-full",
    "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "active:scale-[0.95]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "hover:rotate-[8deg] hover:scale-110",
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
          "hover:bg-primary-50 dark:hover:bg-primary-900/30",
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
        sm: "h-8 w-8 text-sm",
        md: "h-10 w-10 text-base",
        lg: "h-12 w-12 text-lg",
        icon: "h-10 w-10 text-base",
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
    icon: React.ReactNode;
    label: string;
  };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, visual, size, loading, disabled, icon, label, ...props }, ref) => {
    return (
      <button
        ref={ref}
        data-testid="button"
        disabled={disabled || loading}
        aria-label={label}
        className={cn(buttonVariants({ visual, size }), className)}
        {...props}
      >
        {loading ? (
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <span className="inline-flex items-center justify-center">{icon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { buttonVariants, type ButtonProps };
