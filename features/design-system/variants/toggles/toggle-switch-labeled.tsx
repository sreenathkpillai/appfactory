"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToggleSwitchLabeledProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  onLabel?: string;
  offLabel?: string;
  disabled?: boolean;
  className?: string;
};

const ToggleSwitchLabeled = React.forwardRef<HTMLButtonElement, ToggleSwitchLabeledProps>(
  ({ checked, onChange, onLabel = "ON", offLabel = "OFF", disabled, className }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        data-testid="toggle-switch-labeled"
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          "relative inline-flex h-8 w-16 shrink-0 items-center rounded-full",
          "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:ring-offset-2",
          "focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
          "transition-colors duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          checked
            ? "bg-primary-500 dark:bg-primary-400"
            : "bg-primary-200 dark:bg-primary-700",
          className,
        )}
      >
        <span
          className={cn(
            "absolute left-2 text-[10px] font-semibold uppercase tracking-wide select-none",
            "transition-opacity duration-300",
            checked
              ? "text-primary-50 opacity-100"
              : "opacity-0",
          )}
        >
          {onLabel}
        </span>

        <span
          className={cn(
            "absolute right-2 text-[10px] font-semibold uppercase tracking-wide select-none",
            "transition-opacity duration-300",
            checked
              ? "opacity-0"
              : "text-primary-600 dark:text-primary-300 opacity-100",
          )}
        >
          {offLabel}
        </span>

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none inline-block h-6 w-6 rounded-full",
            "bg-primary-50 dark:bg-primary-950 shadow-sm",
            "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            checked ? "translate-x-9" : "translate-x-1",
          )}
        />
      </button>
    );
  },
);

ToggleSwitchLabeled.displayName = "ToggleSwitchLabeled";

export default ToggleSwitchLabeled;
export { type ToggleSwitchLabeledProps };
