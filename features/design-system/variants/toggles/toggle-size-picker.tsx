"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleSizePickerProps = {
  sizes?: string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

const defaultSizes = ["XS", "S", "M", "L", "XL"];

const ToggleSizePicker = React.forwardRef<HTMLDivElement, ToggleSizePickerProps>(
  ({ sizes = defaultSizes, value, onChange, disabled, className }, ref) => {
    return (
      <div
        ref={ref}
        role="radiogroup"
        data-testid="toggle-size-picker"
        className={cn(
          "inline-flex items-center gap-2",
          disabled && "opacity-60 cursor-not-allowed",
          className,
        )}
      >
        {sizes.map((size) => (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={value === size}
            disabled={disabled}
            onClick={() => onChange(size)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold select-none",
              "border-2 transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
              value === size
                ? "border-primary-500 dark:border-primary-400 bg-primary-500 dark:bg-primary-400 text-primary-50"
                : "border-primary-200 dark:border-primary-700 text-primary-600 dark:text-primary-300 hover:border-primary-400 dark:hover:border-primary-500",
            )}
          >
            {size}
          </button>
        ))}
      </div>
    );
  },
);

ToggleSizePicker.displayName = "ToggleSizePicker";

export default ToggleSizePicker;
export { type ToggleSizePickerProps };
