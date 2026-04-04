"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeRemovableVariants = cva(
  [
    "inline-flex items-center gap-1 rounded-full font-medium",
    "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
  ],
  {
    variants: {
      color: {
        default:
          "bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-200",
        secondary:
          "bg-secondary-100 text-secondary-700 dark:bg-secondary-800 dark:text-secondary-200",
        accent:
          "bg-accent-100 text-accent-700 dark:bg-accent-800 dark:text-accent-200",
      },
      size: {
        sm: "text-xs pl-2 pr-1 py-0.5",
        md: "text-xs pl-2.5 pr-1 py-1",
      },
    },
    defaultVariants: {
      color: "default",
      size: "md",
    },
  }
);

type BadgeRemovableProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> &
  VariantProps<typeof badgeRemovableVariants> & {
    onRemove?: () => void;
  };

function BadgeRemovable({
  className,
  color,
  size,
  onRemove,
  children,
  ...props
}: BadgeRemovableProps) {
  const [removing, setRemoving] = React.useState(false);

  const handleRemove = React.useCallback(() => {
    setRemoving(true);
    setTimeout(() => onRemove?.(), 200);
  }, [onRemove]);

  return (
    <span
      data-testid="badge"
      className={cn(
        badgeRemovableVariants({ color, size }),
        removing && "scale-0 opacity-0",
        className
      )}
      {...props}
    >
      {children}
      <button
        type="button"
        onClick={handleRemove}
        aria-label="Remove"
        className={cn(
          "ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
          "text-current opacity-60 transition-all duration-150",
          "hover:opacity-100 hover:bg-red-100 hover:text-red-600",
          "dark:hover:bg-red-900/40 dark:hover:text-red-400",
          "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-500"
        )}
      >
        <svg
          className="h-3 w-3"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </span>
  );
}

export default BadgeRemovable;
