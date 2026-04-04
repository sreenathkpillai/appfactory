"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Sun, Moon } from "@phosphor-icons/react";

type ToggleSwitchIconProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

const ToggleSwitchIcon = React.forwardRef<HTMLButtonElement, ToggleSwitchIconProps>(
  ({ checked, onChange, disabled, className }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={checked ? "Dark mode enabled" : "Light mode enabled"}
        disabled={disabled}
        data-testid="toggle-switch-icon"
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full",
          "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 focus-visible:ring-offset-2",
          "focus-visible:ring-offset-primary-50 dark:focus-visible:ring-offset-primary-950",
          "transition-colors duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          checked
            ? "bg-secondary-700 dark:bg-secondary-800"
            : "bg-tertiary-300 dark:bg-tertiary-400",
          className,
        )}
      >
        <Sun
          weight="fill"
          className={cn(
            "absolute left-1.5 h-4 w-4 text-tertiary-500",
            "transition-opacity duration-300",
            checked ? "opacity-0" : "opacity-100",
          )}
        />

        <Moon
          weight="fill"
          className={cn(
            "absolute right-1.5 h-4 w-4 text-secondary-300",
            "transition-opacity duration-300",
            checked ? "opacity-100" : "opacity-0",
          )}
        />

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none inline-block h-6 w-6 rounded-full shadow-sm",
            "bg-primary-50 dark:bg-primary-100",
            "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            checked ? "translate-x-7" : "translate-x-1",
          )}
        />
      </button>
    );
  },
);

ToggleSwitchIcon.displayName = "ToggleSwitchIcon";

export default ToggleSwitchIcon;
export { type ToggleSwitchIconProps };
