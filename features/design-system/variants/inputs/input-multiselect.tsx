"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type MultiSelectOption = { value: string; label: string };

type MultiSelectProps = {
  id: string;
  label: string;
  error?: string;
  options: MultiSelectOption[];
  value?: string[];
  onChange?: (selected: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
};

const MultiSelect = React.forwardRef<HTMLDivElement, MultiSelectProps>(
  ({ id, label, error, options, value = [], onChange, placeholder = "Select options", disabled }, ref) => {
    const errorId = `${id}-error`;
    const [open, setOpen] = React.useState(false);
    const wrapRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, []);

    const toggle = (val: string) => {
      if (disabled) return;
      const next = value.includes(val) ? value.filter((v) => v !== val) : [...value, val];
      onChange?.(next);
    };

    const selectedLabels = options.filter((o) => value.includes(o.value)).map((o) => o.label);

    return (
      <div ref={ref} className="flex flex-col gap-1.5">
        <label className={cn("text-sm font-medium", error ? "text-error-600 dark:text-error-400" : "text-primary-700 dark:text-primary-300")}>
          {label}
        </label>
        <div ref={wrapRef} className="relative" data-testid="multiselect-input">
          <button
            type="button"
            id={id}
            disabled={disabled}
            onClick={() => setOpen((o) => !o)}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            aria-expanded={open}
            className={cn(
              "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm text-left",
              "bg-primary-50 dark:bg-primary-900",
              "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
              error
                ? "border-error-500 ring-2 ring-error-500/30"
                : "border-primary-200 dark:border-primary-700 focus:border-primary-400 dark:focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30",
              disabled && "opacity-60 cursor-not-allowed",
            )}
          >
            <span className={selectedLabels.length ? "text-primary-900 dark:text-primary-100" : "text-primary-400 dark:text-primary-500"}>
              {selectedLabels.length ? selectedLabels.join(", ") : placeholder}
            </span>
            <svg className={cn("h-4 w-4 text-primary-400 transition-transform duration-200", open && "rotate-180")} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
          {open && (
            <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-primary-200 bg-primary-50 py-1 shadow-lg dark:border-primary-700 dark:bg-primary-900">
              {options.map((opt) => (
                <li key={opt.value}>
                  <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm hover:bg-primary-100 dark:hover:bg-primary-800 text-primary-900 dark:text-primary-100">
                    <input
                      type="checkbox"
                      checked={value.includes(opt.value)}
                      onChange={() => toggle(opt.value)}
                      className="h-4 w-4 rounded border-primary-300 text-tertiary-500 focus:ring-tertiary-500/30 dark:border-primary-600"
                    />
                    {opt.label}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && <p id={errorId} className="text-xs text-error-600 dark:text-error-400">{error}</p>}
      </div>
    );
  },
);

MultiSelect.displayName = "MultiSelect";

export default MultiSelect;
export { type MultiSelectProps, type MultiSelectOption };
