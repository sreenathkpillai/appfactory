"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CaretRight } from "@phosphor-icons/react";

type ToggleDisclosureProps = {
  label: string;
  defaultOpen?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

const ToggleDisclosure = React.forwardRef<HTMLDivElement, ToggleDisclosureProps>(
  ({ label, defaultOpen = false, disabled, children, className }, ref) => {
    const [open, setOpen] = React.useState(defaultOpen);

    return (
      <div
        ref={ref}
        data-testid="toggle-disclosure"
        className={cn("space-y-1", disabled && "opacity-60", className)}
      >
        <button
          type="button"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => !disabled && setOpen(!open)}
          className={cn(
            "inline-flex items-center gap-2 text-sm font-medium",
            "text-primary-600 dark:text-primary-400",
            "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 rounded",
            !disabled && "hover:text-primary-800 dark:hover:text-primary-200 cursor-pointer",
            "transition-colors duration-300",
          )}
        >
          <CaretRight
            weight="bold"
            className={cn(
              "h-3.5 w-3.5",
              "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              open && "rotate-90",
            )}
          />
          {label}
        </button>

        <div
          className={cn(
            "overflow-hidden pl-5",
            "transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
            open
              ? "max-h-96 opacity-100"
              : "max-h-0 opacity-0",
          )}
        >
          <div className="text-sm text-primary-600 dark:text-primary-400 pt-1">
            {children}
          </div>
        </div>
      </div>
    );
  },
);

ToggleDisclosure.displayName = "ToggleDisclosure";

export default ToggleDisclosure;
export { type ToggleDisclosureProps };
