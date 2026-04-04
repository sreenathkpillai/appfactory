"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ThumbsUp, ThumbsDown } from "@phosphor-icons/react";

type ThumbValue = "up" | "down" | null;

type ToggleThumbsProps = {
  value: ThumbValue;
  onChange: (value: ThumbValue) => void;
  disabled?: boolean;
  className?: string;
};

const ToggleThumbs = React.forwardRef<HTMLDivElement, ToggleThumbsProps>(
  ({ value, onChange, disabled, className }, ref) => {
    const toggle = (thumb: "up" | "down") => {
      if (disabled) return;
      onChange(value === thumb ? null : thumb);
    };

    return (
      <div
        ref={ref}
        data-testid="toggle-thumbs"
        className={cn("inline-flex items-center gap-2", className)}
      >
        <button
          type="button"
          aria-pressed={value === "up"}
          aria-label="Thumbs up"
          disabled={disabled}
          onClick={() => toggle("up")}
          className={cn(
            "rounded-full p-2 outline-none",
            "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            "focus-visible:ring-2 focus-visible:ring-primary-500/30",
            disabled && "opacity-60 cursor-not-allowed",
            value === "up"
              ? "bg-tertiary-100 dark:bg-tertiary-900 text-tertiary-600 dark:text-tertiary-400 scale-110"
              : "text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800",
          )}
        >
          <ThumbsUp weight={value === "up" ? "fill" : "regular"} className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-pressed={value === "down"}
          aria-label="Thumbs down"
          disabled={disabled}
          onClick={() => toggle("down")}
          className={cn(
            "rounded-full p-2 outline-none",
            "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            "focus-visible:ring-2 focus-visible:ring-primary-500/30",
            disabled && "opacity-60 cursor-not-allowed",
            value === "down"
              ? "bg-secondary-100 dark:bg-secondary-900 text-secondary-600 dark:text-secondary-400 scale-110"
              : "text-primary-400 dark:text-primary-500 hover:text-primary-600 dark:hover:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800",
          )}
        >
          <ThumbsDown weight={value === "down" ? "fill" : "regular"} className="h-5 w-5" />
        </button>
      </div>
    );
  },
);

ToggleThumbs.displayName = "ToggleThumbs";

export default ToggleThumbs;
export { type ToggleThumbsProps, type ThumbValue };
