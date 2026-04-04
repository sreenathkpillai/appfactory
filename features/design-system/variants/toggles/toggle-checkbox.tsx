"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

const ToggleCheckbox = React.forwardRef<HTMLInputElement, ToggleCheckboxProps>(
  ({ checked, onChange, label, disabled, className }, ref) => {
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
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            disabled={disabled}
            className="sr-only"
            data-testid="toggle-checkbox"
          />

          <div
            aria-hidden="true"
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-md border-2",
              "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              checked
                ? "border-primary-500 bg-primary-500 dark:border-primary-400 dark:bg-primary-400"
                : "border-primary-300 dark:border-primary-600 bg-transparent",
              "hover:border-primary-400 dark:hover:border-primary-500",
            )}
          >
            <svg
              className={cn(
                "h-3 w-3 text-white",
                "transition-opacity duration-200",
                checked ? "opacity-100" : "opacity-0",
              )}
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M2.5 6L5 8.5L9.5 3.5"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: 12,
                  strokeDashoffset: checked ? 0 : 12,
                  transition:
                    "stroke-dashoffset 300ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              />
            </svg>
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

ToggleCheckbox.displayName = "ToggleCheckbox";

export default ToggleCheckbox;
export { type ToggleCheckboxProps };
