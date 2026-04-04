"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Info } from "@phosphor-icons/react";

type TogglePopoverProps = {
  trigger?: React.ReactNode;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

const TogglePopover = React.forwardRef<HTMLDivElement, TogglePopoverProps>(
  ({ trigger, disabled, children, className }, ref) => {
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
        data-testid="toggle-popover"
        className={cn("relative inline-block", className)}
      >
        <div ref={containerRef}>
          <button
            type="button"
            aria-expanded={open}
            disabled={disabled}
            onClick={() => !disabled && setOpen(!open)}
            className={cn(
              "inline-flex items-center justify-center rounded-full p-1.5",
              "text-primary-500 dark:text-primary-400",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
              "transition-colors duration-300",
              disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-primary-100 dark:hover:bg-primary-800 cursor-pointer",
            )}
          >
            {trigger ?? <Info weight="fill" className="h-5 w-5" />}
          </button>

          <div
            className={cn(
              "absolute left-1/2 -translate-x-1/2 bottom-full z-20 mb-2 w-64 rounded-lg",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900 shadow-lg",
              "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "origin-bottom",
              open
                ? "scale-100 opacity-100"
                : "scale-95 opacity-0 pointer-events-none",
            )}
          >
            <div className="p-3 text-sm text-primary-600 dark:text-primary-400">
              {children}
            </div>
          </div>
        </div>
      </div>
    );
  },
);

TogglePopover.displayName = "TogglePopover";

export default TogglePopover;
export { type TogglePopoverProps };
