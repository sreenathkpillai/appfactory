"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "@phosphor-icons/react";

type ToggleStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
};

const ToggleStepper = React.forwardRef<HTMLDivElement, ToggleStepperProps>(
  ({ value, onChange, min = 0, max = 99, step = 1, disabled, className }, ref) => {
    const decrement = () => {
      const next = value - step;
      if (next >= min) onChange(next);
    };
    const increment = () => {
      const next = value + step;
      if (next <= max) onChange(next);
    };

    return (
      <div
        ref={ref}
        data-testid="toggle-stepper"
        className={cn(
          "inline-flex items-center rounded-lg border border-primary-200 dark:border-primary-700 overflow-hidden",
          disabled && "opacity-60 cursor-not-allowed",
          className,
        )}
      >
        <button
          type="button"
          aria-label="Decrease"
          disabled={disabled || value <= min}
          onClick={decrement}
          className={cn(
            "flex items-center justify-center h-9 w-9",
            "bg-primary-50 dark:bg-primary-900 text-primary-600 dark:text-primary-400",
            "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500/30",
            "transition-colors duration-200",
            "hover:bg-primary-100 dark:hover:bg-primary-800",
            "disabled:opacity-40",
          )}
        >
          <Minus weight="bold" className="h-4 w-4" />
        </button>

        <span
          className={cn(
            "flex items-center justify-center h-9 min-w-[3rem] px-2",
            "text-sm font-semibold tabular-nums text-primary-700 dark:text-primary-300",
            "border-x border-primary-200 dark:border-primary-700",
            "bg-primary-50 dark:bg-primary-900 select-none",
          )}
        >
          {value}
        </span>

        <button
          type="button"
          aria-label="Increase"
          disabled={disabled || value >= max}
          onClick={increment}
          className={cn(
            "flex items-center justify-center h-9 w-9",
            "bg-primary-50 dark:bg-primary-900 text-primary-600 dark:text-primary-400",
            "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500/30",
            "transition-colors duration-200",
            "hover:bg-primary-100 dark:hover:bg-primary-800",
            "disabled:opacity-40",
          )}
        >
          <Plus weight="bold" className="h-4 w-4" />
        </button>
      </div>
    );
  },
);

ToggleStepper.displayName = "ToggleStepper";

export default ToggleStepper;
export { type ToggleStepperProps };
