"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleOption = { value: string; label: string };

type ToggleGroupProps = {
  id: string;
  label: string;
  error?: string;
  options: ToggleOption[];
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
};

const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  ({ id, label, error, options, value, onChange, disabled }, ref) => {
    const errorId = `${id}-error`;

    return (
      <div ref={ref} className="flex flex-col gap-1.5">
        <label className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          id={id}
          data-testid="toggle-group-input"
          role="radiogroup"
          aria-label={label}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          className={cn(
            "inline-flex rounded-lg border p-1",
            "bg-primary-100 dark:bg-primary-800",
            error
              ? "border-error-500 ring-2 ring-error-500/30"
              : "border-primary-200 dark:border-primary-700",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled}
                onClick={() => !disabled && onChange?.(opt.value)}
                className={cn(
                  "rounded-md px-4 py-1.5 text-sm font-medium",
                  "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  "focus:outline-none focus:ring-2 focus:ring-tertiary-500/30",
                  active
                    ? "bg-primary-50 text-primary-900 shadow-sm dark:bg-primary-900 dark:text-primary-100"
                    : "text-primary-500 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-200",
                  disabled && "cursor-not-allowed",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

ToggleGroup.displayName = "ToggleGroup";

export default ToggleGroup;
export { type ToggleGroupProps, type ToggleOption };
