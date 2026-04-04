"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleRadioProps = {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

const ToggleRadio = React.forwardRef<HTMLInputElement, ToggleRadioProps>(
  ({ name, value, checked, onChange, label, disabled, className }, ref) => {
    return (
      <label
        className={cn(
          "inline-flex items-center gap-3",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          className,
        )}
      >
        <div className="relative flex items-center justify-center">
          <input
            ref={ref}
            type="radio"
            name={name}
            value={value}
            checked={checked}
            onChange={() => onChange(value)}
            disabled={disabled}
            className="sr-only"
            data-testid="toggle-radio"
          />

          <div
            aria-hidden="true"
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-full border-2",
              "transition-colors duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              checked
                ? "border-primary-500 dark:border-primary-400"
                : "border-primary-300 dark:border-primary-600",
              "hover:border-primary-400 dark:hover:border-primary-500",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "block h-2.5 w-2.5 rounded-full bg-primary-500 dark:bg-primary-400",
                "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
                checked ? "scale-100" : "scale-0",
              )}
            />
          </div>
        </div>

        {label && (
          <span className="text-sm font-medium text-primary-700 dark:text-primary-300 select-none">
            {label}
          </span>
        )}
      </label>
    );
  },
);

ToggleRadio.displayName = "ToggleRadio";

export default ToggleRadio;
export { type ToggleRadioProps };
