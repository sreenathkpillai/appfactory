"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleButtonGroupProps = {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

const ToggleButtonGroup = React.forwardRef<HTMLDivElement, ToggleButtonGroupProps>(
  ({ options, value, onChange, disabled, className }, ref) => {
    return (
      <div
        ref={ref}
        role="radiogroup"
        data-testid="toggle-button-group"
        className={cn(
          "inline-flex rounded-lg overflow-hidden border border-primary-200 dark:border-primary-700",
          disabled && "opacity-60 cursor-not-allowed",
          className,
        )}
      >
        {options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={value === opt}
            disabled={disabled}
            onClick={() => onChange(opt)}
            className={cn(
              "px-4 py-2 text-sm font-medium select-none",
              "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:z-10",
              i > 0 && "border-l border-primary-200 dark:border-primary-700",
              value === opt
                ? "bg-primary-500 dark:bg-primary-400 text-primary-50"
                : "bg-primary-50 dark:bg-primary-900 text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800",
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  },
);

ToggleButtonGroup.displayName = "ToggleButtonGroup";

export default ToggleButtonGroup;
export { type ToggleButtonGroupProps };
