"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CaretUpDown, Check } from "@phosphor-icons/react";

type ListboxOption = {
  value: string;
  label: string;
};

type ToggleListboxProps = {
  options: ListboxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

const ToggleListbox = React.forwardRef<HTMLDivElement, ToggleListboxProps>(
  ({ options, value, onChange, placeholder = "Select...", disabled, className }, ref) => {
    const [open, setOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);
    const selected = options.find((o) => o.value === value);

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
      <div ref={ref} data-testid="toggle-listbox" className={cn("relative inline-block w-56", className)}>
        <div ref={containerRef}>
          <button
            type="button"
            role="listbox"
            aria-expanded={open}
            disabled={disabled}
            onClick={() => !disabled && setOpen(!open)}
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900",
              "outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30",
              "transition-colors duration-300",
              disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
              selected ? "text-primary-700 dark:text-primary-300" : "text-primary-400 dark:text-primary-500",
            )}
          >
            {selected?.label ?? placeholder}
            <CaretUpDown weight="bold" className="h-4 w-4 text-primary-400" />
          </button>

          <div
            className={cn(
              "absolute left-0 top-full z-20 mt-1 w-full rounded-lg py-1",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900 shadow-lg max-h-60 overflow-auto",
              "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "origin-top",
              open ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none",
            )}
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={opt.value === value}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className={cn(
                  "flex w-full items-center justify-between px-3 py-2 text-sm",
                  "transition-colors duration-200",
                  opt.value === value
                    ? "text-primary-600 dark:text-primary-300 bg-primary-100 dark:bg-primary-800"
                    : "text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-800",
                )}
              >
                {opt.label}
                {opt.value === value && <Check weight="bold" className="h-4 w-4 text-primary-500" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  },
);

ToggleListbox.displayName = "ToggleListbox";

export default ToggleListbox;
export { type ToggleListboxProps, type ListboxOption };
