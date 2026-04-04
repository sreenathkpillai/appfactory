"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CaretDown } from "@phosphor-icons/react";

type ToggleExpandProps = {
  expanded: boolean;
  onChange: (expanded: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

const ToggleExpand = React.forwardRef<HTMLButtonElement, ToggleExpandProps>(
  ({ expanded, onChange, label, disabled, className }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        aria-expanded={expanded}
        aria-label={label ?? (expanded ? "Collapse" : "Expand")}
        disabled={disabled}
        data-testid="toggle-expand"
        onClick={() => !disabled && onChange(!expanded)}
        className={cn(
          "inline-flex items-center gap-2 rounded-md px-2 py-1.5",
          "text-sm font-medium text-primary-600 dark:text-primary-400",
          "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
          "transition-colors duration-300",
          disabled
            ? "opacity-60 cursor-not-allowed"
            : "hover:bg-primary-100 dark:hover:bg-primary-800 cursor-pointer",
          className,
        )}
      >
        {label && <span className="select-none">{label}</span>}

        <CaretDown
          weight="bold"
          className={cn(
            "h-4 w-4",
            "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            expanded && "rotate-180",
          )}
        />
      </button>
    );
  },
);

ToggleExpand.displayName = "ToggleExpand";

export default ToggleExpand;
export { type ToggleExpandProps };
