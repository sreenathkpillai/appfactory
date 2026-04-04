"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { DotsThreeVertical } from "@phosphor-icons/react";

type MenuItem = {
  label: string;
  onClick: () => void;
  danger?: boolean;
};

type ToggleMenuProps = {
  items: MenuItem[];
  trigger?: React.ReactNode;
  disabled?: boolean;
  className?: string;
};

const ToggleMenu = React.forwardRef<HTMLDivElement, ToggleMenuProps>(
  ({ items, trigger, disabled, className }, ref) => {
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
      <div ref={ref} data-testid="toggle-menu" className={cn("relative inline-block", className)}>
        <div ref={containerRef}>
          <button
            type="button"
            aria-expanded={open}
            disabled={disabled}
            onClick={() => !disabled && setOpen(!open)}
            className={cn(
              "rounded-lg p-2 text-primary-500 dark:text-primary-400",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
              "transition-colors duration-300",
              disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-primary-100 dark:hover:bg-primary-800",
            )}
          >
            {trigger ?? <DotsThreeVertical weight="bold" className="h-5 w-5" />}
          </button>

          <div
            role="menu"
            className={cn(
              "absolute right-0 top-full z-20 mt-1 min-w-[10rem] rounded-lg py-1",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900 shadow-lg",
              "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "origin-top-right",
              open ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none",
            )}
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => { item.onClick(); setOpen(false); }}
                className={cn(
                  "flex w-full items-center px-3 py-2 text-sm",
                  "transition-colors duration-200",
                  item.danger
                    ? "text-secondary-600 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-900/30"
                    : "text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  },
);

ToggleMenu.displayName = "ToggleMenu";

export default ToggleMenu;
export { type ToggleMenuProps, type MenuItem };
