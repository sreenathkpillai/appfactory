"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type RadioCardOption = { value: string; label: string; description?: string };

type RadioCardsProps = {
  id: string;
  label: string;
  error?: string;
  options: RadioCardOption[];
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
};

const RadioCards = React.forwardRef<HTMLDivElement, RadioCardsProps>(
  ({ id, label, error, options, value, onChange, disabled }, ref) => {
    const errorId = `${id}-error`;

    return (
      <div ref={ref} className="flex flex-col gap-1.5">
        <label className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div
          id={id}
          data-testid="radio-cards-input"
          role="radiogroup"
          aria-label={label}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          className="grid gap-2 sm:grid-cols-2"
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
                  "flex flex-col items-start gap-1 rounded-lg border p-4 text-left",
                  "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  "focus:outline-none focus:ring-2 focus:ring-tertiary-500/30",
                  active
                    ? "border-tertiary-500 bg-tertiary-50 ring-2 ring-tertiary-500/20 dark:bg-tertiary-950 dark:border-tertiary-500"
                    : "border-primary-200 bg-primary-50 hover:border-primary-300 dark:border-primary-700 dark:bg-primary-900 dark:hover:border-primary-600",
                  disabled && "opacity-60 cursor-not-allowed",
                )}
              >
                <div className="flex w-full items-center gap-2">
                  <div className={cn(
                    "h-4 w-4 shrink-0 rounded-full border-2",
                    "transition-all duration-200",
                    active
                      ? "border-tertiary-500 bg-tertiary-500"
                      : "border-primary-300 dark:border-primary-600",
                  )}>
                    {active && <div className="m-auto mt-[3px] h-1.5 w-1.5 rounded-full bg-primary-50 dark:bg-primary-900" />}
                  </div>
                  <span className={cn("text-sm font-medium", active ? "text-tertiary-700 dark:text-tertiary-300" : "text-primary-900 dark:text-primary-100")}>
                    {opt.label}
                  </span>
                </div>
                {opt.description && (
                  <p className="pl-6 text-xs text-primary-500 dark:text-primary-400">{opt.description}</p>
                )}
              </button>
            );
          })}
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

RadioCards.displayName = "RadioCards";

export default RadioCards;
export { type RadioCardsProps, type RadioCardOption };
