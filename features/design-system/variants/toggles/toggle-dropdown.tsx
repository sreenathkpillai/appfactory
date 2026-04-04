"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CaretDown } from "@phosphor-icons/react";

type ToggleDropdownProps = {
  label: string;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

const ToggleDropdown = React.forwardRef<HTMLDivElement, ToggleDropdownProps>(
  ({ label, disabled, children, className }, ref) => {
    const [open, setOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
      <div
        ref={ref}
        data-testid="toggle-dropdown"
        className={cn("relative inline-block", className)}
      >
        <div ref={containerRef}>
          <button
            type="button"
            aria-expanded={open}
            disabled={disabled}
            onClick={() => !disabled && setOpen(!open)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
              "transition-colors duration-300",
              disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-primary-100 dark:hover:bg-primary-800 cursor-pointer",
            )}
          >
            {label}
            <CaretDown
              weight="bold"
              className={cn(
                "h-4 w-4 transition-transform duration-300",
                open && "rotate-180",
              )}
            />
          </button>

          <div
            className={cn(
              "absolute left-0 top-full z-20 mt-1 min-w-[12rem] rounded-lg",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900 shadow-lg",
              "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "origin-top",
              open
                ? "scale-100 opacity-100"
                : "scale-95 opacity-0 pointer-events-none",
            )}
          >
            <div className="p-2">{children}</div>
          </div>
        </div>
      </div>
    );
  },
);

ToggleDropdown.displayName = "ToggleDropdown";

export default ToggleDropdown;
export { type ToggleDropdownProps };
