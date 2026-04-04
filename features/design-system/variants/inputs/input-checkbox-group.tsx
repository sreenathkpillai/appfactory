"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type CheckboxOption = { value: string; label: string; description?: string };

type CheckboxGroupProps = {
  id: string;
  label: string;
  error?: string;
  options: CheckboxOption[];
  value?: string[];
  onChange?: (selected: string[]) => void;
  disabled?: boolean;
};

const CheckboxGroup = React.forwardRef<HTMLFieldSetElement, CheckboxGroupProps>(
  ({ id, label, error, options, value = [], onChange, disabled }, ref) => {
    const errorId = `${id}-error`;

    const toggle = (val: string) => {
      if (disabled) return;
      const next = value.includes(val) ? value.filter((v) => v !== val) : [...value, val];
      onChange?.(next);
    };

    return (
      <fieldset ref={ref} className="flex flex-col gap-1.5">
        <legend className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </legend>
        <div
          id={id}
          data-testid="checkbox-group-input"
          role="group"
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          className="flex flex-col gap-2"
        >
          {options.map((opt) => {
            const checked = value.includes(opt.value);
            return (
              <label
                key={opt.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-lg border p-3",
                  "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  checked
                    ? "border-tertiary-500 bg-tertiary-50/50 dark:bg-tertiary-950/50 dark:border-tertiary-500"
                    : "border-primary-200 bg-primary-50 hover:border-primary-300 dark:border-primary-700 dark:bg-primary-900 dark:hover:border-primary-600",
                  disabled && "opacity-60 cursor-not-allowed",
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(opt.value)}
                  disabled={disabled}
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0 rounded border-primary-300 text-tertiary-500",
                    "focus:ring-2 focus:ring-tertiary-500/30",
                    "dark:border-primary-600",
                    disabled && "cursor-not-allowed",
                  )}
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-primary-900 dark:text-primary-100">
                    {opt.label}
                  </span>
                  {opt.description && (
                    <span className="text-xs text-primary-500 dark:text-primary-400">
                      {opt.description}
                    </span>
                  )}
                </div>
              </label>
            );
          })}
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </fieldset>
    );
  },
);

CheckboxGroup.displayName = "CheckboxGroup";

export default CheckboxGroup;
export { type CheckboxGroupProps, type CheckboxOption };
