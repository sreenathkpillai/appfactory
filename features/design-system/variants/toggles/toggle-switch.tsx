"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleSwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

const ToggleSwitch = React.forwardRef<HTMLButtonElement, ToggleSwitchProps>(
  ({ checked, onChange, label, disabled, className }, ref) => {
    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (disabled) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        onChange(!checked);
      }
    };

    return (
      <label
        className={cn(
          "inline-flex items-center gap-3",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          className,
        )}
      >
        <button
          ref={ref}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          data-testid="toggle-switch"
          onClick={() => !disabled && onChange(!checked)}
          onKeyDown={handleKeyDown}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full",
            "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:ring-offset-2",
            "focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-950",
            "transition-colors duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            checked
              ? "bg-primary-500 dark:bg-primary-400"
              : "bg-primary-200 dark:bg-primary-700",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none inline-block h-5 w-5 rounded-full bg-white",
              "shadow-sm",
              "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              checked ? "translate-x-[1.375rem]" : "translate-x-0.5",
            )}
          />
        </button>

        {label && (
          <span className="text-sm font-medium text-primary-700 dark:text-primary-300 select-none">
            {label}
          </span>
        )}
      </label>
    );
  },
);

ToggleSwitch.displayName = "ToggleSwitch";

export default ToggleSwitch;
export { type ToggleSwitchProps };
