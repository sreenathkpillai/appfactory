"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center overflow-hidden",
    "font-medium tracking-tight whitespace-nowrap select-none",
    "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "active:scale-[0.98] active:translate-y-[1px]",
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
        sm: "h-8 rounded-md text-xs",
        md: "h-10 rounded-lg text-sm",
        lg: "h-12 rounded-lg text-base",
        icon: "h-10 rounded-lg text-sm",
      },
    },
    defaultVariants: {
      visual: "default",
      size: "md",
    },
  }
);

const dividerMap: Record<string, string> = {
  default: "border-white/20",
  secondary: "border-white/20",
  outline: "border-primary-300 dark:border-primary-600",
  ghost: "border-primary-200 dark:border-primary-700",
  danger: "border-white/20",
};

const iconHoverMap: Record<string, string> = {
  default: "hover:bg-primary-600/50 dark:hover:bg-primary-700/50",
  secondary: "hover:bg-secondary-600/50 dark:hover:bg-secondary-700/50",
  outline: "hover:bg-primary-50 dark:hover:bg-primary-900/40",
  ghost: "hover:bg-primary-100 dark:hover:bg-primary-800/40",
  danger: "hover:bg-error-600/50 dark:hover:bg-error-700/50",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
    icon?: React.ReactNode;
    iconPosition?: "left" | "right";
  };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      visual,
      size,
      loading,
      disabled,
      children,
      icon,
      iconPosition = "right",
      ...props
    },
    ref
  ) => {
    const visualKey = visual ?? "default";
    const dividerClass = dividerMap[visualKey] ?? dividerMap.default;
    const iconBgClass = iconHoverMap[visualKey] ?? iconHoverMap.default;

    const paddingBySize = {
      sm: "px-3",
      md: "px-5",
      lg: "px-7",
      icon: "px-3",
    };
    const iconPadBySize = {
      sm: "px-2",
      md: "px-3",
      lg: "px-4",
      icon: "px-3",
    };
    const sizeKey = size ?? "md";
    const textPad = paddingBySize[sizeKey] ?? paddingBySize.md;
    const iconPad = iconPadBySize[sizeKey] ?? iconPadBySize.md;

    const iconSection = icon ? (
      <span
        className={cn(
          "flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          iconPad,
          iconBgClass,
          "group-hover:scale-110"
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
    ) : null;

    const divider = icon ? (
      <span className={cn("h-full border-l self-stretch", dividerClass)} />
    ) : null;

    return (
      <button
        ref={ref}
        data-testid="button"
        disabled={disabled || loading}
        className={cn("group", buttonVariants({ visual, size }), className)}
        {...props}
      >
        {loading ? (
          <span className={cn("flex items-center gap-2", textPad)}>
            <span
              className={cn(
                "inline-block animate-pulse rounded bg-white/30 dark:bg-white/20",
                sizeKey === "sm" ? "h-3 w-12" : sizeKey === "lg" ? "h-4 w-20" : "h-3.5 w-16"
              )}
            />
          </span>
        ) : (
          <>
            {iconPosition === "left" && iconSection}
            {iconPosition === "left" && divider}
            <span className={cn("flex items-center gap-2", textPad)}>{children}</span>
            {iconPosition === "right" && divider}
            {iconPosition === "right" && iconSection}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { buttonVariants, type ButtonProps };
