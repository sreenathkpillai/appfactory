"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { MagnifyingGlass, Check } from "@phosphor-icons/react";

type ComboboxOption = {
  value: string;
  label: string;
};

type ToggleComboboxProps = {
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

const ToggleCombobox = React.forwardRef<HTMLDivElement, ToggleComboboxProps>(
  ({ options, value, onChange, placeholder = "Search...", disabled, className }, ref) => {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const containerRef = React.useRef<HTMLDivElement>(null);

    const filtered = query === ""
      ? options
      : options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));

    React.useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, []);

    const selected = options.find((o) => o.value === value);

    return (
      <div ref={ref} data-testid="toggle-combobox" className={cn("relative inline-block w-56", className)}>
        <div ref={containerRef}>
          <div
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900",
              "focus-within:ring-2 focus-within:ring-primary-500/30",
              "transition-colors duration-300",
              disabled && "opacity-60 cursor-not-allowed",
            )}
          >
            <MagnifyingGlass className="h-4 w-4 text-primary-400 shrink-0" />
            <input
              type="text"
              role="combobox"
              aria-expanded={open}
              disabled={disabled}
              placeholder={open ? placeholder : (selected?.label ?? placeholder)}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              className={cn(
                "w-full bg-transparent text-sm outline-none",
                "text-primary-700 dark:text-primary-300",
                "placeholder:text-primary-400 dark:placeholder:text-primary-500",
              )}
            />
          </div>

          <div
            className={cn(
              "absolute left-0 top-full z-20 mt-1 w-full rounded-lg py-1",
              "border border-primary-200 dark:border-primary-700",
              "bg-primary-50 dark:bg-primary-900 shadow-lg max-h-48 overflow-auto",
              "transition-all duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]",
              "origin-top",
              open && filtered.length > 0
                ? "scale-100 opacity-100"
                : "scale-95 opacity-0 pointer-events-none",
            )}
          >
            {filtered.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={opt.value === value}
                onClick={() => { onChange(opt.value); setQuery(""); setOpen(false); }}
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

ToggleCombobox.displayName = "ToggleCombobox";

export default ToggleCombobox;
export { type ToggleComboboxProps, type ComboboxOption };
