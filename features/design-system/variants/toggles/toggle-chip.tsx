"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check } from "@phosphor-icons/react";

type ToggleChipProps = {
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
  className?: string;
};

const ToggleChip = React.forwardRef<HTMLDivElement, ToggleChipProps>(
  ({ options, selected, onChange, disabled, className }, ref) => {
    const toggle = (opt: string) => {
      if (disabled) return;
      const next = selected.includes(opt)
        ? selected.filter((s) => s !== opt)
        : [...selected, opt];
      onChange(next);
    };

    return (
      <div
        ref={ref}
        data-testid="toggle-chip"
        className={cn("flex flex-wrap gap-2", className)}
      >
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              disabled={disabled}
              onClick={() => toggle(opt)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium",
                "border select-none",
                "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
                disabled && "opacity-60 cursor-not-allowed",
                active
                  ? "border-primary-500 dark:border-primary-400 bg-primary-50 dark:bg-primary-900 text-primary-600 dark:text-primary-300"
                  : "border-primary-200 dark:border-primary-700 bg-transparent text-primary-500 dark:text-primary-400 hover:border-primary-400 dark:hover:border-primary-500",
              )}
            >
              <Check
                weight="bold"
                className={cn(
                  "h-3.5 w-3.5 transition-all duration-300",
                  active ? "scale-100 opacity-100" : "scale-0 opacity-0 w-0",
                )}
              />
              {opt}
            </button>
          );
        })}
      </div>
    );
  },
);

ToggleChip.displayName = "ToggleChip";

export default ToggleChip;
export { type ToggleChipProps };
